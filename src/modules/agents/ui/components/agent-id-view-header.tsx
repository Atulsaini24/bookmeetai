"use client";

import { ChevronRightIcon, TrashIcon, PencilIcon, MoreVerticalIcon } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface Props {
  agentId: string;
  agentName: string;
  onEdit: () => void;
  onRemove: () => void;
}

export const AgentIdViewHeader = ({ agentId, agentName, onEdit, onRemove }: Props) => {
  return (
    <div className="flex items-center justify-between px-4 md:px-8 py-4 bg-gradient-to-r from-[#0a0a0f] via-[#10141c] to-[#0a0a0f] rounded-2xl border border-white/10 shadow-lg">
      {/* Breadcrumb */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Breadcrumb>
          <BreadcrumbList className="text-sm md:text-base text-muted-foreground">
            <BreadcrumbItem>
              <BreadcrumbLink asChild className="hover:text-blue-400 transition-colors">
                <Link href="/agents">My Agents</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>
              <ChevronRightIcon className="size-4 text-muted-foreground" />
            </BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbLink
                asChild
                className="font-semibold text-white hover:text-blue-400 transition-all"
              >
                <Link href={`/agents/${agentId}`}>{agentName}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </motion.div>

      {/* Actions */}
      <motion.div
        className="flex items-center gap-x-2"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
      >
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="hover:bg-white/10 hover:shadow-[0_0_10px_#00b3ff50] transition-all duration-300 rounded-full"
            >
              <MoreVerticalIcon className="text-blue-300" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="bg-[#0c0f16]/95 backdrop-blur-md border border-white/10 rounded-xl shadow-xl"
          >
            <DropdownMenuItem
              onClick={onEdit}
              className="flex items-center gap-x-2 text-sm hover:bg-blue-500/20 hover:text-blue-400 transition-all"
            >
              <PencilIcon className="size-4 text-blue-400" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={onRemove}
              className="flex items-center gap-x-2 text-sm hover:bg-red-500/20 hover:text-red-400 transition-all"
            >
              <TrashIcon className="size-4 text-red-400" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </motion.div>
    </div>
  );
};
