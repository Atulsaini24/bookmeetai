"use client";

import { useState, useEffect } from "react";
import { StreamTheme, useCall } from "@stream-io/video-react-sdk";
import { motion } from "framer-motion";
import { UsersIcon, ClockIcon } from "lucide-react";

import { CallLobby } from "./call-lobby";
import { CallActive } from "./call-active";
import { CallEnded } from "./call-ended";

interface Props {
  meetingName: string;
}

export const CallUI = ({ meetingName }: Props) => {
  const call = useCall();
  const [show, setShow] = useState<"lobby" | "call" | "ended">("lobby");
  const [seconds, setSeconds] = useState(0);

  // Track call duration
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (show === "call") {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [show]);

  // Format time
  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60)
      .toString()
      .padStart(2, "0");
    const secs = (s % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  };

  const handleJoin = async () => {
    if (!call) return;
    await call.join();
    setShow("call");
    setSeconds(0); // reset timer when joining
  };

  const handleLeave = () => {
    if (!call) return;
    call.endCall();
    setShow("ended");
  };

  const participants = call?.state?.participants
    ? Object.keys(call.state.participants).length
    : 0;

  return (
    <StreamTheme className="h-full">
      <motion.div
        key={show}
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -20 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative h-full w-full bg-gradient-to-br from-[#05060a] via-[#0a1220] to-[#071022] backdrop-blur-xl"
      >
        {/* Top Header (only visible during call) */}
        {show === "call" && (
          <div className="absolute top-0 left-0 w-full z-50 flex items-center justify-between px-6 py-3 
                          bg-white/5 backdrop-blur-xl border-b border-white/10 shadow-md">
            <h3 className="text-lg font-semibold text-white">{meetingName}</h3>

            <div className="flex items-center gap-6 text-white text-sm">
              <div className="flex items-center gap-1">
                <ClockIcon className="w-4 h-4 text-cyan-400" />
                {formatTime(seconds)}
              </div>
              <div className="flex items-center gap-1">
                <UsersIcon className="w-4 h-4 text-green-400" />
                {participants}
              </div>
            </div>
          </div>
        )}

        {show === "lobby" && <CallLobby onJoin={handleJoin} />}
        {show === "call" && (
          <CallActive onLeave={handleLeave} meetingName={meetingName} />
        )}
        {show === "ended" && <CallEnded />}
      </motion.div>
    </StreamTheme>
  );
};
