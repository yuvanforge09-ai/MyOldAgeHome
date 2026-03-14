import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { PollRecord } from '@/lib/models/PollRecord';
import { StockItem } from '@/lib/models/StockItem';
import { sendAdminAlert } from '@/lib/telegram';

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // If it's a poll answer, handle it
    if (body.poll_answer) {
      const { poll_id, option_ids } = body.poll_answer;
      
      // Option index 0 is always "Yes/Done" based on our prompt specs
      // If the worker answers anything else (like option 1: "Not Yet"), we don't complete it
      // we let the cron job escalate/remind it.
      if (option_ids.includes(0)) {
        await dbConnect();
        
        // Find the pending/reminded poll record via its poll_id
        const record = await PollRecord.findOne({ 
          pollMessageId: poll_id,
          status: { $in: ['pending', 'reminded'] }
        });

        if (record) {
          // Mark as completed
          record.status = 'completed';
          await record.save();

          // If it was a tablet task, deduct stock by 1
          if (record.type === 'tablet') {
             const tabletName = record.entryDetails.tabletName;
             const stock = await StockItem.findOne({ name: tabletName });
             if (stock && stock.quantity > 0) {
               stock.quantity -= 1;
               await stock.save();

               // Alert admin if stock drops to 10 or below
               if (stock.quantity <= 10) {
                  await sendAdminAlert(`⚠️ Low Stock Alert: ${tabletName} has only ${stock.quantity} units remaining.`);
               }
             }
          }
        }
      }
    }

    // Always return 200 list Telegram doesn't retry
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Webhook processing error:", error);
    // Still send ok: true to acknowledge the update
    return NextResponse.json({ ok: true });
  }
}
