"use client";

import { ColumnDef } from "@tanstack/react-table";
import { AgentsGetMany } from "../../types";
import { GeneratedAvatar } from "@/components/generated-avatar";
import { CornerDownRightIcon, VideoIcon, EyeIcon, PencilIcon, TrashIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export const columns: ColumnDef<AgentsGetMany[number]>[] = [
  {
    accessorKey: "name",
    header: "Agent",
    cell: ({ row }) => {
      const router = useRouter();
      const agent = row.original;

      return (
        <div className="group flex items-center justify-between rounded-lg border border-transparent hover:border-border/40 hover:bg-muted/30 transition-all duration-300 p-2">
          <div className="flex flex-col gap-y-1">
            <div className="flex items-center gap-x-2">
              <GeneratedAvatar
                variant="bottsNeutral"
                seed={agent.name}
                className="size-7 group-hover:scale-110 transition-transform duration-300"
              />
              <span className="font-semibold capitalize">{agent.name}</span>
            </div>

            <div className="flex items-center gap-x-2">
              <CornerDownRightIcon className="size-3 text-muted-foreground" />
              <span className="text-sm text-muted-foreground max-w-[200px] truncate capitalize">
                {agent.instructions}
              </span>
            </div>
          </div>

          {/* Quick actions */}
          <div className="hidden group-hover:flex items-center gap-x-2 transition-all">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push(`/agents/${agent.id}`)}
              className="hover:bg-blue-100/50"
              title="View Agent"
            >
              <EyeIcon className="size-4 text-blue-600" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push(`/agents/${agent.id}?edit=true`)}
              className="hover:bg-amber-100/50"
              title="Edit Agent"
            >
              <PencilIcon className="size-4 text-amber-600" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => toast("🗑️ Delete clicked (implement handler)")}
              className="hover:bg-rose-100/50"
              title="Delete Agent"
            >
              <TrashIcon className="size-4 text-rose-600" />
            </Button>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "meetingCount",
    header: "Meetings",
    cell: ({ row }) => (
      <Badge
        variant="outline"
        className="flex items-center gap-x-2 px-3 py-1 text-sm bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 transition-all"
      >
        <VideoIcon className="text-blue-600 size-4" />
        {row.original.meetingCount}{" "}
        {row.original.meetingCount === 1 ? "meeting" : "meetings"}
      </Badge>
    ),
  },
];
