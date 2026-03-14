"use client";

import { useState, useEffect } from "react";
import { Plus, Package, AlertTriangle, Pill, Activity, X } from "lucide-react";
import { motion } from "framer-motion";
import { AddStockItemModal } from "./AddStockItemModal";
import toast from "react-hot-toast";

type StockItemType = {
  _id: string;
  name: string;
  quantity: number;
};

export function StockClient() {
  const [stock, setStock] = useState<StockItemType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [addingToId, setAddingToId] = useState<string | null>(null);
  const [addAmount, setAddAmount] = useState<string>("");

  const fetchStock = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/stock");
      if (!res.ok) throw new Error("Failed to fetch stock items");
      const data = await res.json();
      if (data.success) {
        setStock(data.data);
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStock();
  }, []);

  const handleAddStock = async (id: string) => {
    if (!addAmount || isNaN(Number(addAmount)) || Number(addAmount) <= 0) {
      toast.error("Please enter a valid amount to add.");
      return;
    }

    try {
      const res = await fetch(`/api/stock/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: Number(addAmount) })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add stock");
      
      toast.success("Stock updated successfully");
      setAddingToId(null);
      setAddAmount("");
      fetchStock();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">Stock Inventory</h1>
          <p className="text-zinc-600 dark:text-zinc-400 mt-1 font-medium">Manage medicines, tablets, and supplies.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-emerald-500/30 flex items-center gap-2 hover:scale-105 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Add Item
        </button>
      </div>

      {isLoading ? (
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
               <div key={i} className="bg-white/50 dark:bg-zinc-800/50 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-700 animate-pulse h-40"></div>
            ))}
         </div>
      ) : stock.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900/50 rounded-3xl p-12 text-center border border-zinc-200 dark:border-zinc-800 flex flex-col items-center justify-center shadow-sm">
          <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-full mb-4 shadow-inner">
            <Package className="w-12 h-12 text-emerald-500 dark:text-emerald-400" />
          </div>
          <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">Inventory is empty</h3>
          <p className="text-zinc-500 dark:text-zinc-400 max-w-sm mb-6">You haven't added any stock items yet. Add tablets or supplies to start tracking.</p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="text-emerald-600 dark:text-emerald-400 font-semibold hover:text-emerald-700 dark:hover:text-emerald-300 flex items-center gap-1 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add your first item
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {stock.map((item, index) => {
             const isLowStock = item.quantity <= 10;
             return (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                key={item._id}
                className={`bg-white dark:bg-zinc-900 border rounded-2xl p-5 transition-all group hover:-translate-y-1 ${
                   isLowStock 
                     ? "border-red-200 dark:border-red-900/50 hover:shadow-xl hover:shadow-red-500/10" 
                     : "border-zinc-200 dark:border-zinc-800 hover:shadow-xl hover:shadow-emerald-500/5"
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                     <div className={`p-2.5 rounded-xl ${isLowStock ? 'bg-red-50 text-red-500 dark:bg-red-950/30 dark:text-red-400' : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'}`}>
                        <Pill className="w-5 h-5" />
                     </div>
                     <div>
                        <h3 className="text-lg font-bold text-zinc-900 dark:text-white leading-tight">{item.name}</h3>
                        {isLowStock && (
                           <span className="inline-flex items-center text-xs font-semibold text-red-600 dark:text-red-400 mt-1.5 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-full">
                             <AlertTriangle className="w-3 h-3 mr-1" /> Low Stock
                           </span>
                        )}
                     </div>
                  </div>
                </div>
                
                <div className="pt-3 flex items-center justify-between">
                  <div className="flex flex-col">
                     <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-0.5">Quantity</span>
                     <span className={`text-2xl font-black ${isLowStock ? 'text-red-600 dark:text-red-400' : 'text-zinc-900 dark:text-white'}`}>
                        {item.quantity}
                     </span>
                  </div>
                  
                  {addingToId === item._id ? (
                     <div className="flex items-center gap-1 bg-zinc-50 dark:bg-zinc-950 p-1 rounded-xl">
                        <input 
                          type="number" 
                          autoFocus
                          value={addAmount} 
                          onChange={(e) => setAddAmount(e.target.value)} 
                          className="w-16 px-2 py-1.5 text-sm rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 outline-none focus:ring-1 focus:ring-emerald-500 text-zinc-900 dark:text-white"
                          placeholder="+Qty"
                          onKeyDown={(e) => {
                             if (e.key === 'Enter') handleAddStock(item._id);
                             if (e.key === 'Escape') { setAddingToId(null); setAddAmount(""); }
                          }}
                        />
                        <button onClick={() => handleAddStock(item._id)} className="p-1.5 bg-emerald-500 text-white rounded hover:bg-emerald-600">
                           <Plus className="w-4 h-4" />
                        </button>
                        <button onClick={() => { setAddingToId(null); setAddAmount(""); }} className="p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200">
                           <X className="w-4 h-4" />
                        </button>
                     </div>
                  ) : (
                     <button 
                       onClick={() => { setAddingToId(item._id); setAddAmount(""); }}
                       className="text-xs font-medium px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg transition-colors flex items-center gap-1"
                     >
                       <Plus className="w-3 h-3" /> Add
                     </button>
                  )}
                </div>
              </motion.div>
             );
          })}
        </div>
      )}

      {isModalOpen && (
        <AddStockItemModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          onSuccess={fetchStock} 
        />
      )}
    </div>
  );
}
