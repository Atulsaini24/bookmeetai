"use client";

import { EmptySate } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { VideoIcon, BanIcon } from "lucide-react";
import Link from "next/link";

interface Props {
  meetingId: string;
  onCancelMeeting: () => void;
  isCancelling: boolean;
}

export const UpcomingState = ({
  meetingId,
  onCancelMeeting,
  isCancelling,
}: Props) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/70 via-slate-800/50 to-slate-950/80 backdrop-blur-xl px-6 py-8 flex flex-col gap-y-10 items-center justify-center shadow-[0_0_25px_rgba(56,189,248,0.2)]"
    >
      <EmptySate
        image="/upcoming.svg"
        title="🚀 Meeting hasn’t started yet"
        description="Start the meeting when ready, or cancel if not needed."
      />

      <motion.div
        className="flex flex-col-reverse lg:flex-row lg:justify-center items-center gap-3 w-full"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {/* Cancel Meeting */}
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full lg:w-auto">
          <Button
            variant="destructive"
            className="w-full lg:w-auto rounded-xl bg-gradient-to-r from-red-600/80 to-pink-600/80 hover:from-red-600 hover:to-pink-600 border border-red-400/30 shadow-[0_0_15px_rgba(239,68,68,0.4)] text-white"
            onClick={onCancelMeeting}
            disabled={isCancelling}
          >
            <BanIcon className="mr-2 h-4 w-4" />
            {isCancelling ? "Cancelling..." : "Cancel Meeting"}
          </Button>
        </motion.div>

        {/* Start Meeting */}
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full lg:w-auto">
          <Button
            disabled={isCancelling}
            asChild
            className="w-full lg:w-auto rounded-xl bg-gradient-to-r from-cyan-500/80 to-blue-600/80 hover:from-cyan-500 hover:to-blue-600 border border-cyan-400/30 shadow-[0_0_15px_rgba(56,189,248,0.4)] text-white"
          >
            <Link href={`/call/${meetingId}`}>
              <VideoIcon className="mr-2 h-4 w-4" />
              Start Meeting
            </Link>
          </Button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};
