"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
  VideoIcon,
  BotIcon,
  StarIcon,
  Menu,
  X,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { DashboardUserButton } from "./dashboard-user-button";
import { DashboardTrial } from "./dashboard-trial";
import { trpc } from "@/trpc/client";

/* ======================================================================================
 * Sidebar Items
 * ==================================================================================== */
const navItems = [
  {
    label: "Meetings",
    icon: VideoIcon,
    href: "/meetings",
    color: "from-cyan-400 to-blue-500",
  },
  {
    label: "Agents",
    icon: BotIcon,
    href: "/agents",
    color: "from-purple-400 to-pink-500",
  },
];

const secondaryItems = [
  {
    label: "Upgrade",
    icon: StarIcon,
    href: "/upgrade",
    color: "from-amber-400 to-orange-500",
  },
];

/* ======================================================================================
 * Sidebar Component
 * ==================================================================================== */
export const DashboardSidebar = () => {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [ripple, setRipple] = useState<{ x: number; y: number; key: number }[]>(
    []
  );

  const handleRipple = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newRipple = { x, y, key: Date.now() };
    setRipple((prev) => [...prev, newRipple]);

    setTimeout(() => {
      setRipple((prev) => prev.filter((r) => r.key !== newRipple.key));
    }, 700);
  };

  const SidebarContent = (
    <motion.aside
      initial={{ x: -60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={cn(
        "flex flex-col justify-between h-full relative overflow-hidden border-r border-white/10 backdrop-blur-2xl bg-gradient-to-b from-slate-900/70 via-slate-950/80 to-black/90 shadow-[0_0_30px_rgba(56,189,248,0.2)] transition-all duration-500",
        collapsed ? "w-20" : "w-72"
      )}
    >
      {/* Neon Glow Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -left-20 w-[400px] h-[400px] rounded-full bg-cyan-500/20 blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-0 w-[300px] h-[300px] rounded-full bg-purple-600/20 blur-3xl animate-pulse" />
      </div>

      {/* Logo Section */}
      <div className="relative z-10 flex items-center justify-between px-4 py-5">
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="flex items-center gap-2"
        >
          <Image src="/logo.svg" alt="Logo" width={38} height={38} />
          {!collapsed && (
            <span className="text-xl font-extrabold tracking-wide bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
              MeetNova
            </span>
          )}
        </motion.div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden md:flex text-gray-400 hover:text-white transition"
        >
          {collapsed ? "➡️" : "⬅️"}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 flex flex-col gap-2 px-3 relative z-10">
        {[...navItems, ...secondaryItems].map((item) => {
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} className="block">
              <motion.div
                whileHover={{ x: 6 }}
                onClick={handleRipple}
                className={cn(
                  "relative overflow-hidden group flex items-center gap-3 rounded-lg px-3 py-2 cursor-pointer transition-all duration-300",
                  active
                    ? "bg-gradient-to-r from-cyan-500/40 to-blue-500/30 text-white shadow-lg shadow-cyan-500/20"
                    : "hover:bg-white/10 text-gray-300"
                )}
              >
                {/* Ripple Effect */}
                {ripple.map((r) => (
                  <span
                    key={r.key}
                    className="absolute block w-20 h-20 rounded-full bg-cyan-400/30 animate-ripple"
                    style={{
                      left: r.x - 40,
                      top: r.y - 40,
                    }}
                  />
                ))}

                <div
                  className={`p-2 rounded-md bg-gradient-to-r ${item.color} text-white shadow-md`}
                >
                  <item.icon className="w-5 h-5" />
                </div>
                {!collapsed && (
                  <span className="text-sm font-medium">{item.label}</span>
                )}
                {collapsed && (
                  <span className="absolute left-14 opacity-0 group-hover:opacity-100 bg-black/80 text-white text-xs rounded-md px-2 py-1 shadow-lg transition-all duration-300">
                    {item.label}
                  </span>
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* ---------- 👥 Multi-User Meeting Button ---------- */}
      <div className="px-4 mb-3 relative z-10">
        <MultiUserMeetingButton collapsed={collapsed} />
      </div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="relative z-10 p-4 border-t border-white/10 space-y-3"
      >
        {!collapsed && <DashboardTrial />}
        <DashboardUserButton />
      </motion.div>
    </motion.aside>
  );

  return (
    <>
      {/* Desktop */}
      <div className="hidden md:flex">{SidebarContent}</div>

      {/* Mobile */}
      <button
        onClick={() => setMobileOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-white/10 text-white border border-white/20 backdrop-blur-md shadow-lg"
      >
        <Menu size={22} />
      </button>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-md flex"
          >
            <div className="relative w-72">
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-4 right-4 z-50 p-2 rounded-md bg-white/10 text-white border border-white/20 backdrop-blur-md shadow-lg"
              >
                <X size={22} />
              </button>
              {SidebarContent}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ripple Animation CSS */}
      <style jsx>{`
        .animate-ripple {
          animation: ripple 0.7s linear;
        }
        @keyframes ripple {
          from {
            transform: scale(0);
            opacity: 0.6;
          }
          to {
            transform: scale(4);
            opacity: 0;
          }
        }
      `}</style>
    </>
  );
};

/* ======================================================================================
 * 👥 Multi-User Meeting Button Component
 * ==================================================================================== */
function MultiUserMeetingButton({ collapsed }: { collapsed: boolean }) {
  const createMulti = trpc.meetings.createMultiUser.useMutation();
  const [loading, setLoading] = useState(false);

  const handleCreateMulti = async () => {
    setLoading(true);
    try {
      const res = await createMulti.mutateAsync({ name: "Multi-User Meeting" });

      if (res.shareLink) {
        await navigator.clipboard.writeText(res.shareLink);
        alert(`👥 Meeting link copied to clipboard:\n${res.shareLink}`);
      }

      window.location.href = `/call/${res.id}`;
    } catch (err) {
      console.error("❌ Failed to create multi-user meeting:", err);
      alert("Something went wrong creating the meeting.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      whileHover={{ x: 6 }}
      className="relative overflow-hidden group flex items-center gap-3 rounded-lg px-3 py-2 cursor-pointer transition-all duration-300 hover:bg-white/10 text-gray-300"
      onClick={handleCreateMulti}
    >
      <div className="p-2 rounded-md bg-gradient-to-r from-green-400 to-emerald-500 text-white shadow-md">
        <Users className="w-5 h-5" />
      </div>

      {!collapsed && (
        <span className="text-sm font-medium">
          {loading ? "Creating..." : "Multi-User Meeting"}
        </span>
      )}

      {collapsed && (
        <span className="absolute left-14 opacity-0 group-hover:opacity-100 bg-black/80 text-white text-xs rounded-md px-2 py-1 shadow-lg transition-all duration-300">
          {loading ? "Creating..." : "Multi-User Meeting"}
        </span>
      )}
    </motion.div>
  );
}
