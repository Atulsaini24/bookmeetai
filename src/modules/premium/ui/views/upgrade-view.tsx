"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";
import { authClient } from "@/lib/auth-client";
import { ErrorState } from "@/components/error-state";
import { LoadingState } from "@/components/loading-state";
import { PricingCard } from "../components/pricing-card";
import { motion } from "framer-motion";

export const UpgradeView = () => {
  const trpc = useTRPC();

  const { data: products } = useSuspenseQuery(
    trpc.premium.getProducts.queryOptions()
  );

  const { data: currentSubscription } = useSuspenseQuery(
    trpc.premium.getCurrentSubsciption.queryOptions()
  );

  return (
    <div className="relative flex-1 py-10 px-4 md:px-12 flex flex-col gap-y-10">
      {/* Neon Background Orbs */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/3 w-[600px] h-[600px] rounded-full bg-cyan-500/20 blur-[180px] animate-pulse" />
        <div className="absolute bottom-0 right-1/3 w-[500px] h-[500px] rounded-full bg-purple-500/20 blur-[160px] animate-pulse delay-1000" />
      </div>

      {/* Heading */}
      <motion.h1
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent"
      >
        Choose Your Perfect Plan
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-center text-gray-400 max-w-2xl mx-auto"
      >
        You are currently on the{" "}
        <span className="font-semibold text-cyan-400">
          {currentSubscription?.name ?? "Free"}
        </span>{" "}
        plan. Upgrade to unlock more meetings, more AI agents, and premium
        features.
      </motion.p>

      {/* Pricing Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
        {products.map((product, idx) => {
          const isCurrentProduct = currentSubscription?.id === product.id;
          const isPremium = !!currentSubscription;

          let buttonText = "Upgrade";
          let onClick = () =>
            authClient.checkout({ products: [product.id] });

          if (isCurrentProduct) {
            buttonText = "Manage";
            onClick = () => authClient.customer.portal();
          } else if (isPremium) {
            buttonText = "Change Plan";
            onClick = () => authClient.customer.portal();
          }

          return (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.15 }}
              whileHover={{ scale: 1.05 }}
              className="flex"
            >
              <PricingCard
                buttonText={buttonText}
                onClick={onClick}
                variant={
                  product.metadata.variant === "highlighted"
                    ? "highlighted"
                    : "default"
                }
                title={product.name}
                price={
                  product.prices[0].amountType === "fixed"
                    ? product.prices[0].priceAmount / 100
                    : 0
                }
                description={product.description}
                priceSuffix={`/${product.prices[0].recurringInterval}`}
                features={product.benefits.map(
                  (benefit) => benefit.description
                )}
                badge={product.metadata.badge as string | null}
                className="transition-all duration-500 hover:shadow-[0_0_40px_rgba(56,189,248,0.35)]"
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export const UpgradeViewLoading = () => {
  return (
    <LoadingState title="Loading" description="This may take a few seconds" />
  );
};

export const UpgradeViewError = () => {
  return <ErrorState title="Error" description="Please try again later" />;
};
