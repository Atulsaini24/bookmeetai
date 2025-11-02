"use client";

/**
 * tRPC Client setup for Next.js (App Router)
 * - Integrates with React Query
 * - Exports both `trpc` hooks and a <TRPCReactProvider />
 * - ✅ Fixed version: binds Provider context correctly
 */

import { useState } from "react";
import type { QueryClient } from "@tanstack/react-query";
import { QueryClientProvider } from "@tanstack/react-query";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { createTRPCContext } from "@trpc/tanstack-react-query";
import { createTRPCReact } from "@trpc/react-query";

import { makeQueryClient } from "./query-client";
import type { AppRouter } from "./routers/_app";

// 🟢 Import TRPC type helpers
import { inferRouterInputs, inferRouterOutputs } from "@trpc/server";

/* --------------------------------------------
   Global Types
--------------------------------------------- */

// ✅ Input/Output helpers for procedures
export type RouterInputs = inferRouterInputs<AppRouter>;
export type RouterOutputs = inferRouterOutputs<AppRouter>;

// ✅ Hook generator for queries & mutations
export const trpc = createTRPCReact<AppRouter>();

// ✅ Context-based Provider + Hook (you can still keep this)
export const { TRPCProvider, useTRPC } = createTRPCContext<AppRouter>();

/* --------------------------------------------
   Query Client Helpers
--------------------------------------------- */

let browserQueryClient: QueryClient;

/** Get QueryClient instance (singleton in browser, new in server) */
function getQueryClient() {
  if (typeof window === "undefined") {
    // Server always creates a new client
    return makeQueryClient();
  }
  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }
  return browserQueryClient;
}

/** Build correct API URL depending on env */
function getUrl() {
  const base = (() => {
    if (typeof window !== "undefined") return ""; // browser = relative
    return process.env.NEXT_PUBLIC_APP_URL; // server = absolute
  })();
  return `${base}/api/trpc`;
}

/* --------------------------------------------
   TRPCReactProvider (Fixed)
--------------------------------------------- */

/**
 * ✅ Updated version:
 * - Actually provides context for trpc hooks
 * - Keeps your original structure intact
 */
export function TRPCReactProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const queryClient = getQueryClient();

  // Create tRPC client (batching enabled)
  const [trpcClient] = useState(() =>
    trpc.createClient({
      links: [
        httpBatchLink({
          url: getUrl(),
        }),
      ],
    })
  );

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        {/* 🔹 Keep your TRPCProvider from createTRPCContext here */}
        <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
          {children}
        </TRPCProvider>
      </QueryClientProvider>
    </trpc.Provider>
  );
}
