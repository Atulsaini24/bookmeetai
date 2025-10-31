"use client";

import Link from "next/link";
import Image from "next/image";
import {
  CallControls,
  SpeakerLayout,
} from "@stream-io/video-react-sdk";
import { motion } from "framer-motion";

interface Props {
  onLeave: () => void;
  meetingName: string;
}

export const CallActive = ({ onLeave, meetingName }: Props) => {
  return (
    <div className="relative flex flex-col h-full w-full bg-gradient-to-br from-[#05060a] via-[#0b1120] to-[#071022] text-white">
      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="flex items-center gap-4 p-4 border-b border-white/10 backdrop-blur-xl bg-white/5 rounded-2xl m-4"
      >
        <Link
          href="/"
          className="flex items-center justify-center p-2 bg-gradient-to-br from-cyan-400/20 to-blue-500/20 rounded-full hover:scale-105 transition"
        >
          <Image src="/logo.svg" width={26} height={26} alt="Logo" />
        </Link>
        <h4 className="text-lg font-semibold tracking-tight">
          {meetingName}
        </h4>
      </motion.header>

      {/* Video Layout */}
      <main className="flex-1 px-4 md:px-8 py-2">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="h-full w-full rounded-2xl overflow-hidden border border-white/10 shadow-[0_0_30px_rgba(0,255,255,0.08)] bg-black/40"
        >
          <SpeakerLayout />
        </motion.div>
      </main>

      {/* Controls */}
      <motion.footer
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-center p-4"
      >
        <div className="rounded-full backdrop-blur-xl bg-gradient-to-r from-cyan-400/10 via-blue-500/10 to-indigo-500/10 border border-white/10 shadow-[0_0_25px_rgba(0,200,255,0.2)] px-6 py-3">
          <CallControls onLeave={onLeave} />
        </div>
      </motion.footer>
    </div>
  );
};
