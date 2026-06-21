"use client";

import React, { useState, useEffect } from "react";
import { Terminal, Github, Trophy, Code2, ShieldAlert, Cpu, CheckCircle, AlertCircle, ExternalLink } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ProfileAnalysis {
  id: string;
  platform: string;
  username: string;
  analysis_data: Record<string, any>;
  created_at: string;
}

export default function IntegrationsPage() {
  const [analyses, setAnalyses] = useState<ProfileAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Forms
  const [platform, setPlatform] = useState<"github" | "leetcode">("github");
  const [username, setUsername] = useState("");

  const loadAnalyses = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getAnalyses();
      setAnalyses(data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to load integrations. Ensure the backend server is active.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalyses();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      const response = await api.analyzeProfile(platform, username.trim());
      setAnalyses(prev => {
        // If already exists, update it, else prepend
        const filtered = prev.filter(a => !(a.platform === platform && a.username.toLowerCase() === username.trim().toLowerCase()));
        return [response, ...filtered];
      });
      setUsername("");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to analyze social profile.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 py-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Social Integrations</h1>
        <p className="text-zinc-400 text-xs mt-1">Verify open-source activity and competitive programming stats.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Form Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
            <div>
              <h4 className="font-bold text-white text-sm">Add Integration</h4>
              <span className="text-[10px] text-zinc-500 font-mono">LINK CODING PROFILES</span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Selector */}
              <div className="space-y-2">
                <label className="text-zinc-400 text-xs font-semibold">Select Platform</label>
                <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-1 rounded-xl border border-white/5">
                  <button
                    type="button"
                    onClick={() => setPlatform("github")}
                    className={cn(
                      "py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2",
                      platform === "github" ? "bg-zinc-900 text-accent-cyan border border-white/5 shadow-inner" : "text-zinc-500 hover:text-zinc-300"
                    )}
                  >
                    <Github className="h-4 w-4" />
                    <span>GitHub</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlatform("leetcode")}
                    className={cn(
                      "py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2",
                      platform === "leetcode" ? "bg-zinc-900 text-accent-purple border border-white/5 shadow-inner" : "text-zinc-500 hover:text-zinc-300"
                    )}
                  >
                    <Trophy className="h-4 w-4" />
                    <span>LeetCode</span>
                  </button>
                </div>
              </div>

              {/* Username Input */}
              <div className="space-y-2">
                <label className="text-zinc-400 text-xs font-semibold">Username / Handle</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={platform === "github" ? "e.g. torvalds" : "e.g. lc_user"}
                  className="w-full bg-zinc-950 border border-white/5 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-accent-cyan transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={!username.trim() || submitting}
                className="w-full bg-gradient-to-r from-accent-cyan to-accent-purple disabled:opacity-50 text-white py-3 rounded-xl font-bold text-xs transition-all shadow-neon-cyan/15 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Cpu className="h-4 w-4 animate-spin" />
                    <span>Auditing profile handle...</span>
                  </>
                ) : (
                  <>
                    <Terminal className="h-4 w-4" />
                    <span>Scan Profile</span>
                  </>
                )}
              </button>
            </form>

            {error && (
              <div className="p-3 bg-red-950/20 border border-red-500/20 rounded-xl text-xs text-red-400 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Feed Panel */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="font-bold text-white text-sm">Linked Development Profiles</h3>

          {loading ? (
            <div className="space-y-4">
              <div className="h-28 bg-zinc-900 rounded-2xl loading-bar w-full" />
              <div className="h-28 bg-zinc-900 rounded-2xl loading-bar w-full" />
            </div>
          ) : analyses.length === 0 ? (
            <div className="glass-card p-12 rounded-2xl border border-white/5 text-center flex flex-col items-center justify-center space-y-3">
              <Code2 className="h-10 w-10 text-zinc-600" />
              <p className="text-zinc-500 text-xs">No active coding profiles linked yet. Add your handles to scan open-source commits and algorithm problem volumes.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {analyses.map((audit) => {
                const isGithub = audit.platform === "github";
                const data = audit.analysis_data || {};
                
                return (
                  <div key={audit.id} className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between border-b border-white/5 pb-4">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "h-10 w-10 rounded-xl flex items-center justify-center shadow-inner",
                          isGithub ? "bg-zinc-900 text-accent-cyan" : "bg-zinc-900 text-accent-purple"
                        )}>
                          {isGithub ? <Github className="h-5 w-5" /> : <Trophy className="h-5 w-5" />}
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-sm">{data.name || audit.username}</h4>
                          <span className="text-[10px] text-zinc-500 font-mono">@{audit.username} • {audit.platform.toUpperCase()}</span>
                        </div>
                      </div>

                      {/* Rank Tag */}
                      <div className="bg-zinc-950 px-3 py-1.5 rounded-lg border border-white/5 text-[10px] font-bold text-accent-cyan uppercase tracking-wider">
                        {data.sde_ranking || data.ranking || "Developer"}
                      </div>
                    </div>

                    {/* Stats Content */}
                    {isGithub ? (
                      /* GitHub statistics */
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-3 md:col-span-1">
                          <span className="text-zinc-500 text-[9px] font-bold uppercase tracking-wider block">Repository stats</span>
                          <div className="grid grid-cols-2 gap-2 text-center text-xs">
                            <div className="bg-zinc-950/60 p-2.5 rounded-xl border border-white/5">
                              <span className="text-zinc-500 text-[8px] font-bold uppercase block">Repos</span>
                              <span className="text-white font-mono font-bold">{data.public_repos}</span>
                            </div>
                            <div className="bg-zinc-950/60 p-2.5 rounded-xl border border-white/5">
                              <span className="text-zinc-500 text-[8px] font-bold uppercase block">Stars</span>
                              <span className="text-accent-cyan font-mono font-bold">{data.total_stars}</span>
                            </div>
                          </div>
                          
                          {/* Languages */}
                          <div className="bg-zinc-950/60 p-3 rounded-xl border border-white/5 text-[10px] space-y-1">
                            <span className="text-zinc-500 font-bold uppercase block mb-1">Top Languages</span>
                            <div className="flex flex-wrap gap-1">
                              {data.primary_languages?.map((lang: string) => (
                                <span key={lang} className="bg-zinc-900 border border-white/5 text-zinc-300 px-1.5 py-0.5 rounded">
                                  {lang}
                                </span>
                              )) || <span className="text-zinc-600">None detected</span>}
                            </div>
                          </div>
                        </div>

                        {/* Top repositories lists */}
                        <div className="md:col-span-2 space-y-3">
                          <span className="text-zinc-500 text-[9px] font-bold uppercase tracking-wider block">Top Repositories</span>
                          <div className="space-y-2">
                            {data.top_repositories?.map((repo: any, rIdx: number) => (
                              <div key={rIdx} className="bg-zinc-950/40 border border-white/5 p-3 rounded-xl flex items-center justify-between gap-4">
                                <div className="truncate">
                                  <span className="text-white text-xs font-bold block truncate">{repo.name}</span>
                                  <span className="text-zinc-500 text-[10px] block truncate mt-0.5">{repo.description || "No description provided."}</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-accent-cyan font-mono text-[10px] shrink-0">
                                  <span>★ {repo.stars}</span>
                                  <a href={repo.url} target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-white p-0.5">
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* LeetCode statistics */
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        <div className="md:col-span-4 bg-zinc-950/60 p-4 rounded-xl border border-white/5 text-center flex flex-col justify-center items-center">
                          <span className="text-zinc-500 text-[9px] font-bold uppercase tracking-wider block mb-2">Solved Algorithms</span>
                          <span className="text-4xl font-extrabold text-accent-purple font-mono leading-none">{data.total_solved}</span>
                          <span className="text-zinc-500 text-[9px] block mt-1">Acceptance Rate: {data.acceptance_rate}%</span>
                        </div>

                        <div className="md:col-span-8 space-y-3">
                          <span className="text-zinc-500 text-[9px] font-bold uppercase tracking-wider block">DSA Solved Ratios</span>
                          <div className="space-y-3 pt-1">
                            {/* Easy bar */}
                            <div className="space-y-1.5 text-[10px]">
                              <div className="flex justify-between text-zinc-300 font-medium">
                                <span>Easy problems solved</span>
                                <span className="font-mono text-zinc-500">{data.easy_solved} completed</span>
                              </div>
                              <div className="bg-zinc-950 h-2 rounded-full overflow-hidden border border-white/5">
                                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${(data.easy_solved/data.total_solved)*100}%` }} />
                              </div>
                            </div>
                            
                            {/* Medium bar */}
                            <div className="space-y-1.5 text-[10px]">
                              <div className="flex justify-between text-zinc-300 font-medium">
                                <span>Medium problems solved</span>
                                <span className="font-mono text-zinc-500">{data.medium_solved} completed</span>
                              </div>
                              <div className="bg-zinc-950 h-2 rounded-full overflow-hidden border border-white/5">
                                <div className="bg-accent-purple h-full rounded-full" style={{ width: `${(data.medium_solved/data.total_solved)*100}%` }} />
                              </div>
                            </div>

                            {/* Hard bar */}
                            <div className="space-y-1.5 text-[10px]">
                              <div className="flex justify-between text-zinc-300 font-medium">
                                <span>Hard problems solved</span>
                                <span className="font-mono text-zinc-500">{data.hard_solved} completed</span>
                              </div>
                              <div className="bg-zinc-950 h-2 rounded-full overflow-hidden border border-white/5">
                                <div className="bg-accent-pink h-full rounded-full" style={{ width: `${(data.hard_solved/data.total_solved)*100}%` }} />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Feedback Items */}
                    <div className="border-t border-white/5 pt-4 space-y-2">
                      <span className="text-zinc-500 text-[9px] font-bold uppercase tracking-wider block">AI Integration Feedback</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {data.feedback?.map((feed: string, fIdx: number) => (
                          <div key={fIdx} className="bg-zinc-950/40 border border-white/5 p-3 rounded-xl text-xs flex gap-2 text-zinc-400 leading-relaxed">
                            <CheckCircle className="h-4.5 w-4.5 text-accent-cyan shrink-0 mt-0.5" />
                            <span>{feed}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
