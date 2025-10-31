"use client";

import { authClient } from "@/lib/auth-client";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { GeneratedAvatar } from "@/components/generated-avatar";
import { useRouter } from "next/navigation";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  ChevronDownIcon,
  CreditCardIcon,
  LogOutIcon,
  CrownIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const DashboardUserButton = () => {
  const router = useRouter();
  const isMobile = useIsMobile();
  const { data, isPending } = authClient.useSession();

  const onLogout = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => router.push("/sign-in"),
      },
    });
  };

  if (isPending || !data?.user) return null;

  const plan = (data?.user as any)?.plan ?? "Free Plan";

  // Avatar with neon glow
  const userAvatar = data.user.image ? (
    <motion.div
      animate={{ rotate: [0, 360] }}
      transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
      className="p-[2px] rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500"
    >
      <Avatar className="ring-2 ring-white/20 shadow-[0_0_25px_rgba(34,211,238,0.6)]">
        <AvatarImage src={data.user.image} />
      </Avatar>
    </motion.div>
  ) : (
    <GeneratedAvatar
      seed={data.user.name}
      variant="initials"
      className="size-9 ring-2 ring-cyan-400/50 shadow-[0_0_20px_rgba(34,211,238,0.8)]"
    />
  );

  // === Mobile Drawer ===
  if (isMobile) {
    return (
      <Drawer>
        <DrawerTrigger asChild>
          <motion.button
            whileHover={{ scale: 1.05 }}
            className="rounded-2xl border border-white/10 bg-gradient-to-r from-slate-900/70 via-slate-950/80 to-black/90 hover:from-slate-800/80 hover:to-slate-900/80 p-3 w-full flex items-center justify-between gap-3 backdrop-blur-2xl shadow-[0_0_25px_rgba(56,189,248,0.35)] transition-all duration-500"
          >
            {userAvatar}
            <div className="flex flex-col flex-1 text-left overflow-hidden">
              <p className="text-sm font-semibold truncate text-white">
                {data.user.name}
              </p>
              <p className="text-xs text-gray-400 truncate">
                {data.user.email}
              </p>
            </div>
            <ChevronDownIcon className="size-4 text-cyan-300" />
          </motion.button>
        </DrawerTrigger>

        <DrawerContent className="border-t border-white/10 bg-gradient-to-b from-slate-900/95 via-slate-950/95 to-black/95 backdrop-blur-2xl text-white shadow-[0_0_50px_rgba(56,189,248,0.35)]">
          <DrawerHeader>
            <DrawerTitle className="flex items-center gap-2 text-lg font-bold">
              {data.user.name}
              <span className="px-2 py-1 text-xs rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 text-white animate-pulse shadow-lg flex items-center gap-1">
                <CrownIcon className="size-3" />
                {plan}
              </span>
            </DrawerTitle>
            <DrawerDescription className="text-gray-400">
              {data.user.email}
            </DrawerDescription>
          </DrawerHeader>

          <DrawerFooter className="flex flex-col gap-4">
            <Button
              variant="outline"
              className="w-full flex items-center justify-between bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl shadow-md"
              onClick={() => authClient.customer.portal()}
            >
              Billing <CreditCardIcon className="size-4 text-cyan-400" />
            </Button>
            <Button
              variant="outline"
              className="w-full flex items-center justify-between bg-white/5 hover:bg-red-500/20 border border-white/10 rounded-xl shadow-md"
              onClick={onLogout}
            >
              Logout <LogOutIcon className="size-4 text-red-400" />
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  }

  // === Desktop Dropdown ===
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <motion.button
          whileHover={{ scale: 1.05, rotate: 0.5 }}
          whileTap={{ scale: 0.95 }}
          className="rounded-2xl border border-white/10 bg-gradient-to-r from-slate-900/70 via-slate-950/80 to-black/90 hover:from-slate-800/80 hover:to-slate-900/80 p-3 flex items-center gap-3 backdrop-blur-2xl shadow-[0_0_35px_rgba(56,189,248,0.4)] transition-all duration-500"
        >
          {userAvatar}
          <div className="flex flex-col text-left overflow-hidden min-w-0">
            <p className="text-sm font-semibold truncate text-white">
              {data.user.name}
            </p>
            <p className="text-xs text-gray-400 truncate">{data.user.email}</p>
          </div>
          <ChevronDownIcon className="size-4 text-cyan-300" />
        </motion.button>
      </DropdownMenuTrigger>

      <AnimatePresence>
        <DropdownMenuContent
          align="end"
          side="right"
          className="w-80 border border-white/10 bg-gradient-to-b from-slate-900/95 via-slate-950/95 to-black/95 backdrop-blur-2xl text-white rounded-2xl shadow-[0_0_50px_rgba(56,189,248,0.4)] overflow-hidden"
        >
          <DropdownMenuLabel>
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-1"
            >
              <span className="font-bold truncate text-lg">
                {data.user.name}
              </span>
              <span className="text-sm text-gray-400 truncate">
                {data.user.email}
              </span>
              <span className="flex items-center gap-1 text-xs text-white bg-gradient-to-r from-cyan-400 to-blue-500 px-2 py-1 rounded-full shadow-md animate-pulse w-fit">
                <CrownIcon className="size-3" /> {plan}
              </span>
            </motion.div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator className="bg-white/10" />

          <motion.div
            initial="hidden"
            animate="show"
            variants={{
              hidden: {},
              show: {
                transition: { staggerChildren: 0.1 },
              },
            }}
          >
            <motion.div
              variants={{
                hidden: { opacity: 0, x: 20 },
                show: { opacity: 1, x: 0 },
              }}
            >
              <DropdownMenuItem
                onClick={() => authClient.customer.portal()}
                className="cursor-pointer flex items-center justify-between hover:bg-cyan-500/10 rounded-md px-3 py-2"
              >
                Billing
                <CreditCardIcon className="size-4 text-cyan-400" />
              </DropdownMenuItem>
            </motion.div>

            <motion.div
              variants={{
                hidden: { opacity: 0, x: 20 },
                show: { opacity: 1, x: 0 },
              }}
            >
              <DropdownMenuItem
                onClick={onLogout}
                className="cursor-pointer flex items-center justify-between hover:bg-red-500/10 rounded-md px-3 py-2"
              >
                Logout
                <LogOutIcon className="size-4 text-red-400" />
              </DropdownMenuItem>
            </motion.div>
          </motion.div>
        </DropdownMenuContent>
      </AnimatePresence>
    </DropdownMenu>
  );
};
