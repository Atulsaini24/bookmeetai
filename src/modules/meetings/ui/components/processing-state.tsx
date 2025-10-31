"use client";

import { EmptySate } from "@/components/empty-state";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export const ProcessingState = () => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full rounded-2xl px-6 py-10 flex flex-col gap-y-6 items-center justify-center
                 border border-white/10 bg-gradient-to-br from-slate-900/70 to-slate-800/40 
                 backdrop-blur-xl shadow-[0_0_25px_rgba(56,189,248,0.25)] text-center"
    >
      {/* Spinning Loader Glow */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
        className="p-4 rounded-full bg-cyan-500/10 border border-cyan-400/30 shadow-[0_0_20px_rgba(34,211,238,0.4)]"
      >
        <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
      </motion.div>

      {/* State Content */}
      <EmptySate
        image="/processing.svg"
        title="Processing Meeting..."
        description="Your meeting has ended. We're generating the summary and transcript — hang tight!"
      />
    </motion.div>
  );
};
