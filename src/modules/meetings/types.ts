import { inferRouterOutputs } from "@trpc/server";
import type { AppRouter } from "@/trpc/routers/_app";

// === Meetings ===
export type MeetingGetOne = inferRouterOutputs<AppRouter>["meetings"]["getOne"];
export type MeetingGetMany =
  inferRouterOutputs<AppRouter>["meetings"]["getMany"]["items"];

export enum MeetingStatus {
  Upcoming = "upcoming",
  Active = "active",
  Completed = "completed",
  Processing = "processing",
  Cancelled = "cancelled",
}

// === Transcript ===

// Raw transcript line from JSONL file
export type StreamTranscriptItem = {
  speaker_id: string;
  type: string;
  text: string;
  start_ts: number;
  stop_ts: number;
};

// Enriched transcript line returned by TRPC (with user info)
export type TranscriptWithUser = {
  speaker_id: string;
  type: string;
  text: string;
  start_ts: number;
  stop_ts: number;
  user: {
    name: string;
    image: string;
  };
};
