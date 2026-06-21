"use client";

import React from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";

interface SkillRadarProps {
  skills: {
    backend: number;
    frontend: number;
    ai_ml: number;
    cloud: number;
    database: number;
    dsa: number;
  };
}

export default function SkillRadar({ skills }: SkillRadarProps) {
  // Convert standard key assessments to recharts format
  const data = [
    { subject: "Data Structures & Algos", value: skills?.dsa || 50, fullMark: 100 },
    { subject: "Backend Architectures", value: skills?.backend || 50, fullMark: 100 },
    { subject: "Frontend Interfaces", value: skills?.frontend || 50, fullMark: 100 },
    { subject: "AI / Machine Learning", value: skills?.ai_ml || 50, fullMark: 100 },
    { subject: "Cloud & Devops", value: skills?.cloud || 50, fullMark: 100 },
    { subject: "Database & Storage", value: skills?.database || 50, fullMark: 100 },
  ];

  return (
    <div className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col items-center">
      <div className="w-full flex items-center justify-between mb-4">
        <div>
          <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">Skill Mapping</span>
          <h4 className="text-lg font-bold text-white mt-0.5">Radar Competence Assessment</h4>
        </div>
      </div>

      <div className="w-full h-80 flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
            {/* Custom grids */}
            <PolarGrid stroke="#27272a" strokeWidth={1} />
            
            {/* Styled axes labels */}
            <PolarAngleAxis 
              dataKey="subject" 
              tick={{ fill: "#a1a1aa", fontSize: 11, fontWeight: 500 }} 
            />
            
            <PolarRadiusAxis 
              angle={30} 
              domain={[0, 100]} 
              tick={{ fill: "#3f3f46" }} 
              axisLine={false} 
              tickLine={false}
            />
            
            {/* Radial filling areas */}
            <Radar
              name="Score"
              dataKey="value"
              stroke="#8b5cf6"
              fill="#8b5cf6"
              fillOpacity={0.25}
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-3 gap-2 w-full mt-4 text-center">
        {data.map((item) => (
          <div key={item.subject} className="bg-zinc-950/40 border border-white/5 rounded-xl p-2">
            <span className="text-zinc-500 text-[10px] uppercase font-bold block truncate">{item.subject.split(" ")[0]}</span>
            <span className="text-accent-purple font-mono font-bold text-sm">{item.value}/100</span>
          </div>
        ))}
      </div>
    </div>
  );
}
