"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { PhoneOffIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

export const CallEnded = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-gradient-to-br from-[#05060a] via-[#0b1120] to-[#071022]">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center justify-center gap-y-6 rounded-2xl p-10 shadow-[0_0_40px_rgba(0,200,255,0.25)] border border-white/10 bg-white/5 backdrop-blur-xl"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-center w-16 h-16 rounded-full bg-red-500/20 border border-red-400/30 shadow-[0_0_20px_rgba(255,0,0,0.3)]"
        >
          <PhoneOffIcon className="w-8 h-8 text-red-400" />
        </motion.div>

        <div className="flex flex-col gap-y-2 text-center">
          <h6 className="text-xl font-semibold text-white">You have ended the call</h6>
          <p className="text-sm text-cyan-300/70">
            A summary of this meeting will be available shortly
          </p>
        </div>

        <Button asChild className="px-6 py-2 rounded-lg bg-cyan-500/80 hover:bg-cyan-500 text-white shadow-[0_0_15px_rgba(0,200,255,0.4)] transition">
          <Link href="/meetings">Back to meetings</Link>
        </Button>
      </motion.div>
    </div>
  );
};
