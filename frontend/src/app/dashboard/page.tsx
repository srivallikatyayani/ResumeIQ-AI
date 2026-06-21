"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Trash2, Clock, ShieldCheck, Cpu, AlertCircle, FileText, ChevronRight } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ResumeSummary {
  id: string;
  file_name: string;
  ats_score: number;
  google_readiness_score: number;
  created_at: string;
}

export default function UserDashboard() {
  const [resumes, setResumes] = useState<ResumeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResumes = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getResumes();
      setResumes(data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to load resumes. Ensure your backend server is active.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to resume link
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this resume evaluation report?")) return;

    try {
      await api.deleteResume(id);
      setResumes(prev => prev.filter(r => r.id !== id));
    } catch (err: any) {
      alert("Failed to delete audit record: " + err.message);
    }
  };

  // Aggregated Stats
  const maxAts = resumes.length > 0 ? Math.max(...resumes.map(r => r.ats_score)) : 0;
  const maxGoogle = resumes.length > 0 ? Math.max(...resumes.map(r => r.google_readiness_score)) : 0;

  return (
    <div className="space-y-8 py-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Candidate Dashboard</h1>
          <p className="text-zinc-400 text-xs mt-1">Manage and audit your software engineering applications.</p>
        </div>

        <Link
          href="/resumes/upload"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-purple text-white font-bold text-xs shadow-neon-cyan/15 hover:shadow-neon-cyan/35 hover:scale-[1.02] active:scale-95 transition-all duration-300"
        >
          <Plus className="h-4 w-4" />
          <span>Upload Resume</span>
        </Link>
      </div>

      {/* Aggregate Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-card p-5 rounded-2xl border border-white/5 flex items-center justify-between">
          <div>
            <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider block">Audits Run</span>
            <span className="text-3xl font-bold text-white mt-1 block">{resumes.length}</span>
          </div>
          <div className="h-10 w-10 rounded-xl bg-zinc-950 border border-white/5 flex items-center justify-center text-zinc-400">
            <FileText className="h-5 w-5" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/5 flex items-center justify-between">
          <div>
            <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider block">Peak ATS Score</span>
            <span className="text-3xl font-bold text-accent-cyan mt-1 block">
              {maxAts > 0 ? `${maxAts}/100` : "—"}
            </span>
          </div>
          <div className="h-10 w-10 rounded-xl bg-zinc-950 border border-white/5 flex items-center justify-center text-accent-cyan shadow-neon-cyan/10">
            <ShieldCheck className="h-5 w-5" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/5 flex items-center justify-between">
          <div>
            <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider block">Peak Google SDE Score</span>
            <span className="text-3xl font-bold text-accent-purple mt-1 block">
              {maxGoogle > 0 ? `${maxGoogle}/100` : "—"}
            </span>
          </div>
          <div className="h-10 w-10 rounded-xl bg-zinc-950 border border-white/5 flex items-center justify-center text-accent-purple shadow-neon-purple/10">
            <Cpu className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Main List */}
      <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
        <div className="p-5 border-b border-white/5 bg-zinc-900/30 flex items-center justify-between">
          <h3 className="font-bold text-white text-sm">Resume Portfolio Evaluations</h3>
          <button 
            onClick={fetchResumes}
            className="text-xs text-accent-cyan hover:underline bg-transparent border-0"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="p-12 space-y-4">
            <div className="h-8 bg-zinc-900 rounded-xl loading-bar w-full" />
            <div className="h-12 bg-zinc-900 rounded-xl loading-bar w-4/5" />
            <div className="h-12 bg-zinc-900 rounded-xl loading-bar w-3/4" />
          </div>
        ) : error ? (
          <div className="p-12 text-center flex flex-col items-center justify-center space-y-3">
            <AlertCircle className="h-10 w-10 text-red-500" />
            <p className="text-zinc-400 text-xs">{error}</p>
            <button 
              onClick={fetchResumes}
              className="px-4 py-2 bg-zinc-900 border border-white/5 rounded-xl text-xs hover:border-white/10"
            >
              Retry Connection
            </button>
          </div>
        ) : resumes.length === 0 ? (
          <div className="p-16 text-center flex flex-col items-center justify-center space-y-4">
            <div className="h-12 w-12 rounded-xl bg-zinc-900 border border-white/5 flex items-center justify-center text-zinc-500 mb-2">
              <FileText className="h-6 w-6" />
            </div>
            <h4 className="font-bold text-white text-base">No audited resumes found</h4>
            <p className="text-zinc-500 text-xs max-w-sm mx-auto leading-relaxed">
              Upload your engineering resume to calculate ATS keywords alignment, evaluate system design specs, and create milestones.
            </p>
            <Link
              href="/resumes/upload"
              className="px-5 py-2.5 bg-gradient-to-r from-accent-cyan to-accent-purple rounded-xl text-white font-bold text-xs shadow"
            >
              Upload First Resume
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {resumes.map((resume) => (
              <Link 
                key={resume.id}
                href={`/resumes/${resume.id}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-5 hover:bg-white/[0.02] transition-colors duration-300 gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="h-11 w-11 rounded-xl bg-zinc-900 border border-white/5 flex items-center justify-center text-accent-cyan shadow-inner">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm hover:text-accent-cyan transition-colors truncate max-w-[280px]">
                      {resume.file_name}
                    </h4>
                    <span className="text-[10px] text-zinc-500 flex items-center gap-1.5 mt-1 font-mono">
                      <Clock className="h-3 w-3" />
                      {new Date(resume.created_at).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6">
                  {/* Scores */}
                  <div className="flex items-center gap-4">
                    <div className="bg-zinc-950 px-3 py-1.5 rounded-lg border border-white/5 flex flex-col items-center">
                      <span className="text-zinc-500 text-[9px] font-bold uppercase tracking-wide">ATS</span>
                      <span className="font-mono font-bold text-xs text-accent-cyan">{resume.ats_score}/100</span>
                    </div>

                    <div className="bg-zinc-950 px-3 py-1.5 rounded-lg border border-white/5 flex flex-col items-center">
                      <span className="text-zinc-500 text-[9px] font-bold uppercase tracking-wide">GOOGLE</span>
                      <span className="font-mono font-bold text-xs text-accent-purple">{resume.google_readiness_score}/100</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleDelete(resume.id, e)}
                      className="p-2 rounded-lg border border-white/5 hover:border-red-500/30 text-zinc-400 hover:text-red-400 bg-zinc-950 hover:bg-red-500/5 transition-all duration-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <div className="p-2 rounded-lg border border-white/5 text-zinc-400 bg-zinc-950">
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
