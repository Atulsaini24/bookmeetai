"use client";

import { authClient } from "@/lib/auth-client";
import { ChatUI } from "./chat-ui";
import { motion } from "framer-motion";

interface Props {
  meetingId: string;
  meetingName: string;
}

export const ChatProvider = ({ meetingId, meetingName }: Props) => {
  const { data, isPending } = authClient.useSession();

  if (isPending || !data?.user) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-6">
        {/* Animated Spinner */}
        <motion.div
          className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
        />

        {/* Gradient Shimmer Text */}
        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, repeat: Infinity, repeatType: "reverse" }}
          className="text-2xl font-extrabold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent"
        >
          Preparing your chat...
        </motion.h2>

        <p className="text-sm text-gray-400">
          Authenticating your session & loading conversation history
        </p>
      </div>
    );
  }

  return (
    <ChatUI
      meetingId={meetingId}
      meetingName={meetingName}
      userId={data.user.id}
      userName={data.user.name || "Anonymous"}
      userImage={data.user.image || undefined}
    />
  );
};
