"use client";

import { z } from "zod";
import { useTRPC } from "@/trpc/client";
import { useForm } from "react-hook-form";
import { AgentGetOne } from "../../types";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { GeneratedAvatar } from "@/components/generated-avatar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { agentsInsertSchema } from "../../schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

interface AgentFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  initialValues?: AgentGetOne;
}

export const AgentForm = ({
  onSuccess,
  onCancel,
  initialValues,
}: AgentFormProps) => {
  const trpc = useTRPC();
  const router = useRouter();
  const queryClient = useQueryClient();

  const createAgent = useMutation(
    trpc.agents.create.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries(trpc.agents.getMany.queryOptions({}));
        await queryClient.invalidateQueries(trpc.premium.getFreeUsage.queryOptions());
        onSuccess?.();
        toast.success("Agent created successfully 🎉");
      },
      onError: (error) => {
        toast.error(error.message);
        if (error.data?.code === "FORBIDDEN") router.push("/upgrade");
      },
    })
  );

  const updateAgent = useMutation(
    trpc.agents.update.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries(trpc.agents.getMany.queryOptions({}));
        if (initialValues?.id) {
          await queryClient.invalidateQueries(
            trpc.agents.getOne.queryOptions({ id: initialValues.id })
          );
        }
        onSuccess?.();
        toast.success("Agent updated successfully ✨");
      },
      onError: (error) => toast.error(error.message),
    })
  );

  const form = useForm<z.infer<typeof agentsInsertSchema>>({
    resolver: zodResolver(agentsInsertSchema),
    defaultValues: {
      name: initialValues?.name ?? "",
      instructions: initialValues?.instructions ?? "",
    },
  });

  const isEdit = !!initialValues?.id;
  const isPending = createAgent.isPending || updateAgent.isPending;

  const onSubmit = (values: z.infer<typeof agentsInsertSchema>) => {
    if (isEdit) updateAgent.mutate({ ...values, id: initialValues.id });
    else createAgent.mutate(values);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="relative"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-cyan-500/10 blur-3xl rounded-2xl" />
      <div className="relative bg-background/70 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-lg">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="flex flex-col items-center gap-3">
              <GeneratedAvatar
                seed={form.watch("name")}
                variant="bottsNeutral"
                className="border-2 border-indigo-400/60 shadow-md shadow-indigo-500/30 size-20 rounded-full transition-transform hover:scale-105"
              />
              <p className="text-sm text-muted-foreground">
                {isEdit ? "Update agent details" : "Fill in the agent details below"}
              </p>
            </div>

            <FormField
              name="name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-indigo-300">Agent Name</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g. Math tutor"
                      className="bg-background border border-indigo-400/30 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-400/40 transition-all"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="instructions"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-indigo-300">
                    Instructions
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Describe what this agent does..."
                      className="bg-background border border-indigo-400/30 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-400/40 transition-all"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-between gap-x-2 pt-4">
              {onCancel && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={onCancel}
                  disabled={isPending}
                  className="hover:text-red-500 transition-colors"
                >
                  Cancel
                </Button>
              )}
              <Button
                disabled={isPending}
                type="submit"
                className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md shadow-indigo-500/30 hover:shadow-purple-500/40 transition-all"
              >
                {isEdit ? "Update Agent" : "Create Agent"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </motion.div>
  );
};
