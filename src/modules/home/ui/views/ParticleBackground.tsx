"use client";

import { useCallback } from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim"; // slim = smaller bundle, enough for particles

import type { Engine } from "@tsparticles/engine";

export const ParticleBackground = () => {
  // Initialize once
  useCallback(async (engine: Engine) => {
    await loadSlim(engine); // load only slim version for perf
  }, []);

  return (
    <Particles
    id="tsparticles"
    className="absolute inset-0 -z-20"
    options={{
        background: {
        color: "transparent",
        },
        fpsLimit: 60,
        interactivity: {
        events: {
            onHover: {
            enable: true,
            mode: "repulse",
            },
            resize: {
            enable: true, // ✅ correct way
            },
        },
        modes: {
            repulse: {
            distance: 100,
            duration: 0.4,
            },
        },
        },
        particles: {
        color: {
            value: ["#06b6d4", "#3b82f6", "#a855f7"], // cyan, blue, purple
        },
        links: {
            color: "#38bdf8",
            distance: 120,
            enable: true,
            opacity: 0.2,
            width: 1,
        },
        move: {
            enable: true,
            random: true,
            speed: 1,
            straight: false,
        },
        number: {
            density: {
            enable: true,
            width: 800,
            height: 800,
            },
            value: 60,
        },
        opacity: {
            value: 0.3,
        },
        shape: {
            type: "circle",
        },
        size: {
            value: { min: 1, max: 4 },
        },
        },
        detectRetina: true,
    }}
    />
  );
};
