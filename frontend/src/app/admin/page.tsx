"use client";

import React, { useState, useEffect } from "react";
import { Users, FileSpreadsheet, ShieldAlert, BarChart3, AlertCircle, TrendingUp, HelpCircle } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

interface Stats {
  total_users: number;
  total_resumes: number;
  average_ats_score: number;
  average_google_score: number;
  most_missing_skills: string[];
  common_weaknesses: string[];
  score_distribution: Record<string, number>;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getAdminStats();
      setStats(data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch admin stats. Ensure you have admin access parameters configured.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="py-20 space-y-6 max-w-4xl mx-auto">
        <div className="h-10 bg-zinc-900 rounded-xl loading-bar w-1/4" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="h-28 bg-zinc-900 rounded-2xl loading-bar" />
          <div className="h-28 bg-zinc-900 rounded-2xl loading-bar" />
          <div className="h-28 bg-zinc-900 rounded-2xl loading-bar" />
          <div className="h-28 bg-zinc-900 rounded-2xl loading-bar" />
        </div>
        <div className="h-64 bg-zinc-900 rounded-3xl loading-bar" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="py-20 text-center space-y-4">
        <AlertCircle className="h-10 w-10 text-red-500 mx-auto" />
        <p className="text-red-400 text-sm">{error || "Administrative metrics are currently offline."}</p>
        <button 
          onClick={loadStats}
          className="px-4 py-2 bg-zinc-900 border border-white/5 rounded-xl text-xs hover:border-white/10"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  // Calculate percentage ratios for chart display
  const distribution = stats.score_distribution || {};
  const totalBins = Object.values(distribution).reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="space-y-8 py-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Platform Telemetry</h1>
        <p className="text-zinc-400 text-xs mt-1">Global administrative dashboard displaying aggregate resume scores.</p>
      </div>

      {/* Aggregate metrics grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-5 rounded-2xl border border-white/5 flex items-center justify-between">
          <div>
            <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider block">Total Members</span>
            <span className="text-3xl font-bold text-white mt-1 block">{stats.total_users}</span>
          </div>
          <div className="h-10 w-10 rounded-xl bg-zinc-950 border border-white/5 flex items-center justify-center text-zinc-400">
            <Users className="h-5 w-5" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/5 flex items-center justify-between">
          <div>
            <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider block">Resumes Audited</span>
            <span className="text-3xl font-bold text-white mt-1 block">{stats.total_resumes}</span>
          </div>
          <div className="h-10 w-10 rounded-xl bg-zinc-950 border border-white/5 flex items-center justify-center text-zinc-400">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/5 flex items-center justify-between">
          <div>
            <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider block">Avg ATS Score</span>
            <span className="text-3xl font-bold text-accent-cyan mt-1 block">{stats.average_ats_score}%</span>
          </div>
          <div className="h-10 w-10 rounded-xl bg-zinc-950 border border-white/5 flex items-center justify-center text-accent-cyan shadow-neon-cyan/5">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/5 flex items-center justify-between">
          <div>
            <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider block">Avg Google Score</span>
            <span className="text-3xl font-bold text-accent-purple mt-1 block">{stats.average_google_score}%</span>
          </div>
          <div className="h-10 w-10 rounded-xl bg-zinc-950 border border-white/5 flex items-center justify-center text-accent-purple shadow-neon-purple/5">
            <BarChart3 className="h-5 w-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Score Distribution Chart */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-white/5 space-y-6">
          <div>
            <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider block">Rating Bands</span>
            <h4 className="text-base font-bold text-white mt-0.5">Resume Score Frequency Map</h4>
          </div>

          <div className="space-y-4">
            {Object.entries(distribution).map(([binName, count]) => {
              const pct = totalBins > 0 ? (count / totalBins) * 100 : 0;
              return (
                <div key={binName} className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-zinc-300 font-mono">Score Range: {binName}</span>
                    <span className="text-zinc-500">{count} Resumes ({Math.round(pct)}%)</span>
                  </div>
                  <div className="bg-zinc-950 h-3 rounded-full border border-white/5 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-accent-cyan to-accent-purple h-full rounded-full transition-all duration-1000"
                      style={{ width: `${Math.max(pct, 2)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Global insights block */}
        <div className="lg:col-span-1 glass-card p-6 rounded-2xl border border-white/5 space-y-4">
          <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider block">System Insights</span>
          <div className="space-y-3 pt-2">
            <div className="bg-zinc-950/60 border border-white/5 p-4 rounded-xl flex gap-3 text-xs">
              <HelpCircle className="h-5 w-5 text-accent-cyan shrink-0" />
              <div>
                <span className="font-bold text-white">General Benchmarks</span>
                <p className="text-zinc-400 mt-1 leading-relaxed">
                  Average scores are tracking at {stats.average_ats_score}%. Candidates scoring above 80% have shown a 3x higher callback rate.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Aggregate Lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Missing Skills */}
        <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
          <span className="text-accent-purple text-[10px] uppercase font-bold tracking-wider block">Top Missing Candidate Skills</span>
          <ul className="space-y-2">
            {stats.most_missing_skills.map((skill, idx) => (
              <li key={idx} className="flex items-center justify-between p-3 bg-zinc-950/40 border border-white/5 rounded-xl text-xs">
                <span className="text-zinc-300 font-semibold">{skill}</span>
                <span className="text-[10px] text-zinc-500 font-mono uppercase bg-zinc-900 border border-white/5 px-2 py-0.5 rounded">HIGH PRIORITY</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Common Weaknesses */}
        <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
          <span className="text-accent-pink text-[10px] uppercase font-bold tracking-wider block">Top Resume Flaws Detected</span>
          <ul className="space-y-2">
            {stats.common_weaknesses.map((weak, idx) => (
              <li key={idx} className="flex items-start gap-3 p-3 bg-zinc-950/40 border border-white/5 rounded-xl text-xs text-zinc-400">
                <ShieldAlert className="h-4.5 w-4.5 text-accent-pink shrink-0 mt-0.5" />
                <span>{weak}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
