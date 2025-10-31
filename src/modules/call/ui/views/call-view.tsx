"use client";

import { ErrorState } from "@/components/error-state";
import { LoadingState } from "@/components/loading-state";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CallProvider } from "../components/call-provider";
import { motion } from "framer-motion";

interface Props {
  meetingId: string;
}

export const CallView = ({ meetingId }: Props) => {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(
    trpc.meetings.getOne.queryOptions({ id: meetingId })
  );

  if (!data) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingState
          title="Loading meeting..."
          description="Fetching details, please wait"
        />
      </div>
    );
  }

  if (data.status === "completed") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex h-screen items-center justify-center bg-gradient-to-br from-[#05060a] to-[#071022] text-white"
      >
        <ErrorState
          title="Meeting has ended"
          description="This AI-powered meeting is closed. Please check your dashboard for summaries or recordings."
        />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="w-full h-screen bg-gradient-to-br from-[#05060a] via-[#0b1120] to-[#071022]"
    >
      {/* This will manage lobby → in-call flow */}
      <CallProvider meetingId={meetingId} meetingName={data.name} />
    </motion.div>
  );
};
