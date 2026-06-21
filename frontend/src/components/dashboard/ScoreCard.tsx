"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface ScoreCardProps {
  title: string;
  score: number;
  maxScore?: number;
  color?: "cyan" | "purple" | "pink";
  description?: string;
  className?: string;
}

export default function ScoreCard({
  title,
  score,
  maxScore = 100,
  color = "purple",
  description,
  className
}: ScoreCardProps) {
  const percentage = Math.round((score / maxScore) * 100);
  
  // Circle math variables
  const radius = 52;
  const stroke = 6;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const colorMap = {
    cyan: {
      stroke: "stroke-accent-cyan",
      shadow: "shadow-neon-cyan/20",
      border: "border-accent-cyan/10",
      text: "text-accent-cyan",
      bgGlow: "bg-accent-cyan/5",
    },
    purple: {
      stroke: "stroke-accent-purple",
      shadow: "shadow-neon-purple/20",
      border: "border-accent-purple/10",
      text: "text-accent-purple",
      bgGlow: "bg-accent-purple/5",
    },
    pink: {
      stroke: "stroke-accent-pink",
      shadow: "shadow-neon-pink/20",
      border: "border-accent-pink/10",
      text: "text-accent-pink",
      bgGlow: "bg-accent-pink/5",
    }
  };

  const theme = colorMap[color];

  return (
    <div className={cn("glass-card glass-card-hover p-6 rounded-2xl flex items-center justify-between gap-4 border", theme.border, className)}>
      <div className="flex-1">
        <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">{title}</span>
        <h3 className="text-2xl font-bold mt-1 text-white tracking-tight">
          {score}<span className="text-zinc-500 text-sm font-normal">/{maxScore}</span>
        </h3>
        {description && <p className="text-zinc-400 text-xs mt-2 leading-relaxed">{description}</p>}
      </div>
      
      {/* Circular SVG Gauge */}
      <div className="relative flex items-center justify-center h-28 w-28 shrink-0">
        <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
          {/* Base track circle */}
          <circle
            className="stroke-zinc-800"
            fill="transparent"
            strokeWidth={stroke}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          {/* Active progress ring */}
          <circle
            className={cn("transition-all duration-1000 ease-out", theme.stroke)}
            fill="transparent"
            strokeWidth={stroke}
            strokeDasharray={circumference + " " + circumference}
            style={{ strokeDashoffset }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
        </svg>
        {/* Inside score text */}
        <div className={cn("absolute text-xl font-bold font-mono text-center flex flex-col items-center justify-center rounded-full h-20 w-20 bg-zinc-950/70 border border-white/5 shadow-inner", theme.shadow)}>
          <span className="text-white">{percentage}%</span>
        </div>
      </div>
    </div>
  );
}
