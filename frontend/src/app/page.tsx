"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Cpu, ShieldCheck, BarChart3, Clock, Milestone, MessageCircle } from "lucide-react";

export default function LandingPage() {
  const features = [
    {
      title: "ATS Compatibility Scan",
      desc: "Audit layout parameters, word ratios, action verbs, and locate hidden SDE keyword gaps instantly.",
      icon: ShieldCheck,
      color: "text-accent-cyan"
    },
    {
      title: "Google SDE Evaluator",
      desc: "Check your background against FAANG standards: Algorithms, scale metrics, OS internals, and architecture guidelines.",
      icon: Cpu,
      color: "text-accent-purple"
    },
    {
      title: "Project Quality Engine",
      desc: "Assess repo complexities, deployment stats, database optimizations, and business impact variables.",
      icon: BarChart3,
      color: "text-accent-pink"
    },
    {
      title: "Actionable Career Roadmaps",
      desc: "Generate custom 30, 60, and 90-day learning schedules to master core data structures and projects.",
      icon: Milestone,
      color: "text-accent-cyan"
    },
    {
      title: "AI Recruiter Rewriter",
      desc: "Instantly draft summaries, rewrite achievements with metric scores, and clean up technical skills.",
      icon: Clock,
      color: "text-accent-purple"
    },
    {
      title: "Co-Pilot Career Mentor",
      desc: "Chat with an interactive AI coach trained on Google hiring committee logs to prepare for mock loops.",
      icon: MessageCircle,
      color: "text-accent-pink"
    }
  ];

  return (
    <div className="space-y-24 py-12">
      {/* Hero Section */}
      <section className="text-center space-y-6 max-w-4xl mx-auto relative pt-12">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-accent-cyan/20 bg-accent-cyan/5 text-accent-cyan text-xs font-bold uppercase tracking-wider animate-pulse">
          <Cpu className="h-3.5 w-3.5" />
          <span>PRODUCTION-GRADE SDE REVIEWER</span>
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1] text-white">
          Not an ATS Checker. <br />
          An{" "}
          <span className="bg-gradient-to-r from-accent-cyan via-accent-purple to-accent-pink bg-clip-text text-transparent">
            AI SDE Hiring Reviewer.
          </span>
        </h1>
        
        <p className="text-zinc-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
          Evaluate your resume the way engineering hiring committees at Google, Meta, Stripe, and Amazon do. 
          Uncover system design gaps, optimize experience metrics, and chat with an interactive tutor.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link
            href="/dashboard"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-purple text-white font-bold text-sm shadow-neon-cyan/20 hover:shadow-neon-cyan/40 hover:scale-[1.02] active:scale-95 transition-all duration-300 flex items-center justify-center gap-2"
          >
            <span>Launch Platform</span>
            <ArrowRight className="h-4.5 w-4.5" />
          </Link>
          <Link
            href="#features"
            className="w-full sm:w-auto px-8 py-4 rounded-xl border border-white/5 bg-zinc-900/30 text-zinc-300 hover:text-white hover:border-white/10 text-sm font-bold transition-all flex items-center justify-center"
          >
            Explore Features
          </Link>
        </div>
      </section>

      {/* Feature Grid */}
      <section id="features" className="space-y-12">
        <div className="text-center space-y-3">
          <span className="text-accent-purple text-xs font-bold uppercase tracking-wider">Audit Suite</span>
          <h2 className="text-3xl font-bold text-white tracking-tight">Full-Stack Intelligence Audit Modules</h2>
          <p className="text-zinc-500 text-xs max-w-lg mx-auto leading-relaxed">
            Every file uploaded runs through separate analysis routines designed to score, critique, and optimize engineering portfolios.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div 
                key={feat.title} 
                className="glass-card glass-card-hover p-6 rounded-2xl border border-white/5 flex flex-col justify-between group"
              >
                <div>
                  <div className={`h-11 w-11 rounded-xl bg-zinc-900 border border-white/5 flex items-center justify-center ${feat.color} shadow-inner group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-white text-base mt-4 mb-2 tracking-tight">{feat.title}</h3>
                  <p className="text-zinc-400 text-xs leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Interactive Statistics Banner */}
      <section className="glass-card p-8 rounded-3xl border border-white/5 bg-gradient-to-br from-zinc-900/50 via-zinc-950/20 to-zinc-900/50 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-10" />
        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
          <h3 className="text-2xl font-bold text-white">Ready to audit your technical experiences?</h3>
          <p className="text-zinc-400 text-xs max-w-md mx-auto leading-relaxed">
            Upload your PDF or DOCX file, get scored in seconds, and track milestones along your customized 90-day learning roadmap.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black hover:bg-zinc-200 transition-all font-bold text-xs"
          >
            <span>Analyze Resume Now</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
