"use client";

import { useState } from "react";
import { format } from "date-fns";
import { SearchIcon } from "lucide-react";
import Highlighter from "react-highlight-words";
import { useQuery } from "@tanstack/react-query";

import { useTRPC } from "@/trpc/client";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { generatedAvatarUri } from "@/lib/avatar";
import { motion } from "framer-motion";

interface Props {
  meetingId: string;
}

export const Transcript = ({ meetingId }: Props) => {
  const trpc = useTRPC();
  const { data } = useQuery(
    trpc.meetings.getTranscript.queryOptions({ id: meetingId })
  );

  const [searchQuery, setSearchQuery] = useState("");
  const filteredData = (data ?? []).filter((item) =>
    item.text.toString().toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="w-full rounded-2xl px-6 py-6 flex flex-col gap-y-5 border border-white/10
                 bg-gradient-to-br from-slate-900/70 to-slate-800/50 backdrop-blur-xl
                 shadow-[0_0_25px_rgba(56,189,248,0.25)]"
    >
      {/* Header */}
      <p className="text-lg font-semibold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
        Transcript
      </p>

      {/* Search Box */}
      <div className="relative max-w-sm">
        <Input
          placeholder="🔍 Search transcript..."
          className="pl-8 h-10 rounded-xl bg-slate-800/70 border-white/10 text-sm text-slate-200 placeholder:text-slate-400 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/30"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-cyan-400" />
      </div>

      {/* Transcript List */}
      <ScrollArea className="h-[400px] pr-2">
        <div className="flex flex-col gap-y-3">
          {filteredData.map((item) => (
            <motion.div
              key={item.start_ts}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              whileHover={{ scale: 1.02 }}
              className="flex flex-col gap-y-2 rounded-xl border border-white/10 p-4
                         bg-slate-900/60 backdrop-blur-lg hover:border-cyan-400/40
                         transition-all duration-300"
            >
              {/* Speaker Info */}
              <div className="flex gap-x-3 items-center">
                <Avatar className="size-8 ring-1 ring-cyan-400/40">
                  <AvatarImage
                    src={
                      item.user.image ??
                      generatedAvatarUri({
                        seed: item.user.name,
                        variant: "initials",
                      })
                    }
                    alt="User Avatar"
                  />
                </Avatar>
                <p className="text-sm font-medium text-white">
                  {item.user.name}
                </p>
                <p className="text-xs font-mono text-cyan-400 ml-auto">
                  {format(new Date(0, 0, 0, 0, 0, 0, item.start_ts), "mm:ss")}
                </p>
              </div>

              {/* Transcript Line */}
              <Highlighter
                className="text-sm text-slate-300 leading-relaxed"
                highlightClassName="bg-gradient-to-r from-yellow-400/60 to-yellow-500/40 text-white px-1 rounded"
                searchWords={[searchQuery]}
                autoEscape={true}
                textToHighlight={item.text}
              />
            </motion.div>
          ))}

          {filteredData.length === 0 && (
            <p className="text-center text-slate-500 italic">
              No transcript matches your search.
            </p>
          )}
        </div>
      </ScrollArea>
    </motion.div>
  );
};
