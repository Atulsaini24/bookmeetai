"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { DashboardCommand } from "@/modules/dashboard/ui/components/dashboard-command";
import { motion, AnimatePresence } from "framer-motion";
import { SearchIcon, SunIcon, MoonIcon, EyeOff, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { DashboardUserButton } from "./dashboard-user-button";

export const DashboardNavbar = () => {
  const [commandOpen, setCommandOpen] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(true);
  const { theme, setTheme } = useTheme();

  // Handle ⌘K shortcut
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandOpen((open) => !open);
        setIsPressed(true);
        setTimeout(() => setIsPressed(false), 200);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  // Scroll detection for glowing effect
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <DashboardCommand open={commandOpen} setOpen={setCommandOpen} />

      {/* AnimatePresence handles hide/show */}
      <AnimatePresence>
        {visible && (
          <motion.nav
            key="navbar"
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className={cn(
              "fixed top-4 left-1/2 -translate-x-1/2 z-50",
              "w-[95%] md:w-[85%] max-w-6xl",
              "px-6 py-3 rounded-2xl",
              "flex items-center justify-between gap-6",
              "border backdrop-blur-2xl transition-all duration-500",
              scrolled
                ? "bg-slate-900/80 border-cyan-400/30 shadow-[0_0_35px_rgba(56,189,248,0.35)]"
                : "bg-slate-900/50 border-white/10 shadow-[0_0_25px_rgba(255,255,255,0.15)]"
            )}
          >
            {/* Left: Logo */}
            <div className="flex items-center gap-2 flex-none">
              <Link href="/" className="flex items-center gap-2">
                <Image src="/logo.svg" alt="logo" width={28} height={28} />
                <span className="font-extrabold text-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
                  MeetBook.AI
                </span>
              </Link>
            </div>

            {/* Center: Search */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              animate={isPressed ? { scale: [1, 1.08, 1] } : {}}
              transition={{ duration: 0.3 }}
              className="hidden md:flex flex-1 justify-center px-6"
            >
              <Button
                className="h-9 w-full max-w-md justify-start font-normal text-slate-300 hover:text-white hover:bg-cyan-500/10 border border-white/10 rounded-xl"
                variant="outline"
                size="sm"
                onClick={() => setCommandOpen((open) => !open)}
              >
                <SearchIcon className="mr-2 h-4 w-4 text-cyan-400" />
                <span className="truncate">
                  Search meetings, agents, anything...
                </span>
                <kbd className="ml-auto flex items-center gap-1 rounded border border-white/10 bg-white/5 px-1.5 font-mono text-[10px] text-slate-400">
                  ⌘K
                </kbd>
              </Button>
            </motion.div>

            {/* Right: Theme toggle + user + hide button */}
            <div className="flex items-center gap-3 flex-none">
              {/* Theme Toggle */}
              <motion.div whileHover={{ rotate: 30 }} whileTap={{ scale: 0.9 }}>
                <Button
                  variant="ghost"
                  size="icon"
                  className="hover:bg-cyan-500/10 rounded-xl"
                  onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                >
                  {theme === "light" ? (
                    <MoonIcon className="size-5 text-slate-300" />
                  ) : (
                    <SunIcon className="size-5 text-yellow-300" />
                  )}
                </Button>
              </motion.div>

              {/* User Menu */}
              <DashboardUserButton />

              {/* Hide Navbar Button */}
              <motion.div whileTap={{ scale: 0.9 }}>
                <Button
                  variant="ghost"
                  size="icon"
                  className="hover:bg-red-500/10 rounded-xl"
                  onClick={() => setVisible(false)}
                >
                  <EyeOff className="size-5 text-red-400" />
                </Button>
              </motion.div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Show Navbar Button (appears only when hidden) */}
      {!visible && (
        <motion.button
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          onClick={() => setVisible(true)}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 p-2 rounded-xl bg-slate-900/80 border border-white/10 hover:bg-slate-800/80 backdrop-blur-md shadow-lg"
        >
          <Eye className="size-5 text-cyan-400" />
        </motion.button>
      )}
    </>
  );
};
