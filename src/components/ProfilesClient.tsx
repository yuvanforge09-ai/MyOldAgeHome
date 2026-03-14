"use client";

import { useState, useEffect } from "react";
import { Plus, UserSquare2, Phone, ListChecks, Activity } from "lucide-react";
import { motion } from "framer-motion";
import { AddWorkerModal } from "./AddWorkerModal";
import toast from "react-hot-toast";

type WorkerType = {
  _id: string;
  name: string;
  designation: "Caretaker" | "Nurse";
  phoneNumber: string;
  telegramChatId: string;
  timetable: any[];
  tabletSchedule: any[];
};

export function ProfilesClient() {
  const [workers, setWorkers] = useState<WorkerType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchWorkers = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/workers");
      if (!res.ok) throw new Error("Failed to fetch profiles");
      const data = await res.json();
      if (data.success) {
        setWorkers(data.data);
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">Worker Profiles</h1>
          <p className="text-zinc-600 dark:text-zinc-400 mt-1 font-medium">Manage caretakers and nurses across the facility.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-emerald-500/30 flex items-center gap-2 hover:scale-105 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Add Profile
        </button>
      </div>

      {isLoading ? (
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white/50 dark:bg-zinc-800/50 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-700 animate-pulse h-48"></div>
            ))}
         </div>
      ) : workers.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900/50 rounded-3xl p-12 text-center border border-zinc-200 dark:border-zinc-800 flex flex-col items-center justify-center shadow-sm">
          <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-full mb-4 shadow-inner">
            <UserSquare2 className="w-12 h-12 text-emerald-500 dark:text-emerald-400" />
          </div>
          <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">No profiles found</h3>
          <p className="text-zinc-500 dark:text-zinc-400 max-w-sm mb-6">You haven't added any caretakers or nurses yet. Add one to get started with scheduling.</p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="text-emerald-600 dark:text-emerald-400 font-semibold hover:text-emerald-700 dark:hover:text-emerald-300 flex items-center gap-1 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add your first profile
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workers.map((worker, index) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              key={worker._id}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:shadow-emerald-500/5 transition-all group hover:-translate-y-1"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-zinc-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">{worker.name}</h3>
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold mt-2 ${worker.designation === "Nurse" ? "bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-300" : "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300"}`}>
                    {worker.designation === "Nurse" ? <Activity className="w-3 h-3 mr-1" /> : <ListChecks className="w-3 h-3 mr-1" />}
                    {worker.designation}
                  </span>
                </div>
              </div>
              
              <div className="space-y-3 pt-4 border-t border-zinc-100 dark:border-zinc-800 text-sm">
                <div className="flex items-center text-zinc-600 dark:text-zinc-400">
                  <Phone className="w-4 h-4 mr-3 text-zinc-400" />
                  {worker.phoneNumber}
                </div>
                <div className="flex flex-wrap gap-2 mt-4 pt-2">
                  <span className="bg-zinc-100 dark:bg-zinc-800 px-3 py-1 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-300">
                    {worker.timetable?.length || 0} Tasks
                  </span>
                  {worker.designation === "Nurse" && (
                     <span className="bg-zinc-100 dark:bg-zinc-800 px-3 py-1 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-300">
                      {worker.tabletSchedule?.length || 0} Tablets
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <AddWorkerModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          onSuccess={fetchWorkers} 
        />
      )}
    </div>
  );
}
