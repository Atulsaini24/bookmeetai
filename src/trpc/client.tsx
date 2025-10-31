"use client";

/**
 * tRPC Client setup for Next.js (App Router)
 * - Integrates with React Query
 * - Exports both `trpc` hooks and a <TRPCReactProvider />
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

// ✅ Context-based Provider + Hook (from your original code)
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
   TRPCReactProvider
--------------------------------------------- */

/**
 * Wraps your app with React Query + tRPC Provider.
 * Add this inside `app/layout.tsx`:
 *
 *   <TRPCReactProvider>{children}</TRPCReactProvider>
 */
export function TRPCReactProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const queryClient = getQueryClient();

  // Create a tRPC client (batching enabled)
  const [trpcClient] = useState(() =>
    createTRPCClient<AppRouter>({
      links: [
        httpBatchLink({
          url: getUrl(),
        }),
      ],
    })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        {children}
      </TRPCProvider>
    </QueryClientProvider>
  );
}
