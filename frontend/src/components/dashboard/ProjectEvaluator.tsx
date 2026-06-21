"use client";

import React, { useState } from "react";
import { FolderGit2, AlertTriangle, CheckCircle, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProjectFeedbackItem {
  name: string;
  score: number;
  strengths: string[];
  weaknesses: string[];
}

interface ProjectEvaluatorProps {
  projects: ProjectFeedbackItem[];
}

export default function ProjectEvaluator({ projects }: ProjectEvaluatorProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0); // First expanded by default

  const toggleExpand = (idx: number) => {
    setExpandedIndex(expandedIndex === idx ? null : idx);
  };

  const list = projects || [];

  return (
    <div className="glass-card p-6 rounded-2xl border border-white/5">
      <div className="flex items-center gap-2 mb-4">
        <FolderGit2 className="h-5 w-5 text-accent-cyan" />
        <div>
          <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">Portfolio Review</span>
          <h4 className="text-lg font-bold text-white mt-0.5">Project Evaluation Engine</h4>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="flex items-center justify-center p-8 bg-zinc-950/30 rounded-xl border border-dashed border-white/10">
          <p className="text-zinc-500 text-xs">No project segments parsed for evaluation.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {list.map((proj, idx) => {
            const isExpanded = expandedIndex === idx;
            return (
              <div 
                key={idx}
                className={cn(
                  "border rounded-xl transition-all duration-300 overflow-hidden",
                  isExpanded 
                    ? "bg-zinc-950/50 border-accent-purple/30 shadow-neon-purple/5" 
                    : "bg-zinc-900/30 border-white/5 hover:border-white/10"
                )}
              >
                {/* Header Toggle */}
                <div 
                  onClick={() => toggleExpand(idx)}
                  className="flex items-center justify-between p-4 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-zinc-900 border border-white/5 flex items-center justify-center">
                      <FolderGit2 className="h-4 w-4 text-accent-purple" />
                    </div>
                    <div>
                      <h5 className="font-bold text-white text-sm">{proj.name}</h5>
                      <span className="text-[10px] text-zinc-500 font-mono">CODE AUDIT REVIEW</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Score Tag */}
                    <div className="flex items-center bg-zinc-950 px-3 py-1.5 rounded-lg border border-white/5">
                      <span className="text-zinc-500 text-[10px] uppercase font-bold mr-2">Score</span>
                      <span className={cn(
                        "font-mono font-bold text-xs",
                        proj.score >= 80 ? "text-accent-cyan" : proj.score >= 60 ? "text-accent-purple" : "text-accent-pink"
                      )}>
                        {proj.score}/100
                      </span>
                    </div>
                    
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-zinc-500" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-zinc-500" />
                    )}
                  </div>
                </div>

                {/* Details Section */}
                {isExpanded && (
                  <div className="p-4 border-t border-white/5 grid grid-cols-1 md:grid-cols-2 gap-4 bg-zinc-950/30">
                    {/* Strengths */}
                    <div className="space-y-2">
                      <span className="text-accent-cyan text-[10px] uppercase font-bold tracking-wider block mb-1 flex items-center gap-1.5">
                        <CheckCircle className="h-3.5 w-3.5 fill-accent-cyan/10" /> Key Strengths
                      </span>
                      <ul className="space-y-1.5">
                        {proj.strengths.map((str, sIdx) => (
                          <li key={sIdx} className="text-zinc-300 text-xs flex items-start gap-2 leading-relaxed">
                            <span className="text-accent-cyan font-bold mt-0.5">•</span>
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Weaknesses */}
                    <div className="space-y-2">
                      <span className="text-accent-pink text-[10px] uppercase font-bold tracking-wider block mb-1 flex items-center gap-1.5">
                        <AlertTriangle className="h-3.5 w-3.5 fill-accent-pink/10" /> Identified Gaps
                      </span>
                      <ul className="space-y-1.5">
                        {proj.weaknesses.map((wk, wIdx) => (
                          <li key={wIdx} className="text-zinc-400 text-xs flex items-start gap-2 leading-relaxed">
                            <span className="text-accent-pink font-bold mt-0.5">•</span>
                            <span>{wk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
