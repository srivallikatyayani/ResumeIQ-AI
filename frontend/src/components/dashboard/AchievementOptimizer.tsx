"use client";

import React, { useState } from "react";
import { ArrowRight, Copy, Check, Sparkles, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface AchievementItem {
  before: string;
  after: string;
  reason: string;
}

interface AchievementOptimizerProps {
  achievements: AchievementItem[];
}

export default function AchievementOptimizer({ achievements }: AchievementOptimizerProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const list = achievements || [];

  return (
    <div className="glass-card p-6 rounded-2xl border border-white/5">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="h-5 w-5 text-accent-cyan" />
        <h4 className="text-lg font-bold text-white">Achievement Impact Analyzer</h4>
      </div>
      <p className="text-zinc-400 text-xs leading-relaxed mb-6">
        Top product employers use the Google XYZ formula: **Accomplished [X], as measured by [Y], by doing [Z]**.
        Here is how we convert your descriptive points into high-impact metrics.
      </p>

      {list.length === 0 ? (
        <div className="flex items-center justify-center p-8 bg-zinc-950/30 rounded-xl border border-dashed border-white/10">
          <p className="text-zinc-500 text-xs">No experience items parsed for optimization.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {list.map((item, idx) => (
            <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-zinc-950/20 border border-white/5 p-4 rounded-xl">
              {/* Before Card */}
              <div className="md:col-span-5 bg-zinc-950/80 border border-red-500/10 rounded-xl p-4 min-h-[100px] flex flex-col justify-between">
                <div>
                  <span className="text-red-400/80 text-[10px] uppercase font-bold tracking-wider block mb-2">Original Bullet</span>
                  <p className="text-zinc-400 text-xs italic">"{item.before}"</p>
                </div>
              </div>

              {/* Transition arrow */}
              <div className="md:col-span-2 flex justify-center">
                <div className="bg-zinc-900 h-10 w-10 rounded-full border border-white/5 flex items-center justify-center shadow-inner">
                  <ArrowRight className="h-5 w-5 text-accent-cyan" />
                </div>
              </div>

              {/* After Card */}
              <div className="md:col-span-5 bg-zinc-950/80 border border-accent-cyan/20 rounded-xl p-4 min-h-[100px] flex flex-col justify-between relative group/card">
                <div>
                  <span className="text-accent-cyan text-[10px] uppercase font-bold tracking-wider block mb-2 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 fill-accent-cyan/15 animate-pulse" /> Optimized Quantified Bullet
                  </span>
                  <p className="text-white text-xs font-medium leading-relaxed">"{item.after}"</p>
                </div>
                
                {/* Actions */}
                <div className="flex items-center justify-between border-t border-white/5 mt-3 pt-3">
                  <div className="flex items-start gap-1.5 text-[10px] text-zinc-400 max-w-[80%]">
                    <AlertCircle className="h-3.5 w-3.5 text-accent-purple shrink-0 mt-0.5" />
                    <span>{item.reason}</span>
                  </div>
                  
                  <button
                    onClick={() => copyToClipboard(item.after, idx)}
                    className={cn(
                      "p-1.5 rounded-lg border text-xs flex items-center gap-1.5 transition-all duration-300 hover:text-white",
                      copiedIndex === idx
                        ? "bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan"
                        : "bg-zinc-900 border-white/10 text-zinc-400 hover:bg-zinc-800"
                    )}
                  >
                    {copiedIndex === idx ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
