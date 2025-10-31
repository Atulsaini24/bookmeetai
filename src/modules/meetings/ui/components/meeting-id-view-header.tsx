import {
  ChevronRightIcon,
  TrashIcon,
  PencilIcon,
  MoreVerticalIcon,
} from "lucide-react";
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
  meetingId: string;
  meetingName: string;
  onEdit: () => void;
  onRemove: () => void;
}

export const MeetingIdViewHeader = ({
  meetingId,
  meetingName,
  onEdit,
  onRemove,
}: Props) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex items-center justify-between w-full border-b border-white/10 pb-3 mb-4"
    >
      {/* Breadcrumb with glow */}
      <Breadcrumb>
        <BreadcrumbList className="flex items-center gap-2">
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link
                href="/meetings"
                className="font-semibold text-lg bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent hover:opacity-80 transition"
              >
                My Meetings
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="text-slate-400 [&>svg]:size-4">
            <ChevronRightIcon />
          </BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link
                href={`/meetings/${meetingId}`}
                className="font-semibold text-lg text-white hover:text-cyan-400 transition"
              >
                {meetingName}
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Actions Dropdown */}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
            <Button
              variant="ghost"
              className="p-2 rounded-xl hover:bg-cyan-500/10 transition-colors"
            >
              <MoreVerticalIcon className="size-5 text-slate-300" />
            </Button>
          </motion.div>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          sideOffset={6}
          className="w-44 rounded-xl border border-white/10 bg-slate-900/90 backdrop-blur-xl shadow-lg"
        >
          <DropdownMenuItem
            onClick={onEdit}
            className="flex items-center gap-2 cursor-pointer hover:bg-white/10 rounded-lg transition"
          >
            <PencilIcon className="size-4 text-cyan-400" />
            <span>Edit Meeting</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={onRemove}
            className="flex items-center gap-2 cursor-pointer hover:bg-white/10 rounded-lg transition"
          >
            <TrashIcon className="size-4 text-red-400" />
            <span>Delete Meeting</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </motion.div>
  );
};
