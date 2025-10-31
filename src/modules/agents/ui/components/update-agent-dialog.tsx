"use client";

import { ResponsiveDialog } from "@/components/responsive-dialog";
import { AgentForm } from "./agent-form";
import { AgentGetOne } from "../../types";
import { motion } from "framer-motion";

interface UpdateAgentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialValues: AgentGetOne;
}

export const UpdateAgentDialog = ({
  open,
  onOpenChange,
  initialValues,
}: UpdateAgentDialogProps) => {
  return (
    <ResponsiveDialog
      title="Edit Agent"
      description="Update your agent’s name or behavior instructions."
      open={open}
      onOpenChange={onOpenChange}
      className="backdrop-blur-2xl bg-gradient-to-br from-slate-900/90 to-slate-950/90 
                 border border-cyan-500/20 shadow-[0_0_25px_rgba(56,189,248,0.15)] rounded-2xl 
                 transition-all"
    >
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="p-2"
      >
        
        <AgentForm
          onSuccess={() => onOpenChange(false)}
          onCancel={() => onOpenChange(false)}
          initialValues={initialValues}
        />
      </motion.div>
    </ResponsiveDialog>
  );
};
