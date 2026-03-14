"use client";

import { useState, useEffect } from "react";
import { Plus, User, FileText, Phone, Send, Clock, Trash2, Pill, Activity } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

interface AddWorkerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddWorkerModal({ isOpen, onClose, onSuccess }: AddWorkerModalProps) {
  const [name, setName] = useState("");
  const [designation, setDesignation] = useState<"Caretaker" | "Nurse">("Caretaker");
  const [telegramChatId, setTelegramChatId] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  
  const [timetable, setTimetable] = useState([{ time: "08:00", task: "" }]);
  const [tabletSchedule, setTabletSchedule] = useState([{ patientName: "", tabletName: "", time: "10:00" }]);
  
  const [isLoading, setIsLoading] = useState(false);

  // Reset form when opened
  useEffect(() => {
    if (isOpen) {
      setName("");
      setDesignation("Caretaker");
      setTelegramChatId("");
      setPhoneNumber("");
      setTimetable([{ time: "08:00", task: "" }]);
      setTabletSchedule([{ patientName: "", tabletName: "", time: "10:00" }]);
    }
  }, [isOpen]);

  const handleAddTimetableEntry = () => {
    setTimetable([...timetable, { time: "12:00", task: "" }]);
  };

  const handleRemoveTimetableEntry = (index: number) => {
    setTimetable(timetable.filter((_, i) => i !== index));
  };

  const handleTimetableChange = (index: number, field: keyof typeof timetable[0], value: string) => {
    const newTimetable = [...timetable];
    newTimetable[index][field] = value;
    setTimetable(newTimetable);
  };

  const handleAddTabletEntry = () => {
    setTabletSchedule([...tabletSchedule, { patientName: "", tabletName: "", time: "12:00" }]);
  };

  const handleRemoveTabletEntry = (index: number) => {
    setTabletSchedule(tabletSchedule.filter((_, i) => i !== index));
  };

  const handleTabletChange = (index: number, field: keyof typeof tabletSchedule[0], value: string) => {
    const newSchedule = [...tabletSchedule];
    newSchedule[index][field] = value;
    setTabletSchedule(newSchedule);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !telegramChatId || !phoneNumber) {
      toast.error("Please fill all required basic information.");
      return;
    }

    const filteredTimetable = timetable.filter(t => t.task.trim() !== "");
    const filteredTabletSchedule = designation === "Nurse" 
      ? tabletSchedule.filter(t => t.patientName.trim() !== "" && t.tabletName.trim() !== "")
      : [];

    setIsLoading(true);
    try {
      const res = await fetch("/api/workers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          designation,
          telegramChatId,
          phoneNumber,
          timetable: filteredTimetable,
          tabletSchedule: filteredTabletSchedule
        })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add profile");
      
