"use client";

import Link from "next/link";
import { RocketIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { useTRPC } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

import {
  MAX_FREE_AGENTS,
  MAX_FREE_MEETINGS,
} from "@/modules/premium/constant";

export const DashboardTrial = () => {
  const trpc = useTRPC();
  const { data } = useQuery(trpc.premium.getFreeUsage.queryOptions());
  const [animatedProgress, setAnimatedProgress] = useState(0);

  // Default fallback so hooks order is stable
  const agentCount = data?.agentCount ?? 0;
  const meetingCount = data?.meetingCount ?? 0;

  const agentProgress = (agentCount / MAX_FREE_AGENTS) * 100;
  const meetingProgress = (meetingCount / MAX_FREE_MEETINGS) * 100;
  const totalProgress = Math.min((agentProgress + meetingProgress) / 2, 100);

  useEffect(() => {
    const timeout = setTimeout(() => setAnimatedProgress(totalProgress), 200);
    return () => clearTimeout(timeout);
  }, [totalProgress]);

  const isNearLimit = animatedProgress >= 80;

  return (
    <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-cyan-950/40 to-slate-900/60 backdrop-blur-xl shadow-[0_0_25px_rgba(56,189,248,0.15)] p-4 flex flex-col gap-4 transition-all duration-500 hover:shadow-[0_0_35px_rgba(56,189,248,0.3)]">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <RocketIcon className="w-4 h-4 text-cyan-400" />
          <p className="text-sm font-medium text-white">Free Trial</p>
        </div>

        {/* Circular Trial Summary */}
        <div className="relative w-10 h-10">
          {isNearLimit && (
            <span className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-400/20 to-red-500/20 blur-md animate-pulse" />
          )}
          <svg className="transform -rotate-90 w-10 h-10 relative z-10">
            <circle
              cx="20"
              cy="20"
              r="18"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="3"
              fill="transparent"
            />
            <circle
              cx="20"
              cy="20"
              r="18"
              stroke={`url(#gradient)`}
              strokeWidth="3"
              strokeDasharray={2 * Math.PI * 18}
              strokeDashoffset={
                2 * Math.PI * 18 * (1 - animatedProgress / 100)
              }
              strokeLinecap="round"
              fill="transparent"
            />
            <defs>
              <linearGradient id="gradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={isNearLimit ? "#facc15" : "#06b6d4"} />
                <stop offset="100%" stopColor={isNearLimit ? "#ef4444" : "#3b82f6"} />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-[10px] font-medium text-cyan-400 z-20">
            {Math.round(animatedProgress)}%
          </div>
        </div>
      </div>

      {/* Usage Progress Bars */}
      <div className="flex flex-col gap-3 mt-1">
        <div>
          <p className="text-xs text-gray-300 mb-1">
            Agents:{" "}
            <span className="text-cyan-400 font-semibold">
              {agentCount}/{MAX_FREE_AGENTS}
            </span>
          </p>
          <Progress value={agentProgress} className="h-2 bg-slate-800" />
        </div>

        <div>
          <p className="text-xs text-gray-300 mb-1">
            Meetings:{" "}
            <span className="text-cyan-400 font-semibold">
              {meetingCount}/{MAX_FREE_MEETINGS}
            </span>
          </p>
          <Progress value={meetingProgress} className="h-2 bg-slate-800" />
        </div>
      </div>

      {/* Upgrade Button */}
      <Button
        asChild
        className={cn(
          "w-full text-white text-sm font-medium rounded-xl shadow-md transition-all duration-300",
          isNearLimit
            ? "bg-gradient-to-r from-amber-500 to-red-500 hover:from-amber-400 hover:to-red-400"
            : "bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500"
        )}
      >
        <Link href="/upgrade">
          {isNearLimit ? "Upgrade Soon ⚠️" : "Upgrade Plan 🚀"}
        </Link>
      </Button>
    </div>
  );
};
