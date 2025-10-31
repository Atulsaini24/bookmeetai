"use client";

import { SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useMeetingsFilters } from "../../hooks/use-meetings-filter";
import { motion } from "framer-motion";

export const MeetingsSearchFilter = () => {
  const [filters, setFilters] = useMeetingsFilters();

  return (
    <motion.div
      initial={{ opacity: 0, y: -5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="relative"
    >
      <Input
        placeholder="Search meetings..."
        className="h-9 w-[220px] pl-8 pr-3 rounded-xl border border-white/10 bg-slate-900/70 backdrop-blur-xl text-sm text-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 shadow-[0_0_15px_rgba(34,211,238,0.15)] hover:shadow-[0_0_25px_rgba(34,211,238,0.25)] transition-all duration-300"
        value={filters.search}
        onChange={(e) => setFilters({ search: e.target.value })}
      />
      <SearchIcon className="size-4 absolute left-2 top-1/2 -translate-y-1/2 text-cyan-400 drop-shadow-[0_0_6px_rgba(34,211,238,0.8)] pointer-events-none" />
    </motion.div>
  );
};
