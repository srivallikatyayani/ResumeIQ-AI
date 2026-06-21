"use client";

import React, { useState } from "react";
import { CheckCircle2, Circle, Milestone, Calendar, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface RoadmapTimelineProps {
  roadmap: {
    day_30?: string[];
    day_60?: string[];
    day_90?: string[];
  };
}

export default function RoadmapTimeline({ roadmap }: RoadmapTimelineProps) {
  const [activeTab, setActiveTab] = useState<"30" | "60" | "90">("30");
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const milestones = {
    "30": {
      label: "Foundation & LeetCode Sprint",
      duration: "Days 1 - 30",
      description: "Establish core algorithm fundamentals, practice patterns, and optimize core resume formatting flaws.",
      items: roadmap?.day_30 || ["Review primary DSA categories.", "Setup Git workflows.", "Perform initial testing audits."]
    },
    "60": {
      label: "Scale, Cloud & Architecture",
      duration: "Days 31 - 60",
      description: "Incorporate system design parameters (caching, load balancing), dockerize projects, and list deploy URLs.",
      items: roadmap?.day_60 || ["Integrate Redis caches.", "Deploy live portfolio builds.", "Conduct system architecture mock reviews."]
    },
    "90": {
      label: "Interviews & Market Deployment",
      duration: "Days 61 - 90",
      description: "Apply to selected SDE listings, perform deep mock loops, and finalize profile contributions.",
      items: roadmap?.day_90 || ["Apply to open positions.", "Engage AI Career chatbot.", "Launch open-source patches."]
    }
  };

  const currentMilestone = milestones[activeTab];

  const toggleCheck = (item: string) => {
    setCheckedItems(prev => ({
      ...prev,
      [item]: !prev[item]
    }));
  };

  return (
    <div className="glass-card p-6 rounded-2xl border border-white/5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-white/5 pb-4">
        <div>
          <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">Milestone Planner</span>
          <h4 className="text-lg font-bold text-white mt-0.5">SDE Career Optimization Roadmap</h4>
        </div>
        
        {/* Toggle buttons */}
        <div className="flex bg-zinc-950 p-1 rounded-xl border border-white/5">
          {(["30", "60", "90"] as const).map((key) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={cn(
                "px-4 py-2 rounded-lg text-xs font-bold transition-all duration-300",
                activeTab === key
                  ? "bg-gradient-to-r from-accent-cyan to-accent-purple text-white shadow-neon-cyan/15"
                  : "text-zinc-400 hover:text-white"
              )}
            >
              Day {key}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Progress Sidebar */}
        <div className="lg:col-span-1 bg-zinc-950/40 border border-white/5 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-accent-cyan font-bold text-sm mb-3">
              <Calendar className="h-4 w-4" />
              <span>{currentMilestone.duration}</span>
            </div>
            <h5 className="font-bold text-white text-base leading-tight mb-2">{currentMilestone.label}</h5>
            <p className="text-zinc-400 text-xs leading-relaxed">{currentMilestone.description}</p>
          </div>

          <div className="mt-6 border-t border-white/5 pt-4">
            <span className="text-zinc-500 text-[10px] uppercase font-bold block mb-1">Target Progress</span>
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-zinc-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-accent-cyan h-full transition-all duration-500" 
                  style={{
                    width: `${
                      (currentMilestone.items.filter(item => checkedItems[item]).length / currentMilestone.items.length) * 100
                    }%`
                  }}
                />
              </div>
              <span className="text-white font-mono text-xs font-bold">
                {currentMilestone.items.filter(item => checkedItems[item]).length}/{currentMilestone.items.length}
              </span>
            </div>
          </div>
        </div>

        {/* Actionable Timeline Tasks */}
        <div className="lg:col-span-2 space-y-3">
          {currentMilestone.items.map((item, index) => {
            const isChecked = !!checkedItems[item];
            return (
              <div 
                key={item}
                onClick={() => toggleCheck(item)}
                className={cn(
                  "flex items-start gap-4 p-4 rounded-xl border transition-all duration-300 cursor-pointer select-none",
                  isChecked 
                    ? "bg-accent-cyan/5 border-accent-cyan/20 text-zinc-300"
                    : "bg-zinc-900/50 border-white/5 hover:border-white/10 text-white"
                )}
              >
                <button className="shrink-0 mt-0.5 transition-transform duration-300 active:scale-95">
                  {isChecked ? (
                    <CheckCircle2 className="h-5 w-5 text-accent-cyan fill-accent-cyan/15" />
                  ) : (
                    <Circle className="h-5 w-5 text-zinc-500 hover:text-zinc-400" />
                  )}
                </button>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-500 font-mono text-xs">TASK 0{index + 1}</span>
                    <ChevronRight className="h-3 w-3 text-zinc-600" />
                  </div>
                  <p className={cn("text-xs mt-1 font-medium leading-relaxed", isChecked && "line-through text-zinc-500")}>
                    {item}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