      toast.success("Profile added successfully!");
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl flex flex-col"
        >
          <div className="sticky top-0 z-10 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 p-6 flex items-center justify-between pointer-events-none rounded-t-2xl">
             <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent pointer-events-auto">Add New Profile</h2>
             <button onClick={onClose} className="p-2 -mr-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors pointer-events-auto">
               <Plus className="w-6 h-6 rotate-45" />
             </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-8">
            {/* Basic Info */}
            <section className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2 text-zinc-800 dark:text-zinc-200">
                <User className="w-5 h-5 text-sky-500" /> Basic Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Full Name</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-emerald-500 outline-none transition-all" placeholder="John Doe" />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Designation</label>
                  <select value={designation} onChange={e => setDesignation(e.target.value as any)} className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-emerald-500 outline-none transition-all">
                    <option value="Caretaker">Caretaker</option>
                    <option value="Nurse">Nurse</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
                    Telegram Chat ID
                  </label>
                  <input type="number" value={telegramChatId} onChange={e => setTelegramChatId(e.target.value)} required className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-emerald-500 outline-none transition-all" placeholder="e.g. 123456789" />
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1 mt-1">
                    <Send className="w-3 h-3" /> Ask worker to message @userinfobot to get this ID.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Phone Number</label>
                  <input type="text" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} required className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-emerald-500 outline-none transition-all" placeholder="+1234567890" />
                </div>
              </div>
            </section>

            <div className="h-px bg-zinc-200 dark:bg-zinc-800 w-full" />

            {/* Timetable Section */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold flex items-center gap-2 text-zinc-800 dark:text-zinc-200">
                  <Clock className="w-5 h-5 text-teal-500" /> Daily Timetable
                </h3>
              </div>
              
              <div className="space-y-3">
                {timetable.map((entry, index) => (
                  <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} key={index} className="flex gap-3 items-start">
                    <input type="time" value={entry.time} onChange={e => handleTimetableChange(index, "time", e.target.value)} required className="px-4 py-2 w-32 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-teal-500 outline-none transition-all" />
                    <input type="text" value={entry.task} onChange={e => handleTimetableChange(index, "task", e.target.value)} placeholder="Describe task..." required className="flex-1 px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-teal-500 outline-none transition-all" />
                    <button type="button" onClick={() => handleRemoveTimetableEntry(index)} className="p-2.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors shrink-0">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </motion.div>
                ))}
                
                <button type="button" onClick={handleAddTimetableEntry} className="w-full py-3 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 hover:border-teal-400 transition-all flex items-center justify-center gap-2 font-medium">
                  <Plus className="w-4 h-4" /> Add Task Entry
                </button>
              </div>
            </section>

            {/* Tablet Schedule Section (Nurse Only) */}
            <AnimatePresence>
              {designation === "Nurse" && (
                <motion.section 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: "auto" }} 
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 overflow-hidden"
                >
                  <div className="h-px bg-zinc-200 dark:bg-zinc-800 w-full mb-6" />
                  
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold flex items-center gap-2 text-zinc-800 dark:text-zinc-200">
                      <Pill className="w-5 h-5 text-emerald-500" /> Tablet Schedule
                    </h3>
                  </div>
                  
                  <div className="space-y-3">
                    {tabletSchedule.map((entry, index) => (
                      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} key={`tablet-${index}`} className="flex flex-col sm:flex-row gap-3 items-start">
                        <input type="time" value={entry.time} onChange={e => handleTabletChange(index, "time", e.target.value)} required className="px-4 py-2 w-full sm:w-32 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-emerald-500 outline-none transition-all" />
                        <input type="text" value={entry.patientName} onChange={e => handleTabletChange(index, "patientName", e.target.value)} placeholder="Patient Name" required className="flex-1 w-full px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-emerald-500 outline-none transition-all" />
                        <input type="text" value={entry.tabletName} onChange={e => handleTabletChange(index, "tabletName", e.target.value)} placeholder="Tablet Name" required className="flex-1 w-full px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-emerald-500 outline-none transition-all" />
                        <button type="button" onClick={() => handleRemoveTabletEntry(index)} className="p-2.5 w-full sm:w-auto text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors flex justify-center">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </motion.div>
                    ))}
                    
                    <button type="button" onClick={handleAddTabletEntry} className="w-full py-3 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl text-zinc-600 dark:text-zinc-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 hover:text-emerald-600 hover:border-emerald-400 transition-all flex items-center justify-center gap-2 font-medium">
                      <Plus className="w-4 h-4" /> Add Tablet Entry
                    </button>
                  </div>
                </motion.section>
              )}
            </AnimatePresence>

            {/* Footer Form Actions */}
            <div className="sticky bottom-0 -mx-6 -mb-6 p-6 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 mt-8 flex justify-end gap-3 rounded-b-2xl">
              <button type="button" onClick={onClose} disabled={isLoading} className="px-6 py-2.5 rounded-xl font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={isLoading} className="px-6 py-2.5 rounded-xl font-medium bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700 transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-emerald-500/30">
                {isLoading ? (
                  <Activity className="w-5 h-5 animate-spin" />
                ) : (
                  <Plus className="w-5 h-5" />
                )}
                {isLoading ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
