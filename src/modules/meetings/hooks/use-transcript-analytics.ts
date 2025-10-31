"use client";

import { useMemo } from "react";
import type { TranscriptWithUser } from "../types";

type SentimentKey = "positive" | "neutral" | "negative";

export function useTranscriptAnalytics(transcript: TranscriptWithUser[]) {
  return useMemo(() => {
    if (!transcript?.length) {
      return {
        talktime: [],
        sentimentTimeline: [],
        heatmap: { buckets: [], cells: [] },
        mood: { label: "No Data", emoji: "😐" },
      };
    }

    // === Talktime calc (real durations from timestamps) ===
    const speakerDurations: Record<string, number> = {};
    transcript.forEach((t) => {
      const duration = (t.stop_ts ?? t.start_ts + 2000) - t.start_ts;
      speakerDurations[t.user.name] =
        (speakerDurations[t.user.name] ?? 0) + duration;
    });

    const total = Object.values(speakerDurations).reduce((a, b) => a + b, 0);
    const talktime = Object.entries(speakerDurations).map(([name, dur]) => ({
      name,
      value: total > 0 ? Math.round((dur / total) * 100) : 0,
    }));

    // === Mock Sentiment (replace later with NLP) ===
    const sentimentTimeline = [
      { section: "Intro", positive: 70, neutral: 25, negative: 5 },
      { section: "Middle", positive: 55, neutral: 35, negative: 10 },
      { section: "Wrap-up", positive: 65, neutral: 30, negative: 5 },
    ];

    // === Heatmap buckets ===
    const buckets = Array.from({ length: 24 }, (_, i) => i + 1);
    const speakers = Object.keys(speakerDurations);
    const cells = speakers.map((s) => ({
      speaker: s,
      values: buckets.map(() => Math.floor(Math.random() * 5)),
    }));

    // === Mood summary ===
    const avgPositive =
      sentimentTimeline.reduce((acc, row) => acc + row.positive, 0) /
      sentimentTimeline.length;
    const mood =
      avgPositive > 60
        ? { label: "Mostly Positive", emoji: "😃" }
        : avgPositive > 40
        ? { label: "Mixed", emoji: "😐" }
        : { label: "Negative Tilt", emoji: "😞" };

    return { talktime, sentimentTimeline, heatmap: { buckets, cells }, mood };
  }, [transcript]);
}
