"use client";

import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { MeetingGetMany } from "../../types";
import { GeneratedAvatar } from "@/components/generated-avatar";
import {
  CircleCheckIcon,
  CircleXIcon,
  ClockArrowUpIcon,
  ClockFadingIcon,
  CornerDownRightIcon,
  LoaderIcon,
} from "lucide-react";

import { cn, formatDuration } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const statusIconMap = {
  upcoming: ClockArrowUpIcon,
  active: LoaderIcon,
  completed: CircleCheckIcon,
  processing: LoaderIcon,
  cancelled: CircleXIcon,
};

const statusStyleMap = {
  upcoming:
    "bg-gradient-to-r from-yellow-400/20 to-orange-500/20 text-yellow-300 border-yellow-400/20 shadow-[0_0_12px_rgba(250,204,21,0.3)]",
  active:
    "bg-gradient-to-r from-blue-500/20 to-cyan-400/20 text-blue-300 border-blue-500/20 shadow-[0_0_12px_rgba(59,130,246,0.3)] animate-pulse",
  completed:
    "bg-gradient-to-r from-emerald-400/20 to-green-500/20 text-emerald-300 border-emerald-400/20 shadow-[0_0_12px_rgba(34,197,94,0.3)]",
  cancelled:
    "bg-gradient-to-r from-rose-500/20 to-red-500/20 text-rose-300 border-rose-500/20 shadow-[0_0_12px_rgba(239,68,68,0.3)]",
  processing:
    "bg-gradient-to-r from-gray-600/20 to-slate-400/20 text-slate-300 border-slate-500/20 shadow-[0_0_12px_rgba(148,163,184,0.3)]",
};

export const columns: ColumnDef<MeetingGetMany[number]>[] = [
  {
    accessorKey: "name",
    header: "Meeting name",
    cell: ({ row }) => (
      <div className="flex flex-col gap-y-1 hover:scale-[1.01] transition-transform duration-300">
        <span className="font-semibold capitalize text-white drop-shadow-[0_0_6px_rgba(56,189,248,0.35)]">
          {row.original.name}
        </span>
        <div className="flex items-center gap-x-2 text-slate-400 text-sm">
          <div className="flex items-center gap-x-1">
            <CornerDownRightIcon className="size-3 opacity-60" />
            <span className="max-w-[200px] truncate capitalize">
              {row.original.agent.name}
            </span>
          </div>
          <GeneratedAvatar
            variant="bottsNeutral"
            seed={row.original.agent.name}
            className="size-5"
          />
          <span>
            {row.original.startedAt
              ? format(row.original.startedAt, "MMM d")
              : ""}
          </span>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const Icon =
        statusIconMap[row.original.status as keyof typeof statusIconMap];
      return (
        <Badge
          variant="outline"
          className={cn(
            "capitalize flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-300",
            statusStyleMap[row.original.status as keyof typeof statusStyleMap]
          )}
        >
          <Icon
            className={cn(
              "size-4",
              row.original.status === "processing" && "animate-spin"
            )}
          />
          {row.original.status}
        </Badge>
      );
    },
  },
  {
    accessorKey: "duration",
    header: "Duration",
    cell: ({ row }) => (
      <Badge
        variant="outline"
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-800/60 text-blue-300 border-blue-400/20 shadow-[0_0_12px_rgba(59,130,246,0.25)]"
      >
        <ClockFadingIcon className="size-4 animate-pulse text-blue-400" />
        {row.original.duration
          ? formatDuration(row.original.duration)
          : "No duration"}
      </Badge>
    ),
  },
];
