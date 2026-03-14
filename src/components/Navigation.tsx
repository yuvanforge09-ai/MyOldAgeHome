"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Users, Package, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';
import { ThemeToggle } from '@/components/ThemeToggle';

export function Navigation() {
  const pathname = usePathname();
  const router = useRouter();

  // Don't show navigation on the login page
  if (pathname === '/login') return null;

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' });
    toast.success('Logged out successfully');
    router.push('/login');
    router.refresh();
  };

  const navItems = [
    { name: 'Profiles', href: '/', icon: Users },
    { name: 'Stock', href: '/stock', icon: Package },
  ];

  return (
    <nav className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-50 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">
                OAH Manager
              </span>
            </div>
            <div className="hidden sm:ml-8 sm:flex sm:space-x-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      "inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors",
                      isActive
                        ? "border-emerald-500 text-zinc-900 dark:border-emerald-400 dark:text-zinc-50"
                        : "border-transparent text-zinc-500 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-600 hover:text-zinc-700 dark:hover:text-zinc-200"
                    )}
                  >
                    <Icon size={18} className={cn("mr-2", isActive ? "text-emerald-500 dark:text-emerald-400" : "")} />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
          
          <div className="flex items-center">
            {/* Mobile menu items */}
            <div className="flex sm:hidden mr-4 space-x-4">
               {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      "flex flex-col items-center justify-center p-2 text-xs font-medium transition-colors",
                      isActive ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-500 dark:text-zinc-400"
                    )}
                  >
                    <Icon size={20} className="mb-1" />
                    {item.name}
                  </Link>
                );
              })}
            </div>
            
            <ThemeToggle />
            
            <button
              onClick={handleLogout}
              className="ml-2 sm:ml-4 inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-zinc-500 dark:text-zinc-400 bg-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-700 dark:hover:text-zinc-200 focus:outline-none transition group"
            >
              <LogOut size={18} className="mr-0 sm:mr-2 group-hover:text-red-500 transition-colors" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
