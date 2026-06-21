"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { 
  BarChart3, Cpu, ShieldCheck, Milestone, Sparkles, MessageSquare, 
  ArrowLeft, Download, RefreshCcw, Mail, Phone, GraduationCap, Code2, Copy, Check 
} from "lucide-react";
import { api } from "@/lib/api";

// Sub-components
import ScoreCard from "@/components/dashboard/ScoreCard";
import SkillRadar from "@/components/dashboard/SkillRadar";
import RoadmapTimeline from "@/components/dashboard/RoadmapTimeline";
import AchievementOptimizer from "@/components/dashboard/AchievementOptimizer";
import ProjectEvaluator from "@/components/dashboard/ProjectEvaluator";
import GoogleSdePanel from "@/components/dashboard/GoogleSdePanel";
import ChatSidebar from "@/components/chat/ChatSidebar";
import { cn } from "@/lib/utils";

interface PageProps {
  params: Promise<{ id: string }>;
}

type TabType = "overview" | "ats" | "google" | "projects" | "radar" | "optimizer" | "roadmap" | "rewrite";

export default function ResumeDetailPage(props: PageProps) {
  const params = use(props.params);
  const resumeId = params.id;

  const [resume, setResume] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [copiedRewrite, setCopiedRewrite] = useState(false);

  const loadResumeData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getResume(resumeId);
      setResume(data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to load audit metrics. Verify database connections.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (resumeId) {
      loadResumeData();
    }
  }, [resumeId]);

  const handleCopyRewrite = () => {
    if (!resume?.rewritten_resume) return;
    const rew = resume.rewritten_resume;
    
    // Format to markdown
    const md = `
# ${resume.parsed_json?.name || "Developer Profile"}
Email: ${resume.parsed_json?.email || ""} | Phone: ${resume.parsed_json?.phone || ""}

## Professional Summary
${rew.summary || ""}

## Core Technical Skills
${rew.skills || ""}

## Professional Experience
${rew.experience?.map((exp: any) => `
### ${exp.company}
**${exp.role}**
${exp.bullets?.map((b: string) => `- ${b}`).join("\n")}
`).join("\n")}

## Projects
${rew.projects?.map((p: any) => `
### ${p.name}
${p.bullets?.map((b: string) => `- ${b}`).join("\n")}
`).join("\n")}
    `.trim();

    navigator.clipboard.writeText(md);
    setCopiedRewrite(true);
    setTimeout(() => setCopiedRewrite(false), 2000);
  };

  if (loading) {
    return (
      <div className="py-20 space-y-6 max-w-4xl mx-auto">
        <div className="h-10 bg-zinc-900 rounded-xl loading-bar w-1/3" />
        <div className="h-64 bg-zinc-900 rounded-3xl loading-bar w-full" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-32 bg-zinc-900 rounded-2xl loading-bar" />
          <div className="h-32 bg-zinc-900 rounded-2xl loading-bar" />
          <div className="h-32 bg-zinc-900 rounded-2xl loading-bar" />
        </div>
      </div>
    );
  }

  if (error || !resume) {
    return (
      <div className="py-20 text-center space-y-4">
        <p className="text-red-400 text-sm">{error || "Audit report not found."}</p>
        <Link href="/dashboard" className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-white/5 rounded-xl text-xs text-white">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
      </div>
    );
  }

  const pJson = resume.parsed_json || {};
  const isLocalFile = resume.file_url?.startsWith("/api/v1/resume/download/");
  const downloadUrl = isLocalFile 
    ? `${api.baseUrl}/resume/download/${resume.file_url.split("/").pop()}`
    : resume.file_url;

  const tabLinks: { id: TabType; label: string; icon: any }[] = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "ats", label: "ATS Intelligence", icon: ShieldCheck },
    { id: "google", label: "FAANG Audit", icon: Cpu },
    { id: "projects", label: "Project Quality", icon: Code2 },
    { id: "radar", label: "Competence Radar", icon: BarChart3 },
    { id: "optimizer", label: "Achievement Enhancer", icon: Sparkles },
    { id: "roadmap", label: "Milestone Roadmap", icon: Milestone },
    { id: "rewrite", label: "AI Recruiter Rewrite", icon: Sparkles },
  ];

  return (
    <div className="space-y-8 py-6 relative">
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div className="flex items-center gap-3">
          <Link 
            href="/dashboard"
            className="p-2 rounded-lg border border-white/5 hover:border-white/10 text-zinc-400 hover:text-white bg-zinc-950 transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">{pJson.name || "Candidate Resume Audit"}</h1>
            <p className="text-zinc-500 text-xs mt-0.5 flex items-center gap-2 font-mono">
              <span>REPORT ID: {resume.id.substring(0, 8)}</span>
              <span>•</span>
              <span>{resume.file_name}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* External chat mentor button */}
          <button
            onClick={() => setIsChatOpen(true)}
            className="px-4 py-2.5 rounded-xl border border-accent-cyan/20 bg-accent-cyan/5 hover:bg-accent-cyan/10 text-accent-cyan text-xs font-bold transition-all duration-300 flex items-center gap-2 shadow-neon-cyan/5"
          >
            <MessageSquare className="h-4 w-4" />
            <span>Co-Pilot Chat</span>
          </button>
          
          <a
            href={downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl border border-white/5 bg-zinc-950 hover:bg-zinc-900 text-zinc-300 hover:text-white text-xs font-bold transition-all flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            <span>View Resume</span>
          </a>
        </div>
      </div>

      {/* Tabs navigation list */}
      <div className="flex bg-zinc-950/60 p-1.5 rounded-2xl border border-white/5 overflow-x-auto gap-1">
        {tabLinks.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 flex items-center gap-2 whitespace-nowrap",
                isActive
                  ? "bg-zinc-900 text-accent-cyan border border-white/5 shadow-inner"
                  : "text-zinc-500 hover:text-zinc-300"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Tab Render Grid */}
      <div className="min-h-[500px]">
        {activeTab === "overview" && (
          <div className="space-y-8 animate-fadeIn">
            {/* Top Score Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <ScoreCard 
                title="ATS Compatibility" 
                score={resume.ats_score} 
                color="cyan"
                description="Checks format scannability, spacing, verb ratios, and layout issues."
              />
              <ScoreCard 
                title="SDE Readiness" 
                score={resume.sde_readiness_score} 
                color="purple"
                description="Aggregated score combining project depth and technical skills."
              />
              <ScoreCard 
                title="Google Alignment" 
                score={resume.google_readiness_score} 
                color="purple"
                description="Matches ex-Google Hiring Committee metrics and complex DSA skills."
              />
              <ScoreCard 
                title="Project Quality" 
                score={resume.project_score} 
                color="pink"
                description="Analyzes repositories for metrics, databases, scale, and deployment urls."
              />
            </div>

            {/* Profile snapshot & Interview readiness panels */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Snapshot Info Card */}
              <div className="lg:col-span-1 glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider block">Candidate Snapshot</span>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-xs">
                    <Mail className="h-4 w-4 text-accent-cyan shrink-0" />
                    <span className="text-zinc-300 truncate">{pJson.email || "N/A"}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <Phone className="h-4 w-4 text-accent-cyan shrink-0" />
                    <span className="text-zinc-300">{pJson.phone || "N/A"}</span>
                  </div>
                  <div className="flex items-start gap-3 text-xs border-t border-white/5 pt-4">
                    <GraduationCap className="h-4.5 w-4.5 text-accent-purple shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-white block">Education</span>
                      {pJson.education?.map((edu: any, i: number) => (
                        <div key={i} className="mt-1 text-zinc-400">
                          <p>{edu.degree}</p>
                          <p className="text-[10px] text-zinc-500">{edu.institution} ({edu.year})</p>
                        </div>
                      )) || <p className="text-zinc-500 italic mt-0.5">None listed</p>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Interview Probability Card */}
              <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider block">AI Interview Probability Estimation</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div className="bg-zinc-950/60 border border-white/5 rounded-xl p-4 text-center">
                    <span className="text-zinc-500 text-[10px] uppercase font-bold block mb-1">Resume Screening</span>
                    <span className="text-2xl font-bold text-accent-cyan font-mono">{resume.interview_readiness?.resume_round || 0}%</span>
                    <span className="text-zinc-500 text-[9px] block mt-1">Passing probability</span>
                  </div>
                  
                  <div className="bg-zinc-950/60 border border-white/5 rounded-xl p-4 text-center">
                    <span className="text-zinc-500 text-[10px] uppercase font-bold block mb-1">Online Assessment</span>
                    <span className="text-2xl font-bold text-accent-purple font-mono">{resume.interview_readiness?.online_assessment || 0}%</span>
                    <span className="text-zinc-500 text-[9px] block mt-1">Passing probability</span>
                  </div>

                  <div className="bg-zinc-950/60 border border-white/5 rounded-xl p-4 text-center">
                    <span className="text-zinc-500 text-[10px] uppercase font-bold block mb-1">Interview Loop</span>
                    <span className="text-2xl font-bold text-accent-pink font-mono">{resume.interview_readiness?.interview_round || 0}%</span>
                    <span className="text-zinc-500 text-[9px] block mt-1">Offer probability</span>
                  </div>
                </div>
                
                <p className="text-[11px] text-zinc-500 italic leading-normal border-t border-white/5 pt-3">
                  *Probabilities are simulated using machine models matching historical profiles in tier-1 platforms.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "ats" && (
          <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-6 animate-fadeIn">
            <div>
              <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">ATS Evaluation</span>
              <h3 className="text-lg font-bold text-white mt-0.5">Formatting & Grammar Audit</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-white/5 pt-4">
              <div className="space-y-4">
                <span className="text-accent-cyan text-[10px] uppercase font-bold tracking-wider block">Design Strengths</span>
                <ul className="space-y-2">
                  {resume.ats_feedback?.strengths?.map((str: string, i: number) => (
                    <li key={i} className="text-zinc-300 text-xs flex items-start gap-2 leading-relaxed">
                      <span className="text-accent-cyan font-bold mt-0.5">•</span>
                      <span>{str}</span>
                    </li>
                  )) || <p className="text-zinc-500 text-xs italic">Reviewing...</p>}
                </ul>
              </div>

              <div className="space-y-4">
                <span className="text-accent-pink text-[10px] uppercase font-bold tracking-wider block">Identified Flaws</span>
                <ul className="space-y-2">
                  {resume.ats_feedback?.weaknesses?.map((wk: string, i: number) => (
                    <li key={i} className="text-zinc-400 text-xs flex items-start gap-2 leading-relaxed">
                      <span className="text-accent-pink font-bold mt-0.5">•</span>
                      <span>{wk}</span>
                    </li>
                  )) || <p className="text-zinc-500 text-xs italic">Reviewing...</p>}
                </ul>
              </div>
            </div>

            {/* Missing keywords */}
            <div className="border-t border-white/5 pt-4 space-y-3">
              <span className="text-accent-purple text-[10px] uppercase font-bold tracking-wider block">Recommended Missing Keywords</span>
              <div className="flex flex-wrap gap-2">
                {resume.ats_feedback?.missing_keywords?.map((kw: string, i: number) => (
                  <div key={i} className="bg-zinc-950 px-3 py-1.5 rounded-lg border border-white/5 text-xs text-zinc-300 font-medium">
                    {kw}
                  </div>
                )) || <span className="text-zinc-500 text-xs italic">None calculated</span>}
              </div>
            </div>
          </div>
        )}

        {activeTab === "google" && (
          <div className="animate-fadeIn">
            <GoogleSdePanel 
              score={resume.google_readiness_score} 
              feedback={resume.google_feedback} 
            />
          </div>
        )}

        {activeTab === "projects" && (
          <div className="animate-fadeIn">
            <ProjectEvaluator 
              projects={resume.project_feedback} 
            />
          </div>
        )}

        {activeTab === "radar" && (
          <div className="max-w-2xl mx-auto animate-fadeIn">
            <SkillRadar 
              skills={resume.skills_assessment} 
            />
          </div>
        )}

        {activeTab === "optimizer" && (
          <div className="animate-fadeIn">
            <AchievementOptimizer 
              achievements={resume.achievements_feedback} 
            />
          </div>
        )}

        {activeTab === "roadmap" && (
          <div className="animate-fadeIn">
            <RoadmapTimeline 
              roadmap={resume.roadmap} 
            />
          </div>
        )}

        {activeTab === "rewrite" && (
          <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div>
                <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">Optimizer Engine</span>
                <h3 className="text-lg font-bold text-white mt-0.5">AI Recruiter-Friendly Rewrite</h3>
              </div>
              
              <button
                onClick={handleCopyRewrite}
                className={cn(
                  "px-4 py-2 rounded-xl border text-xs flex items-center gap-1.5 transition-all duration-300 font-bold",
                  copiedRewrite
                    ? "bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan"
                    : "bg-zinc-950 border-white/5 text-zinc-300 hover:bg-zinc-900 hover:text-white"
                )}
              >
                {copiedRewrite ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Copied Markdown</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy All Markdown</span>
                  </>
                )}
              </button>
            </div>

            {resume.rewritten_resume ? (
              <div className="space-y-6">
                {/* Summary */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase text-accent-cyan tracking-wider">Professional Summary</h4>
                  <p className="bg-zinc-950/80 border border-white/5 p-4 rounded-xl text-zinc-300 text-xs leading-relaxed">
                    {resume.rewritten_resume.summary}
                  </p>
                </div>

                {/* Skills */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase text-accent-purple tracking-wider">Technical Skills</h4>
                  <p className="bg-zinc-950/80 border border-white/5 p-4 rounded-xl text-zinc-300 text-xs leading-relaxed font-mono">
                    {resume.rewritten_resume.skills}
                  </p>
                </div>

                {/* Experience */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase text-accent-pink tracking-wider">Professional Experience</h4>
                  <div className="space-y-4">
                    {resume.rewritten_resume.experience?.map((exp: any, i: number) => (
                      <div key={i} className="bg-zinc-950/80 border border-white/5 p-4 rounded-xl space-y-2">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-white">{exp.company}</span>
                          <span className="text-zinc-500 font-mono">{exp.role}</span>
                        </div>
                        <ul className="list-disc list-inside space-y-1 text-zinc-300 text-xs pl-1">
                          {exp.bullets?.map((b: string, bIdx: number) => (
                            <li key={bIdx} className="leading-relaxed">{b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Projects */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase text-accent-cyan tracking-wider">Key Projects</h4>
                  <div className="space-y-4">
                    {resume.rewritten_resume.projects?.map((proj: any, i: number) => (
                      <div key={i} className="bg-zinc-950/80 border border-white/5 p-4 rounded-xl space-y-2">
                        <span className="font-bold text-white text-xs block">{proj.name}</span>
                        <ul className="list-disc list-inside space-y-1 text-zinc-300 text-xs pl-1">
                          {proj.bullets?.map((b: string, bIdx: number) => (
                            <li key={bIdx} className="leading-relaxed">{b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-zinc-500 text-xs italic">Rewritten content is being compiled.</p>
            )}
          </div>
        )}
      </div>

      {/* Floating AI Mentor Sidebar component */}
      <ChatSidebar 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
        resumeId={resumeId}
      />
    </div>
  );
}
