"use client";

import { motion } from "framer-motion";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";
import { useRouter } from "next/navigation";

import { LoadingState } from "@/components/loading-state";
import { ErrorState } from "@/components/error-state";
import { EmptySate } from "@/components/empty-state";
import { useAgentsFilters } from "../../hooks/use-agents-filter";
import { DataPagination } from "../components/data-pagination";
import { GeneratedAvatar } from "@/components/generated-avatar";

export const AgentsView = () => {
  const router = useRouter();
  const [filters, setFilters] = useAgentsFilters();

  const trpc = useTRPC();
  const { data } = useSuspenseQuery(
    trpc.agents.getMany.queryOptions({
      ...filters,
    })
  );

  if (data.items.length === 0) {
    return (
      <EmptySate
        title="Create your first AI Agent 🤖"
        description="Your agents can assist in meetings, follow commands, and automate your workflow."
      />
    );
  }

  return (
    <div className="flex-1 pb-6 px-4 md:px-8 flex flex-col gap-y-6">
      <motion.h1
        className="text-2xl font-semibold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        Your AI Agents
      </motion.h1>

      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        initial="hidden"
        animate="show"
        variants={{
          hidden: { opacity: 0 },
          show: {
            opacity: 1,
            transition: {
              staggerChildren: 0.08,
            },
          },
        }}
      >
        {data.items.map((agent) => (
          <motion.div
            key={agent.id}
            variants={{
              hidden: { opacity: 0, y: 20 },
              show: { opacity: 1, y: 0 },
            }}
            whileHover={{
              scale: 1.03,
              boxShadow: "0 0 25px rgba(56,189,248,0.25)",
            }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            onClick={() => router.push(`/agents/${agent.id}`)}
            className="cursor-pointer rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/60 to-slate-800/40 backdrop-blur-xl p-5 flex flex-col items-center justify-center text-center transition-all duration-300 hover:border-cyan-400/40"
          >
            <GeneratedAvatar
              seed={agent.name}
              variant="bottsNeutral"
              className="size-14 mb-3"
            />
            <p className="text-base font-medium text-white">{agent.name}</p>
            <p className="text-xs text-muted-foreground line-clamp-2">
              {agent.instructions || "No instruction provided"}
            </p>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="flex justify-center mt-4"
      >
        <DataPagination
          page={filters.page}
          totalPages={data.totalPages}
          onPageChange={(page) => setFilters({ page })}
        />
      </motion.div>
    </div>
  );
};

export const AgentsViewLoading = () => (
  <LoadingState
    title="Loading Agents"
    description="Your AI agents are getting ready..."
  />
);

export const AgentsViewError = () => (
  <ErrorState
    title="Error Loading Agents"
    description="Something went wrong while fetching agents. Please try again."
  />
);
