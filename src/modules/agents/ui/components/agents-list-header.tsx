"use client";

import { Button } from "@/components/ui/button";
import { PlusIcon, XCircleIcon, FilterIcon } from "lucide-react";
import { NewAgentDialog } from "./new-agent-dialog";
import { useState } from "react";
import { useAgentsFilters } from "../../hooks/use-agents-filter";
import { AgentsSearchFilter } from "./agent-search-filter";
import { DEFAULT_PAGE } from "@/constants";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const AgentsListHeader = () => {
  const [filters, setFilters] = useAgentsFilters();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const isAnyFilterModified = !!filters.search;

  const onClearFilters = () => {
    setFilters({
      search: "",
      page: DEFAULT_PAGE,
    });
  };

  return (
    <>
      <NewAgentDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />

      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className={cn(
          "sticky top-0 z-10 bg-background/60 backdrop-blur-md border-b border-border/40",
          "py-4 px-4 md:px-8 flex flex-col gap-y-4"
        )}
      >
        {/* Header Section */}
        <div className="flex items-center justify-between">
          <div>
            <h5 className="font-semibold text-xl bg-gradient-to-r from-blue-600 to-indigo-400 text-transparent bg-clip-text">
              My Agents
            </h5>
            <p className="text-sm text-muted-foreground">
              Manage and customize your AI agents easily.
            </p>
          </div>
          <Button
            onClick={() => setIsDialogOpen(true)}
            className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-500 text-white hover:shadow-lg hover:shadow-blue-500/30 transition-all"
          >
            <PlusIcon className="mr-1 h-4 w-4" />
            New Agent
          </Button>
        </div>

        {/* Filters + Search */}
        <ScrollArea>
          <div className="flex items-center gap-x-3 p-1">
            <div className="flex items-center gap-2 flex-1">
              <AgentsSearchFilter />
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl flex items-center gap-1 hover:border-blue-400 transition"
              >
                <FilterIcon className="size-4" />
                Filters
              </Button>
            </div>

            {isAnyFilterModified && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearFilters}
                className="text-muted-foreground hover:text-red-500 transition"
              >
                <XCircleIcon className="h-4 w-4 mr-1" />
                Clear
              </Button>
            )}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </motion.div>
    </>
  );
};
