"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarProvider } from "@/components/ui/sidebar";
import { DashboardNavbar } from "@/modules/dashboard/ui/components/dashboard-navbar";
import { DashboardSidebar } from "@/modules/dashboard/ui/components/dashboard-sidebar";
import { DashboardCommand } from "@/modules/dashboard/ui/components/dashboard-command";

interface Props {
  children: React.ReactNode;
}

const Layout = ({ children }: Props) => {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <SidebarProvider>
      <div
        className={`flex h-screen w-full transition-colors duration-500 ${
          theme === "dark"
            ? "bg-gradient-to-br from-[#0f0f0f] via-[#1a1a1a] to-[#2c2c2c] text-white"
            : "bg-gradient-to-br from-[#fafafa] via-[#f4f4f4] to-[#eaeaea] text-black"
        }`}
      >
        {/* Sidebar */}
        <DashboardSidebar />

        {/* Main Section */}
        <main className="flex flex-col flex-1 relative overflow-hidden">
          {/* Navbar */}
          <DashboardNavbar />

          {/* Theme Toggle */}
          <div className="absolute top-4 right-6 z-50">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="rounded-full p-2 bg-opacity-20 hover:scale-110 transition-transform"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === "dark" ? (
                  <motion.div
                    key="sun"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    <Sun className="w-5 h-5 text-yellow-400" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="moon"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    <Moon className="w-5 h-5 text-slate-800" />
                  </motion.div>
                )}
              </AnimatePresence>
            </Button>
          </div>

          {/* Command Palette (Ctrl + K) */}
          <DashboardCommand open={open} setOpen={setOpen} />

          {/* Page Content with Transition */}
          <AnimatePresence mode="wait">
            <motion.div
              key={
                typeof window !== "undefined" ? window.location.pathname : ""
              }
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="flex-1 overflow-y-auto p-6"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </SidebarProvider>
  );
};

export default Layout;
