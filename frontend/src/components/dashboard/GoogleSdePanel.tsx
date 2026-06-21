"use client";

import React from "react";
import { ShieldAlert, BookOpen, ThumbsUp, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

interface GoogleFeedback {
  missing_areas?: string[];
  strengths?: string[];
  tips?: string[];
}

interface GoogleSdePanelProps {
  score: number;
  feedback: GoogleFeedback;
}

export default function GoogleSdePanel({ score, feedback }: GoogleSdePanelProps) {
  const missing = feedback?.missing_areas || [];
  const strengths = feedback?.strengths || [];
  const tips = feedback?.tips || [];

  return (
    <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-6">
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-zinc-900 border border-white/5 flex items-center justify-center">
            <BookOpen className="h-5 w-5 text-accent-cyan" />
          </div>
          <div>
            <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">FAANG Audit</span>
            <h4 className="text-lg font-bold text-white mt-0.5">Google SDE Reviewer</h4>
          </div>
        </div>

        {/* Dynamic score tag */}
        <div className="bg-zinc-950 px-4 py-2 rounded-xl border border-white/5 flex items-center gap-3">
          <span className="text-zinc-500 text-xs font-bold uppercase">Google readiness</span>
          <span className={cn(
            "text-lg font-mono font-bold",
            score >= 80 ? "text-accent-cyan" : score >= 65 ? "text-accent-purple" : "text-accent-pink"
          )}>
            {score}/100
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Missing Areas */}
        <div className="space-y-3 bg-zinc-950/40 border border-white/5 p-4 rounded-xl">
          <span className="text-accent-pink text-[10px] uppercase font-bold tracking-wider block mb-1 flex items-center gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5 fill-accent-pink/10" /> Missing Core Subjects
          </span>
          {missing.length === 0 ? (
            <p className="text-zinc-500 text-xs italic">All core SDE elements checked.</p>
          ) : (
            <ul className="space-y-2">
              {missing.map((area, idx) => (
                <li key={idx} className="text-zinc-300 text-xs flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent-pink shrink-0" />
                  <span>{area}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Strengths */}
        <div className="space-y-3 bg-zinc-950/40 border border-white/5 p-4 rounded-xl">
          <span className="text-accent-cyan text-[10px] uppercase font-bold tracking-wider block mb-1 flex items-center gap-1.5">
            <ThumbsUp className="h-3.5 w-3.5 fill-accent-cyan/10" /> Strengths Identified
          </span>
          {strengths.length === 0 ? (
            <p className="text-zinc-500 text-xs italic">Reviewing candidate files.</p>
          ) : (
            <ul className="space-y-2">
              {strengths.map((str, idx) => (
                <li key={idx} className="text-zinc-300 text-xs flex items-start gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent-cyan shrink-0 mt-1.5" />
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Interview Tips */}
        <div className="space-y-3 bg-zinc-950/40 border border-white/5 p-4 rounded-xl">
          <span className="text-accent-purple text-[10px] uppercase font-bold tracking-wider block mb-1 flex items-center gap-1.5">
            <Lightbulb className="h-3.5 w-3.5 fill-accent-purple/10" /> Hiring Committee Tips
          </span>
          {tips.length === 0 ? (
            <p className="text-zinc-500 text-xs italic">Generating actionable recommendations.</p>
          ) : (
            <ul className="space-y-2">
              {tips.map((tip, idx) => (
                <li key={idx} className="text-zinc-300 text-xs flex items-start gap-2 leading-relaxed">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent-purple shrink-0 mt-1.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
