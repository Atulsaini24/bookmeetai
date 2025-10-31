"use client";

import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const DataPagination = ({
  page,
  totalPages,
  onPageChange,
}: Props) => {
  if (totalPages <= 1) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="flex items-center justify-between py-4 px-2"
    >
      <div className="flex-1 text-sm text-muted-foreground">
        Page <span className="font-semibold text-foreground">{page}</span> of{" "}
        <span className="font-semibold text-foreground">{totalPages || 1}</span>
      </div>

      <div className="flex items-center space-x-3">
        <Button
          disabled={page === 1}
          variant="outline"
          size="sm"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          className="border border-neutral-700/40 bg-neutral-900/60 text-neutral-300 
                     hover:bg-neutral-800 hover:text-white hover:shadow-[0_0_10px_rgba(99,102,241,0.3)]
                     transition-all duration-200"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Prev
        </Button>

        <motion.div
          key={page}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="px-3 py-1 text-sm font-medium bg-neutral-800/70 rounded-lg border border-neutral-700/40 text-white"
        >
          {page}
        </motion.div>

        <Button
          disabled={page === totalPages || totalPages === 0}
          variant="outline"
          size="sm"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          className="border border-neutral-700/40 bg-neutral-900/60 text-neutral-300 
                     hover:bg-neutral-800 hover:text-white hover:shadow-[0_0_10px_rgba(99,102,241,0.3)]
                     transition-all duration-200"
        >
          Next
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </motion.div>
  );
};
