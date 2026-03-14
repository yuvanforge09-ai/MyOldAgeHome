"use client";

import { useState } from "react";
import { Plus, Package, Activity, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

interface AddStockItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddStockItemModal({ isOpen, onClose, onSuccess }: AddStockItemModalProps) {
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !quantity) {
      toast.error("Please fill all required fields.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, quantity: Number(quantity) })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add stock item");
      
      toast.success("Stock item added successfully!");
      onSuccess();
      onClose();
      // Reset
      setName("");
      setQuantity("");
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
          className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-6 flex items-center justify-between">
             <h2 className="text-xl font-bold text-white flex items-center gap-2">
               <Package className="w-5 h-5" /> Add New Stock Item
             </h2>
             <button onClick={onClose} className="p-1 text-white/80 hover:bg-white/20 rounded-full transition-colors">
               <X className="w-5 h-5" />
             </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Item / Tablet Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-emerald-500 outline-none transition-all" placeholder="e.g. Paracetamol 500mg" />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Initial Quantity</label>
              <input type="number" min="0" value={quantity} onChange={e => setQuantity(e.target.value)} required className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-emerald-500 outline-none transition-all" placeholder="e.g. 100" />
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button type="button" onClick={onClose} disabled={isLoading} className="px-5 py-2 rounded-xl font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={isLoading} className="px-5 py-2 rounded-xl font-medium bg-emerald-500 text-white hover:bg-emerald-600 transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50">
                {isLoading ? <Activity className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                {isLoading ? "Adding..." : "Add Item"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
