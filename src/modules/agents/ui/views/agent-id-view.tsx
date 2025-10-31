"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { VideoIcon, CalendarIcon, Edit3Icon, Trash2Icon } from "lucide-react";

import { useTRPC } from "@/trpc/client";
import { useConfirm } from "@/hooks/use-confirm";
import { GeneratedAvatar } from "@/components/generated-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UpdateAgentDialog } from "../components/update-agent-dialog";
import { LoadingState } from "@/components/loading-state";
import { ErrorState } from "@/components/error-state";

interface Props {
  agentId: string;
}

export const AgentIdView = ({ agentId }: Props) => {
  const trpc = useTRPC();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [updateAgentDialogOpen, setUpdateAgentDialogOpen] = useState(false);
  const { data } = useSuspenseQuery(trpc.agents.getOne.queryOptions({ id: agentId }));

  const removeAgent = useMutation(
    trpc.agents.remove.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries(trpc.agents.getMany.queryOptions({}));
        await queryClient.invalidateQueries(trpc.premium.getFreeUsage.queryOptions());
        router.push("/agents");
      },
      onError: (error) => toast.error(error.message),
    })
  );

  const [RemoveConfirmation, confirmRemove] = useConfirm(
    "Are you sure?",
    `This will remove ${data.meetingCount} associated meetings.`
  );

  const handleRemoveAgent = async () => {
    const ok = await confirmRemove();
    if (!ok) return;
    await removeAgent.mutateAsync({ id: agentId });
  };

  return (
    <>
      <RemoveConfirmation />
      <UpdateAgentDialog
        open={updateAgentDialogOpen}
        onOpenChange={setUpdateAgentDialogOpen}
        initialValues={data}
      />

      <div className="flex-1 py-6 px-4 md:px-8 flex flex-col gap-y-6">
        {/* Animated Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-x-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="relative"
            >
              <GeneratedAvatar
                variant="bottsNeutral"
                seed={data.name}
                className="size-14 ring-2 ring-cyan-500/60 rounded-full shadow-lg shadow-cyan-400/30"
              />
              <div className="absolute inset-0 rounded-full bg-cyan-500/10 blur-xl"></div>
            </motion.div>

            <div>
              <h2 className="text-3xl font-semibold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                {data.name}
              </h2>
              <p className="text-sm text-gray-400">AI Meeting Assistant</p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setUpdateAgentDialogOpen(true)}
              className="border-cyan-500/40 hover:bg-cyan-500/10 text-cyan-400"
            >
              <Edit3Icon className="w-4 h-4 mr-2" /> Edit
            </Button>
            <Button
              variant="outline"
              onClick={handleRemoveAgent}
              className="border-red-500/40 hover:bg-red-500/10 text-red-400"
            >
              <Trash2Icon className="w-4 h-4 mr-2" /> Delete
            </Button>
          </div>
        </motion.div>

        {/* Info Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-slate-900/80 to-slate-950/90 border border-white/10 backdrop-blur-2xl rounded-2xl shadow-[0_0_25px_rgba(56,189,248,0.15)] p-6 flex flex-col gap-6"
        >
          {/* Stats */}
          <div className="flex flex-wrap items-center gap-4">
            <Badge variant="outline" className="text-cyan-300 border-cyan-600/50 flex items-center gap-x-2">
              <VideoIcon className="w-4 h-4" />
              {data.meetingCount} {data.meetingCount === 1 ? "Meeting" : "Meetings"}
            </Badge>

            <Badge variant="outline" className="text-gray-300 border-gray-600/50 flex items-center gap-x-2">
              <CalendarIcon className="w-4 h-4" />
              Joined {new Date(data.createdAt).toLocaleDateString()}
            </Badge>
          </div>

          {/* Instructions */}
          <div className="flex flex-col gap-y-3">
            <p className="text-lg font-medium text-cyan-400">🧠 Instructions</p>
            <p className="text-gray-300 leading-relaxed whitespace-pre-line">
              {data.instructions || "No instructions provided."}
            </p>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export const AgentIdViewLoading = () => (
  <LoadingState title="Loading Agent" description="This may take a few seconds..." />
);

export const AgentIdViewError = () => (
  <ErrorState title="Error Loading Agent" description="Could not load agent details." />
);
