"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";
import { CommandSelect } from "@/components/command-select";
import { GeneratedAvatar } from "@/components/generated-avatar";
import { useMeetingsFilters } from "../../hooks/use-meetings-filter";
import { motion } from "framer-motion";

export const AgentIdFilter = () => {
  const [filters, setFilters] = useMeetingsFilters();
  const trpc = useTRPC();

  const [agentSearch, setAgentSearch] = useState("");
  const { data } = useQuery(
    trpc.agents.getMany.queryOptions({
      pageSize: 100,
      search: agentSearch,
    })
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: -5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="w-full"
    >
      <CommandSelect
        className="h-10 rounded-xl border border-white/10 bg-gradient-to-r from-slate-900/60 via-slate-800/50 to-slate-950/70 backdrop-blur-xl text-white shadow-[0_0_20px_rgba(56,189,248,0.15)] hover:shadow-[0_0_25px_rgba(56,189,248,0.3)] transition-all"
        placeholder="✨ Choose an Agent"
        options={(data?.items ?? []).map((agent) => ({
          id: agent.id,
          value: agent.id,
          children: (
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center gap-x-3 px-2 py-1 rounded-md cursor-pointer"
            >
              <GeneratedAvatar
                seed={agent.name}
                variant="bottsNeutral"
                className="size-5 ring-1 ring-cyan-400/40 rounded-full"
              />
              <span className="text-sm font-medium">{agent.name}</span>
            </motion.div>
          ),
        }))}
        onSelect={(value) => setFilters({ agentId: value })}
        onSearch={setAgentSearch}
        value={filters.agentId ?? ""}
      />
    </motion.div>
  );
};
