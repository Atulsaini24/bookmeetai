"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from "recharts";
import { motion } from "framer-motion";
import { useTranscriptAnalytics } from "../../hooks/use-transcript-analytics";

interface Props {
  transcript: any[];
}

const COLORS = ["#06b6d4", "#3b82f6", "#a855f7", "#ef4444", "#f59e0b"];

export const TranscriptAnalytics = ({ transcript }: Props) => {
  const { talktime, sentimentTimeline, heatmap, mood } = useTranscriptAnalytics(transcript);

  return (
    <div className="flex flex-col gap-8">
      {/* Mood */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="p-6 rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/70 to-slate-950/80 shadow-lg flex flex-col items-center justify-center"
      >
        <span className="text-4xl">{mood.emoji}</span>
        <p className="mt-2 text-lg font-medium text-white">{mood.label}</p>
      </motion.div>

      {/* Talktime Pie Chart */}
      <div className="p-6 rounded-2xl border border-white/10 bg-slate-900/60 shadow-md">
        <h3 className="text-lg font-semibold mb-4 text-white">Who Talked the Most</h3>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={talktime}
              cx="50%"
              cy="50%"
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
              label
            >
              {talktime.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Sentiment Timeline */}
      <div className="p-6 rounded-2xl border border-white/10 bg-slate-900/60 shadow-md">
        <h3 className="text-lg font-semibold mb-4 text-white">Sentiment Timeline</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={sentimentTimeline}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="section" stroke="#ccc" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="positive" stackId="a" fill="#22c55e" />
            <Bar dataKey="neutral" stackId="a" fill="#facc15" />
            <Bar dataKey="negative" stackId="a" fill="#ef4444" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Heatmap */}
      <div className="p-6 rounded-2xl border border-white/10 bg-slate-900/60 shadow-md">
        <h3 className="text-lg font-semibold mb-4 text-white">Talktime Heatmap</h3>
        <div className="grid grid-cols-12 gap-1">
          {heatmap.cells.map((speaker) => (
            <div key={speaker.speaker} className="flex flex-col">
              <span className="text-xs text-white mb-1">{speaker.speaker}</span>
              <div className="grid grid-cols-12 gap-1">
                {speaker.values.map((val, idx) => (
                  <div
                    key={idx}
                    className="w-4 h-4 rounded-sm"
                    style={{
                      backgroundColor: `rgba(56,189,248,${val / 5})`, // intensity
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
