"use client";

import { LoaderIcon } from "lucide-react";
import { motion } from "framer-motion";

import { authClient } from "@/lib/auth-client";
import { generatedAvatarUri } from "@/lib/avatar";
import { CallConnect } from "./call-connect";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

interface Props {
  meetingId: string;
  meetingName: string;
}

export const CallProvider = ({ meetingId, meetingName }: Props) => {
  const { data, isPending } = authClient.useSession();

  if (!data || isPending) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-[#05060a] via-[#0b1120] to-[#071022]">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center justify-center gap-4 p-8 
            rounded-2xl bg-white/10 backdrop-blur-xl border border-white/10
            shadow-[0_0_30px_rgba(0,200,255,0.25)]"
        >
          {/* Avatar with glow */}
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 1.6 }}
            className="p-1 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
          >
            <Avatar className="w-16 h-16 border-2 border-white/30">
              <AvatarImage
                src={
                  data?.user?.image ??
                  generatedAvatarUri({
                    seed: data?.user?.name ?? "user",
                    variant: "initials",
                  })
                }
              />
              <AvatarFallback>
                {data?.user?.name?.charAt(0) ?? "U"}
              </AvatarFallback>
            </Avatar>
          </motion.div>

          {/* Name + connecting state */}
          <div className="flex flex-col items-center text-center">
            <p className="text-base font-medium text-white">
              Joining as {data?.user?.name ?? "Guest"}
            </p>
            <p className="text-sm text-cyan-300/80">Connecting to meeting...</p>
          </div>

          {/* Loader */}
          <LoaderIcon className="size-6 animate-spin text-cyan-400" />
        </motion.div>
      </div>
    );
  }

  return (
    <CallConnect
      meetingId={meetingId}
      meetingName={meetingName}
      userId={data.user.id}
      userName={data.user.name}
      userImage={
        data.user.image ??
        generatedAvatarUri({
          seed: data.user.name,
          variant: "initials",
        })
      }
    />
  );
};
