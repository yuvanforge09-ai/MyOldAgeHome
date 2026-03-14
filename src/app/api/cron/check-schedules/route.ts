import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { Worker } from '@/lib/models/Worker';
import { PollRecord } from '@/lib/models/PollRecord';
import { sendPoll, sendAdminAlert } from '@/lib/telegram';
import { format } from 'date-fns';

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  // Check CRON_SECRET
  if (req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}` && !process.env.DEBUG_CRON) {
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  await dbConnect();
  const now = new Date();
  const currentTime = format(now, "HH:mm");
  const todayStr = format(now, "yyyy-MM-dd");

  try {
    const workers = await Worker.find({});
    
    // ============================================
    // Phase 1: Initial Polls
    // ============================================
    for (const worker of workers) {
      // 1a. Timetable tasks
      for (const entry of worker.timetable || []) {
        if (entry.time === currentTime) {
          const existing = await PollRecord.findOne({
            workerId: worker._id,
            type: 'timetable',
            date: todayStr,
            scheduledTime: currentTime,
          });

          if (!existing) {
            const question = `${entry.task} — Have you started this task?`;
            const options = ['✅ Yes, Done', '❌ Not Yet'];
            try {
              const pollId = await sendPoll(worker.telegramChatId, question, options);
              await PollRecord.create({
                workerId: worker._id,
                type: 'timetable',
                entryDetails: { task: entry.task },
                scheduledTime: currentTime,
                pollMessageId: pollId,
                telegramChatId: worker.telegramChatId,
                status: 'pending',
                sentAt: now,
                date: todayStr,
              });
            } catch (err) {
              console.error("Failed to send initial timetable poll:", err);
            }
          }
        }
      }

      // 1b. Tablet Schedules (Nurse only)
      if (worker.designation === 'Nurse') {
         for (const entry of worker.tabletSchedule || []) {
           if (entry.time === currentTime) {
             const existing = await PollRecord.findOne({
               workerId: worker._id,
               type: 'tablet',
               date: todayStr,
               scheduledTime: currentTime,
             });

             if (!existing) {
               const question = `Have you given ${entry.tabletName} to ${entry.patientName}?`;
               const options = ['✅ Yes, Given', '❌ Not Yet'];
               try {
                 const pollId = await sendPoll(worker.telegramChatId, question, options);
                 await PollRecord.create({
                   workerId: worker._id,
                   type: 'tablet',
                   entryDetails: { 
                     patientName: entry.patientName, 
                     tabletName: entry.tabletName 
                   },
                   scheduledTime: currentTime,
                   pollMessageId: pollId,
                   telegramChatId: worker.telegramChatId,
                   status: 'pending',
                   sentAt: now,
                   date: todayStr,
                 });
               } catch (err) {
                 console.error("Failed to send initial tablet poll:", err);
               }
             }
           }
         }
      }
    }

    // ============================================
    // Phase 2: Reminders
    // ============================================
    const thirtyMinsAgo = new Date(now.getTime() - 30 * 60000);
    
    const pendingRecords = await PollRecord.find({
      status: 'pending',
      sentAt: { $lte: thirtyMinsAgo }
    });

    for (const record of pendingRecords) {
      const taskName = record.type === 'tablet' 
        ? `giving ${record.entryDetails.tabletName} to ${record.entryDetails.patientName}`
        : record.entryDetails.task;

      const question = `⏰ Reminder: Have you completed ${taskName}? Please respond now.`;
      const options = ['✅ Yes, Done', '❌ Not Yet'];
      
      try {
        const newPollId = await sendPoll(record.telegramChatId, question, options);
        record.status = 'reminded';
        record.remindedAt = now;
        record.pollMessageId = newPollId; // Update tracking to the new poll ID
        await record.save();
      } catch (err) {
        console.error("Failed to send reminder poll:", err);
      }
    }

    // ============================================
    // Phase 3: Escalation
    // ============================================
    const remandedRecords = await PollRecord.find({
      status: 'reminded',
      remindedAt: { $lte: thirtyMinsAgo }
    }).populate('workerId'); // Populate worker to get their name

    for (const record of remandedRecords) {
       const worker = record.workerId as any;
       const taskName = record.type === 'tablet' 
         ? `${record.entryDetails.tabletName} for ${record.entryDetails.patientName}`
         : record.entryDetails.task;

       const alertMessage = `🚨 Alert: ${worker.name} has not responded about '${taskName}' scheduled at ${record.scheduledTime}. Please follow up.`;
       
       try {
         await sendAdminAlert(alertMessage);
         record.status = 'escalated';
         await record.save();
       } catch (err) {
         console.error("Failed to escalate:", err);
       }
    }

    return NextResponse.json({ success: true, message: "Cron jobs checked successfully" });
  } catch (error) {
    console.error("Cron Error:", error);
    return NextResponse.json({ error: "Failed to run cron job" }, { status: 500 });
  }
}
