"use client";

import { EmptySate } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { VideoIcon } from "lucide-react";
import Link from "next/link";

interface Props {
  meetingId: string;
}

export const ActiveState = ({ meetingId }: Props) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/70 via-slate-800/50 to-slate-950/80 backdrop-blur-xl px-6 py-8 flex flex-col gap-y-10 items-center justify-center shadow-[0_0_25px_rgba(56,189,248,0.3)]"
    >
      <EmptySate
        image="/active.svg"
        title="Meeting is live ⚡"
        description="This meeting will end once all participants leave."
      />

      <motion.div
        className="flex justify-center w-full"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            asChild
            className="w-full lg:w-auto rounded-xl bg-gradient-to-r from-cyan-500/80 to-blue-600/80 hover:from-cyan-500 hover:to-blue-600 border border-cyan-400/30 shadow-[0_0_15px_rgba(56,189,248,0.5)] text-white"
          >
            <Link href={`/call/${meetingId}`}>
              <VideoIcon className="mr-2 h-4 w-4" />
              Join Meeting
            </Link>
          </Button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};
