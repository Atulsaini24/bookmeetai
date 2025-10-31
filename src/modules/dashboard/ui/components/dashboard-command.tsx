"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Dispatch, SetStateAction, useState, useEffect } from "react";
import {
  CommandResponsiveDialog,
  CommandInput,
  CommandItem,
  CommandList,
  CommandGroup,
  CommandEmpty,
} from "@/components/ui/command";
import { useTRPC } from "@/trpc/client";
import { GeneratedAvatar } from "@/components/generated-avatar";
import {
  Loader2,
  Calendar,
  Bot,
  Sparkles,
  PlusCircle,
  Search,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
}

export const DashboardCommand = ({ open, setOpen }: Props) => {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const trpc = useTRPC();

  const meetings = useQuery(
    trpc.meetings.getMany.queryOptions({ search, pageSize: 100 })
  );
  const agents = useQuery(
    trpc.agents.getMany.queryOptions({ search, pageSize: 100 })
  );

  // reset search when dialog closes
  useEffect(() => {
    if (!open) setSearch("");
  }, [open]);

  // Neon gradient helper
  const glow =
    "shadow-[0_0_15px_rgba(0,200,255,0.4),0_0_30px_rgba(150,100,255,0.4)]";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: -10 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          <CommandResponsiveDialog
            shouldFilter={false}
            open={open}
            onOpenChange={setOpen}
          >
            {/* Input Field */}
            <div className="relative">
              <CommandInput
                placeholder="🔍 Search meetings, agents, or run AI commands..."
                value={search}
                onValueChange={(value) => setSearch(value)}
                className={`backdrop-blur-xl bg-black/40 border border-cyan-500/30 text-white placeholder:text-gray-400 rounded-xl px-4 py-2 focus:ring-2 focus:ring-cyan-400/40 transition-all duration-200 ${glow}`}
              />
              {(meetings.isFetching || agents.isFetching) && (
                <Loader2 className="absolute right-4 top-3 h-4 w-4 animate-spin text-cyan-300" />
              )}
            </div>

            <CommandList className="bg-gradient-to-b from-gray-950/80 to-gray-900/80 backdrop-blur-xl rounded-b-xl mt-2 border border-cyan-400/10">
              {/* --- AI COMMANDS SECTION --- */}
              <CommandGroup heading="⚡ AI Actions">
                <CommandItem
                  className="flex items-center gap-2 hover:bg-cyan-400/10 transition-all"
                  onSelect={() => {
                    setOpen(false);
                    router.push("/ai/run");
                  }}
                >
                  <PlusCircle className="size-4 text-green-400" />
                  <span>Create New Meeting</span>
                </CommandItem>
                <CommandItem
                  className="flex items-center gap-2 hover:bg-cyan-400/10 transition-all"
                  onSelect={() => {
                    setOpen(false);
                    router.push("/agents/new");
                  }}
                >
                  <Bot className="size-4 text-purple-400" />
                  <span>Create New Agent</span>
                </CommandItem>
              </CommandGroup>

              {/* --- MEETINGS SECTION --- */}
              <CommandGroup heading="📅 Meetings">
                <CommandEmpty>
                  <span className="text-gray-400 text-sm">
                    No meetings found
                  </span>
                </CommandEmpty>
                {meetings.data?.items.map((meeting) => (
                  <CommandItem
                    key={meeting.id}
                    onSelect={() => {
                      router.push(`/meetings/${meeting.id}`);
                      setOpen(false);
                    }}
                    className="flex items-center gap-2 hover:bg-cyan-500/10"
                  >
                    <Calendar className="size-4 text-cyan-300" />
                    <span>{meeting.name}</span>
                  </CommandItem>
                ))}
              </CommandGroup>

              {/* --- AGENTS SECTION --- */}
              <CommandGroup heading="🤖 Agents">
                <CommandEmpty>
                  <span className="text-gray-400 text-sm">No agents found</span>
                </CommandEmpty>
                {agents.data?.items.map((agent) => (
                  <CommandItem
                    key={agent.id}
                    onSelect={() => {
                      router.push(`/agents/${agent.id}`);
                      setOpen(false);
                    }}
                    className="flex items-center gap-2 hover:bg-purple-500/10"
                  >
                    <GeneratedAvatar
                      seed={agent.name}
                      variant="bottsNeutral"
                      className="size-5"
                    />
                    <span>{agent.name}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>

            <div className="text-xs text-gray-500 text-center py-3 border-t border-cyan-500/10">
              Press{" "}
              <kbd className="px-1 py-0.5 bg-cyan-500/20 text-cyan-300 rounded">
                Ctrl
              </kbd>{" "}
              +{" "}
              <kbd className="px-1 py-0.5 bg-cyan-500/20 text-cyan-300 rounded">
                K
              </kbd>{" "}
              to open anywhere
            </div>
          </CommandResponsiveDialog>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
