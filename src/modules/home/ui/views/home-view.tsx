"use client";

import { motion, easeOut } from "framer-motion";
import Tilt from "react-parallax-tilt";
import { Button } from "@/components/ui/button";
import {
  VideoIcon,
  BotIcon,
  FileTextIcon,
  SearchIcon,
  LockIcon,
  Sparkles,
  StarIcon,
} from "lucide-react";
import Link from "next/link";
import { ParticleBackground } from "./ParticleBackground";

// Animation helper
const fadeIn = (delay = 0) => ({
  initial: { opacity: 0, y: 40 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: easeOut }, // ✅ now valid
});


export const HomeView = () => {
  return (
    <div className="flex flex-col bg-background relative overflow-hidden">
      <ParticleBackground />

      {/* Glowing background orbs */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-[-200px] left-[-100px] w-[600px] h-[600px] bg-gradient-to-r from-cyan-500/30 to-blue-500/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-[-200px] right-[-100px] w-[600px] h-[600px] bg-gradient-to-r from-pink-500/20 to-purple-500/20 rounded-full blur-3xl animate-pulse" />
      </div>

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center min-h-screen text-center px-6 py-24 relative">
        <motion.h1
          {...fadeIn(0.1)}
          className="text-5xl md:text-7xl font-extrabold leading-tight bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent"
        >
          Meet AI Agents <br /> for the Future of Meetings
        </motion.h1>
        <motion.p
          {...fadeIn(0.2)}
          className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto"
        >
          Schedule calls instantly. Let AI join, summarize, and give you answers
          like never before.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          {...fadeIn(0.3)}
          className="flex gap-4 mt-10 flex-wrap justify-center"
        >
          <Button
            size="lg"
            className="shadow-[0_0_20px_rgba(34,211,238,0.5)] hover:shadow-[0_0_40px_rgba(34,211,238,0.8)]"
            asChild
          >
            <Link href="/meetings">🚀 Start a Free Meeting</Link>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="border-cyan-400/40 hover:border-cyan-300/70"
            asChild
          >
            <Link href="/agents">
              <Sparkles className="mr-2 size-4 text-cyan-400" />
              Create Agent
            </Link>
          </Button>
        </motion.div>

        {/* Floating Cards */}
        <motion.div
          initial={{ opacity: 0, y: 80 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="mt-20 grid sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-6xl"
        >
          {[
            {
              title: "AI Joins Calls",
              desc: "Your personal AI joins meetings in real time.",
              icon: BotIcon,
              color: "from-cyan-400 to-blue-500",
            },
            {
              title: "Instant Summary",
              desc: "Get smart notes & transcripts instantly after calls.",
              icon: FileTextIcon,
              color: "from-purple-400 to-pink-500",
            },
            {
              title: "Ask Anything",
              desc: "Replay meetings & ask AI about past discussions.",
              icon: SearchIcon,
              color: "from-amber-400 to-orange-500",
            },
          ].map((item, i) => (
            <Tilt
              glareEnable
              glareMaxOpacity={0.3}
              scale={1.05}
              key={i}
              className="rounded-xl"
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="p-6 rounded-xl border border-white/10 bg-card/40 backdrop-blur-xl shadow-lg hover:shadow-[0_0_30px_rgba(34,211,238,0.4)] transition-all"
              >
                <div
                  className={`p-3 rounded-full bg-gradient-to-r ${item.color} w-fit mb-4`}
                >
                  <item.icon className="size-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="text-sm text-muted-foreground mt-2">
                  {item.desc}
                </p>
              </motion.div>
            </Tilt>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-28 px-6">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">
          Why Choose{" "}
          <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            MeetBook.AI
          </span>
          ?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-6xl mx-auto">
          {[
            {
              icon: VideoIcon,
              title: "Real-Time AI",
              desc: "AI listens, responds, and interacts during calls.",
            },
            {
              icon: FileTextIcon,
              title: "Auto Summaries",
              desc: "Every meeting comes with instant, searchable notes.",
            },
            {
              icon: SearchIcon,
              title: "Smart Search",
              desc: "Search through transcripts like Google for meetings.",
            },
            {
              icon: BotIcon,
              title: "Q&A AI",
              desc: "Ask the AI any question about past calls.",
            },
            {
              icon: LockIcon,
              title: "Privacy First",
              desc: "Enterprise-level security & encryption.",
            },
            {
              icon: StarIcon,
              title: "Scalable",
              desc: "From 1:1 calls to enterprise-level collaboration.",
            },
          ].map((f, i) => (
            <Tilt glareEnable scale={1.05} key={i} className="rounded-xl">
              <motion.div
                {...fadeIn(0.1 * i)}
                className="p-6 rounded-xl bg-card/40 border border-white/10 shadow-md hover:shadow-[0_0_25px_rgba(34,211,238,0.3)] transition-all backdrop-blur-xl"
              >
                <f.icon className="size-10 mb-4 text-cyan-400" />
                <h3 className="text-xl font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground mt-2">{f.desc}</p>
              </motion.div>
            </Tilt>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-28 px-6 text-center">
        <h2 className="text-3xl font-bold mb-16">How It Works</h2>
        <div className="grid md:grid-cols-4 gap-8 max-w-6xl mx-auto">
          {[
            "Schedule a Call",
            "Meet Your AI Agent",
            "Get Instant Summary",
            "Replay & Ask Questions",
          ].map((step, i) => (
            <Tilt glareEnable scale={1.05} key={i}>
              <motion.div
                {...fadeIn(0.1 * i)}
                className="p-6 rounded-xl bg-card/40 border border-white/10 shadow-lg backdrop-blur-lg hover:scale-105 transition-all"
              >
                <p className="text-5xl font-bold text-cyan-400 mb-4">{i + 1}</p>
                <h3 className="text-lg font-medium">{step}</h3>
              </motion.div>
            </Tilt>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-28 px-6 bg-background/50 backdrop-blur-xl">
        <h2 className="text-3xl font-bold text-center mb-16">Loved by Users</h2>
        <div className="grid md:grid-cols-3 gap-10 max-w-6xl mx-auto">
          {[
            {
              name: "Alice – Startup Founder",
              text: "MeetBook.AI saves me hours every week. Summaries are spot on.",
            },
            {
              name: "Raj – Product Manager",
              text: "The AI Q&A about past meetings is a game changer for my team.",
            },
            {
              name: "Sophia – Designer",
              text: "Finally, I can focus on designing instead of taking notes. Love it.",
            },
          ].map((t, i) => (
            <Tilt glareEnable scale={1.05} key={i}>
              <motion.div
                {...fadeIn(0.1 * i)}
                className="p-6 rounded-xl border border-white/10 bg-card/40 shadow-md backdrop-blur-lg"
              >
                <p className="italic text-muted-foreground">“{t.text}”</p>
                <h4 className="mt-4 font-semibold">{t.name}</h4>
              </motion.div>
            </Tilt>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-background/80 text-center border-t border-white/10">
        <p className="text-sm text-muted-foreground">
          © 2025 MeetBook.AI — Built with ❤️ for the future of meetings
        </p>
        <div className="flex justify-center gap-6 mt-4 text-sm">
          <Link href="/about">About</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </div>
      </footer>
    </div>
  );
};
