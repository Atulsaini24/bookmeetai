"use client";

import { Loader2Icon, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Call,
  CallingState,
  StreamCall,
  StreamVideo,
  StreamVideoClient,
} from "@stream-io/video-react-sdk";
import { motion, AnimatePresence } from "framer-motion";

import { useTRPC } from "@/trpc/client";
import "@stream-io/video-react-sdk/dist/css/styles.css";
import { CallUI } from "./call-ui";

interface Props {
  meetingId: string;
  meetingName: string;
  userId: string;
  userName: string;
  userImage: string;
}

export const CallConnect = ({
  meetingId,
  meetingName,
  userId,
  userName,
  userImage,
}: Props) => {
  const trpc = useTRPC();
  const { mutateAsync: generateToken } = useMutation(
    trpc.meetings.generateToken.mutationOptions()
  );

  const [client, setClient] = useState<StreamVideoClient>();
  const [call, setCall] = useState<Call>();
  const [error, setError] = useState<string | null>(null);

  // Init Stream client
  useEffect(() => {
    let active = true;

    const init = async () => {
      try {
        const _client = new StreamVideoClient({
          apiKey: process.env.NEXT_PUBLIC_STREAM_VIDEO_API_KEY!,
          user: { id: userId, name: userName, image: userImage },
          tokenProvider: generateToken,
        });

        if (!active) return;
        setClient(_client);

        return () => {
          _client.disconnectUser();
        };
      } catch (err: any) {
        setError("Failed to connect to Stream");
        console.error("Stream client error:", err);
      }
    };

    init();

    return () => {
      active = false;
    };
  }, [userId, userName, userImage, generateToken]);

  // Init call
  useEffect(() => {
    if (!client) return;
    let mounted = true;

    try {
      const _call = client.call("default", meetingId);
      _call.camera.disable();
      _call.microphone.disable();

      if (mounted) setCall(_call);

      return () => {
        mounted = false;
        if (_call.state.callingState !== CallingState.LEFT) {
          _call.leave();
          _call.endCall();
        }
      };
    } catch (err: any) {
      setError("Failed to initialize call");
      console.error("Call init error:", err);
    }
  }, [client, meetingId]);

  // Error UI
  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-[#05060a] via-[#0b1120] to-[#071022] text-white">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-3 p-6 rounded-xl border border-red-500/20 bg-red-950/20 backdrop-blur-md shadow-[0_0_25px_rgba(255,0,0,0.3)]"
        >
          <WifiOff className="w-10 h-10 text-red-400" />
          <p className="text-lg font-semibold">Connection Error</p>
          <p className="text-sm text-red-300">{error}</p>
        </motion.div>
      </div>
    );
  }

  // Loading state
  if (!client || !call) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-[#05060a] via-[#0b1120] to-[#071022]">
        <AnimatePresence>
          <motion.div
            key="loader"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, repeat: Infinity, repeatType: "reverse" }}
            className="flex flex-col items-center gap-4 p-6 rounded-xl border border-cyan-400/20 bg-black/40 backdrop-blur-xl shadow-[0_0_30px_rgba(0,200,255,0.3)]"
          >
            <Loader2Icon className="w-8 h-8 animate-spin text-cyan-400" />
            <p className="text-white font-medium">Connecting to {meetingName}...</p>
            <p className="text-sm text-cyan-300/70">Preparing your AI-powered meeting</p>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // Connected
  return (
    <StreamVideo client={client}>
      <StreamCall call={call}>
        <CallUI meetingName={meetingName} />
      </StreamCall>
    </StreamVideo>
  );
};
