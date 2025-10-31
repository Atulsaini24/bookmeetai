"use client";

import { CircleCheckIcon } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const pricingCardVariants = cva(
  "relative rounded-2xl p-6 w-full flex flex-col justify-between backdrop-blur-xl border transition-all duration-500",
  {
    variants: {
      variant: {
        default:
          "bg-slate-900/60 border-white/10 hover:shadow-[0_0_25px_rgba(255,255,255,0.2)]",
        highlighted:
          "bg-gradient-to-br from-cyan-600/30 via-blue-700/30 to-purple-800/30 border-cyan-400/30 shadow-[0_0_35px_rgba(56,189,248,0.35)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

interface Props extends VariantProps<typeof pricingCardVariants> {
  badge?: string | null;
  price: number;
  features: string[];
  title: string;
  description?: string | null;
  priceSuffix: string;
  className?: string;
  buttonText: string;
  onClick: () => void;
}

export const PricingCard = ({
  variant,
  badge,
  price,
  features,
  title,
  description,
  priceSuffix,
  className,
  buttonText,
  onClick,
}: Props) => {
  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -5 }}
      transition={{ type: "spring", stiffness: 200, damping: 15 }}
      className={cn(pricingCardVariants({ variant }), className)}
    >
      {/* Highlight shimmer effect */}
      {variant === "highlighted" && (
        <div className="absolute inset-0 rounded-2xl overflow-hidden">
          <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-cyan-500/10 via-blue-500/5 to-purple-500/10" />
        </div>
      )}

      {/* Card Content */}
      <div className="relative z-10 flex flex-col gap-y-6 flex-1">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-y-2">
            <div className="flex items-center gap-x-2">
              <h6 className="font-bold text-2xl text-white">{title}</h6>
              {badge && (
                <Badge
                  className={cn(
                    "text-xs px-2 py-1 rounded-md",
                    variant === "highlighted"
                      ? "bg-cyan-400/20 text-cyan-300"
                      : "bg-white/10 text-gray-300"
                  )}
                >
                  {badge}
                </Badge>
              )}
            </div>
            <p className="text-sm text-gray-400">{description}</p>
          </div>
          <div className="flex items-end gap-x-1 shrink-0">
            <h4 className="text-4xl font-extrabold text-white">
              {Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
                minimumFractionDigits: 0,
              }).format(price)}
            </h4>
            <span className="text-gray-400 text-sm">{priceSuffix}</span>
          </div>
        </div>

        {/* Action Button */}
        <Button
          size="lg"
          onClick={onClick}
          className={cn(
            "w-full font-medium rounded-xl shadow-lg transition-all",
            variant === "highlighted"
              ? "bg-gradient-to-r from-cyan-400 to-blue-500 text-white hover:shadow-[0_0_30px_rgba(56,189,248,0.5)]"
              : "bg-white/10 text-white hover:bg-white/20"
          )}
        >
          {buttonText}
        </Button>

        {/* Features */}
        <div className="flex flex-col gap-y-3 mt-6">
          <p className="font-medium uppercase tracking-wide text-gray-300 text-sm">
            Features
          </p>
          <ul className="flex flex-col gap-y-2">
            {features.map((feature, index) => (
              <motion.li
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center gap-x-2 text-gray-300 text-sm"
              >
                <CircleCheckIcon
                  className={cn(
                    "w-4 h-4 flex-shrink-0",
                    variant === "highlighted"
                      ? "text-cyan-400 drop-shadow-[0_0_6px_rgba(34,211,238,0.8)]"
                      : "text-green-400"
                  )}
                />
                {feature}
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
};
