"use client";

import Markdown from "react-markdown";
import Link from "next/link";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { GeneratedAvatar } from "@/components/generated-avatar";

import {
  SparklesIcon,
  FileTextIcon,
  BookOpenTextIcon,
  FileVideoIcon,
  ChartBarIcon,
  ClockFadingIcon,
} from "lucide-react";
import { format } from "date-fns";
import { formatDuration } from "@/lib/utils";
import { Transcript } from "./transcript";
import { ChatProvider } from "./chat-provider";
import { useQuery } from "@tanstack/react-query";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import { motion } from "framer-motion";
import { useTRPC } from "@/trpc/client";
import { useTranscriptAnalytics } from "../../hooks/use-transcript-analytics";
import type { MeetingGetOne } from "../../types";

// === Colors ===
const COLORS = ["#22D3EE", "#60A5FA", "#F472B6", "#F59E0B"];
const SENTIMENT_COLORS = {
  positive: "#22C55E",
  neutral: "#94A3B8",
  negative: "#EF4444",
};

export const CompletedState = ({ data }: { data: MeetingGetOne }) => {
    const trpc = useTRPC();
    const transcriptQuery = useQuery(
      trpc.meetings.getTranscript.queryOptions({ id: data.id })
    );

 const analytics = useTranscriptAnalytics(transcriptQuery.data ?? []);
  // 2. loading & error states
  if (transcriptQuery.isLoading) {
    return (
      <p className="p-6 text-center text-sm text-slate-400">
        Loading meeting analytics...
      </p>
    );
  }
  if (transcriptQuery.isError) {
    return (
      <p className="p-6 text-center text-sm text-red-500">
        Error loading transcript
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-y-4">
      <Tabs defaultValue="summary">
        {/* --- Tabs Header --- */}
        <div className="rounded-lg border px-3 bg-white">
          <ScrollArea>
            <TabsList className="p-0 bg-background justify-start rounded-none h-13">
              <TabsTrigger value="summary" className="tab-trigger">
                <BookOpenTextIcon />
                Summary
              </TabsTrigger>
              <TabsTrigger value="transcript" className="tab-trigger">
                <FileTextIcon />
                Transcript
              </TabsTrigger>
              <TabsTrigger value="recording" className="tab-trigger">
                <FileVideoIcon />
                Recording
              </TabsTrigger>
              <TabsTrigger value="chat" className="tab-trigger">
                <SparklesIcon />
                Ask AI
              </TabsTrigger>
              <TabsTrigger value="analytics" className="tab-trigger">
                <ChartBarIcon />
                Analytics
              </TabsTrigger>
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>

        {/* --- Chat --- */}
        <TabsContent value="chat">
          <ChatProvider meetingId={data.id} meetingName={data.name} />
        </TabsContent>

        {/* --- Transcript --- */}
        <TabsContent value="transcript">
          <Transcript meetingId={data.id} />
        </TabsContent>

        {/* --- Recording --- */}
        <TabsContent value="recording">
          <div className="bg-white rounded-lg border px-4 py-5">
            <video
              src={data.recordingUrl!}
              className="w-full rounded-lg"
              controls
            />
          </div>
        </TabsContent>

        {/* Summary */}
        <TabsContent value="summary">
          <div className="bg-white rounded-lg border">
            <div className="px-4 py-5 gap-y-5 flex flex-col col-span-5">
              {/* Title */}
              <h2 className="text-2xl font-medium capitalize">{data.name}</h2>

              {/* Agent + Date */}
              <div className="flex gap-x-2 items-center">
                <Link
                  href={`/agents/${data.agent.id}`}
                  className="flex items-center gap-x-2 underline underline-offset-4 capitalize"
                >
                  <GeneratedAvatar
                    variant="bottsNeutral"
                    seed={data.agent.name}
                    className="size-5"
                  />
                  {data.agent.name}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {data.startedAt ? format(data.startedAt, "PPP") : ""}
                </p>
              </div>

              {/* Summary Label */}
              <div className="flex gap-x-2 items-center">
                <SparklesIcon className="size-4 text-blue-500" />
                <p className="text-sm font-medium">General summary</p>
              </div>

              {/* Duration Badge */}
              <Badge
                variant="outline"
                className="flex items-center gap-x-2 [&>svg]:size-4"
              >
                <ClockFadingIcon className="text-blue-700" />
                {data.duration ? formatDuration(data.duration) : "No duration"}
              </Badge>

              {/* Markdown Content */}
              <div className="prose prose-sm max-w-none">
                <Markdown
                  components={{
                    h1: ({ node, ...props }) => (
                      <h1 className="text-2xl font-semibold mb-4" {...props} />
                    ),
                    h2: ({ node, ...props }) => (
                      <h2 className="text-xl font-semibold mb-3" {...props} />
                    ),
                    h3: ({ node, ...props }) => (
                      <h3 className="text-lg font-medium mb-2" {...props} />
                    ),
                    p: ({ node, ...props }) => (
                      <p className="text-slate-700 leading-relaxed mb-3" {...props} />
                    ),
                    ul: ({ node, ...props }) => (
                      <ul className="list-disc list-inside space-y-1 mb-3" {...props} />
                    ),
                    ol: ({ node, ...props }) => (
                      <ol
                        className="list-decimal list-inside space-y-1 mb-3"
                        {...props}
                      />
                    ),
                    li: ({ node, ...props }) => (
                      <li className="text-slate-600" {...props} />
                    ),
                    code: ({ node, ...props }) => (
                      <code
                        className="bg-slate-100 px-1.5 py-0.5 rounded text-sm font-mono"
                        {...props}
                      />
                    ),
                    blockquote: ({ node, ...props }) => (
                      <blockquote
                        className="border-l-4 border-slate-300 pl-3 italic text-slate-600 my-3"
                        {...props}
                      />
                    ),
                  }}
                >
                  {data.summary}
                </Markdown>
              </div>
            </div>
          </div>
        </TabsContent>


        {/* --- Analytics --- */}
        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Talktime Split */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="card-analytics"
            >
              <h3 className="font-semibold text-lg mb-2">Who Talked the Most?</h3>
              <p className="text-sm text-slate-400 mb-4">
                Talktime split by participant
              </p>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <RechartsTooltip
                      contentStyle={{
                        background: "rgba(15,23,42,0.95)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "10px",
                        color: "white",
                      }}
                    />
                    <Pie
                      data={analytics.talktime}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={4}
                    >
                      {analytics.talktime.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 space-y-2">
                {analytics.talktime
                  .sort((a, b) => b.value - a.value)
                  .map((t, i) => (
                    <motion.div
                      key={t.name}
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-center gap-3"
                    >
                      <GeneratedAvatar
                        seed={t.name}
                        variant="bottsNeutral"
                        className="size-6"
                      />
                      <span className="text-sm">{t.name}</span>
                      <span className="ml-auto font-semibold text-cyan-400">
                        {t.value}%
                      </span>
                    </motion.div>
                  ))}
              </div>
            </motion.div>

            {/* Sentiment Pulse */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="card-analytics"
            >
              <h3 className="font-semibold text-lg mb-2">Mood of the Meeting</h3>
              <Badge
                variant="outline"
                className="border-emerald-400/40 text-emerald-300 mb-2"
              >
                {analytics.mood.emoji} {analytics.mood.label}
              </Badge>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.sentimentTimeline}>
                    <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                    <XAxis dataKey="section" stroke="#94A3B8" />
                    <YAxis stroke="#94A3B8" />
                    <RechartsTooltip
                      contentStyle={{
                        background: "rgba(15,23,42,0.95)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "10px",
                        color: "white",
                      }}
                    />
                    <Bar
                      dataKey="positive"
                      stackId="a"
                      fill="url(#positiveGradient)"
                    />
                    <Bar
                      dataKey="neutral"
                      stackId="a"
                      fill={SENTIMENT_COLORS.neutral}
                    />
                    <Bar
                      dataKey="negative"
                      stackId="a"
                      fill="url(#negativeGradient)"
                    />
                    <defs>
                      <linearGradient
                        id="positiveGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#4ade80" />
                        <stop offset="100%" stopColor="#22c55e" />
                      </linearGradient>
                      <linearGradient
                        id="negativeGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#f87171" />
                        <stop offset="100%" stopColor="#ef4444" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Timeline Heatmap */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9 }}
              className="card-analytics"
            >
              <h3 className="font-semibold text-lg mb-3">Timeline Heatmap</h3>
              <p className="text-xs text-slate-400 mb-4">
                Activity intensity per minute per speaker
              </p>
              <div className="space-y-3">
                {analytics.heatmap.cells.map((row) => (
                  <div key={row.speaker}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs w-24 truncate">{row.speaker}</span>
                      <div className="flex-1 grid grid-cols-24 gap-[2px]">
                        {row.values.map((v, i) => (
                          <div
                            key={i}
                            className="h-3 rounded"
                            style={{
                              background:
                                v === 0
                                  ? "rgba(148,163,184,0.18)"
                                  : `rgba(34,211,238,${0.2 + v * 0.15})`,
                              boxShadow:
                                v > 0 ? "0 0 6px rgba(34,211,238,0.35)" : "none",
                            }}
                            title={`Minute ${i + 1} • ${row.speaker} • Level ${v}`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                <span>Low</span>
                <div className="h-2 flex-1 mx-2 rounded bg-gradient-to-r from-slate-500/30 via-cyan-400/40 to-cyan-400" />
                <span>High</span>
              </div>
            </motion.div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// === Tailwind Helper Styles ===
// Put in globals.css or tailwind config if needed
// .tab-trigger { 
//   @apply text-muted-foreground rounded-none bg-background data-[state=active]:shadow-none border-b-2 border-transparent 
//   data-[state=active]:border-b-primary data-[state=active]:text-accent-foreground h-full hover:text-accent-foreground;
// }
// .card-analytics {
//   @apply rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/70 via-slate-950/80 to-black/90 
//   backdrop-blur-xl p-6 shadow-[0_0_25px_rgba(56,189,248,0.3)] transition-all duration-500;
// }
