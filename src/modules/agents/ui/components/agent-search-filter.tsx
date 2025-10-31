"use client";

import { SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAgentsFilters } from "../../hooks/use-agents-filter";

export const AgentsSearchFilter = () => {
  const [filters, setFilters] = useAgentsFilters();

  return (
    <div className="relative group">
      <SearchIcon
        className="absolute left-2 top-1/2 -translate-y-1/2 size-4 text-muted-foreground transition-colors group-focus-within:text-primary"
      />
      <Input
        placeholder="Search agents..."
        className="h-9 w-[220px] bg-background pl-8 pr-3 text-sm border-input hover:border-primary/40 focus-visible:ring-primary/30 transition-all duration-200"
        value={filters.search}
        onChange={(e) => setFilters({ search: e.target.value })}
      />
    </div>
  );
};
