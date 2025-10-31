"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const DataPagination = ({ page, totalPages, onPageChange }: Props) => {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex items-center gap-2">
      {/* Prev Button */}
      <motion.div
        whileHover={{ scale: 1.1, boxShadow: "0 0 20px rgba(34,211,238,0.5)" }}
        whileTap={{ scale: 0.9 }}
      >
        <Button
          size="sm"
          variant="outline"
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
          className="w-10 h-10 rounded-xl border-white/10 hover:border-cyan-400/50 hover:bg-cyan-500/10 text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="size-4" />
        </Button>
      </motion.div>

      {/* Numbered Pages */}
      {pages.map((p) => (
        <motion.div
          key={p}
          whileHover={{ scale: 1.12, boxShadow: "0 0 20px rgba(34,211,238,0.6)" }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: "spring", stiffness: 250, damping: 15 }}
        >
          <Button
            size="sm"
            variant={p === page ? "default" : "outline"}
            onClick={() => onPageChange(p)}
            className={`w-10 h-10 rounded-xl transition-all ${
              p === page
                ? "bg-gradient-to-r from-cyan-400 to-blue-500 text-white shadow-lg shadow-cyan-400/30"
                : "border border-white/10 hover:border-cyan-400/50 hover:bg-cyan-500/10 text-slate-300 hover:text-white"
            }`}
          >
            {p}
          </Button>
        </motion.div>
      ))}

      {/* Next Button */}
      <motion.div
        whileHover={{ scale: 1.1, boxShadow: "0 0 20px rgba(34,211,238,0.5)" }}
        whileTap={{ scale: 0.9 }}
      >
        <Button
          size="sm"
          variant="outline"
          disabled={page === totalPages}
          onClick={() => onPageChange(page + 1)}
          className="w-10 h-10 rounded-xl border-white/10 hover:border-cyan-400/50 hover:bg-cyan-500/10 text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronRight className="size-4" />
        </Button>
      </motion.div>
    </div>
  );
};
