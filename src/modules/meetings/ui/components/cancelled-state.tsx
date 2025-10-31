import { EmptySate } from "@/components/empty-state";
import { motion } from "framer-motion";

export const CancelledState = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="rounded-2xl px-6 py-10 flex flex-col gap-y-6 items-center justify-center 
                 bg-gradient-to-br from-red-500/10 via-slate-900/70 to-slate-800/60 
                 backdrop-blur-xl border border-red-500/20 
                 shadow-[0_0_25px_rgba(239,68,68,0.25)] text-center"
    >
      <EmptySate
        image="/cancelled.svg"
        title="❌ Meeting Cancelled"
        description="This meeting has been cancelled and is no longer active."
      />

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-sm text-red-400 font-medium tracking-wide"
      >
        Please schedule a new meeting if needed.
      </motion.p>
    </motion.div>
  );
};
