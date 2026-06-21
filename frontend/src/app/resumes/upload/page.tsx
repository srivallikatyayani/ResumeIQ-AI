"use client";

import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, FileText, Cpu, AlertCircle, CheckCircle } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

export default function ResumeUploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    "Uploading binary payload to secure sandbox...",
    "Extracting layout paragraphs and tabular cells...",
    "Evaluating SDE & ATS keyword density benchmarks...",
    "Running FAANG system design complexity checkers...",
    "Finalizing career roadmap milestones...",
    "Done! Generating interactive visualization report..."
  ];

  const simulateProgress = useCallback(() => {
    setActiveStep(0);
    const interval = setInterval(() => {
      setActiveStep((prev) => {
        if (prev >= steps.length - 1) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 1200);
    return interval;
  }, [steps.length]);

  const handleUpload = async (selectedFile: File) => {
    if (!selectedFile) return;
    
    // Check format
    const name = selectedFile.name.toLowerCase();
    if (!name.endsWith(".pdf") && !name.endsWith(".docx")) {
      setError("Invalid format. Please upload a PDF or DOCX resume document.");
      return;
    }

    setFile(selectedFile);
    setLoading(true);
    setError(null);
    const progressInterval = simulateProgress();

    try {
      // Direct API upload
      const response = await api.uploadResume(selectedFile);
      
      // Clear interval and complete the step list fast
      clearInterval(progressInterval);
      setActiveStep(steps.length - 1);
      
      // Delay briefly to show complete check before redirecting
      setTimeout(() => {
        router.push(`/resumes/${response.id}`);
      }, 800);
      
    } catch (err: any) {
      clearInterval(progressInterval);
      console.error(err);
      setError(err.message || "Failed to audit resume. Verify backend server logs.");
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (loading) return;
    
    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles && droppedFiles.length > 0) {
      handleUpload(droppedFiles[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (selectedFiles && selectedFiles.length > 0) {
      handleUpload(selectedFiles[0]);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight text-center">Upload Resume Audit</h1>
        <p className="text-zinc-400 text-xs text-center mt-1">
          Support formats: PDF or DOCX. AI will inspect sections, metrics, and compute SDE competencies.
        </p>
      </div>

      {!loading ? (
        <div className="space-y-4">
          {/* Dropzone Container */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="border-2 border-dashed border-white/10 hover:border-accent-cyan/30 bg-zinc-950/40 hover:bg-accent-cyan/[0.01] rounded-3xl p-12 text-center transition-all duration-300 group cursor-pointer relative"
          >
            <input
              id="file-upload"
              type="file"
              onChange={handleFileInput}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              accept=".pdf,.docx"
            />
            
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="h-14 w-14 rounded-2xl bg-zinc-900 border border-white/5 flex items-center justify-center text-zinc-400 group-hover:text-accent-cyan group-hover:scale-110 transition-all duration-300 shadow-inner">
                <UploadCloud className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">Drag and drop file here, or click to browse</p>
                <p className="text-zinc-500 text-[10px] mt-1">PDF or DOCX (Max size 10MB)</p>
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-950/20 border border-red-500/20 p-4 rounded-2xl flex items-start gap-3 text-red-400 text-xs leading-relaxed">
              <AlertCircle className="h-4.5 w-4.5 shrink-0" />
              <div>
                <span className="font-bold">Execution Blocked:</span>
                <p className="mt-0.5">{error}</p>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Progress Stepper Animation */
        <div className="glass-card p-8 rounded-3xl border border-white/5 space-y-8 bg-zinc-950/80">
          <div className="flex flex-col items-center justify-center text-center space-y-4">
            <div className="h-12 w-12 rounded-xl bg-accent-purple/10 flex items-center justify-center text-accent-purple animate-pulse">
              <Cpu className="h-6 w-6 animate-spin" />
            </div>
            <div>
              <h4 className="font-bold text-white text-base">Resume Analysis in Progress</h4>
              <p className="text-zinc-500 text-[10px] font-mono mt-1 uppercase">EX-GOOGLE PARSING SYSTEM RUNNING</p>
            </div>
          </div>

          {/* Steps list */}
          <div className="space-y-4 max-w-md mx-auto">
            {steps.map((text, idx) => {
              const isPast = activeStep > idx;
              const isCurrent = activeStep === idx;
              return (
                <div 
                  key={idx}
                  className={cn(
                    "flex items-center gap-3 text-xs transition-all duration-300",
                    isPast ? "text-accent-cyan font-medium" : isCurrent ? "text-white font-bold" : "text-zinc-600"
                  )}
                >
                  <div className="shrink-0">
                    {isPast ? (
                      <CheckCircle className="h-4.5 w-4.5 text-accent-cyan" />
                    ) : isCurrent ? (
                      <div className="h-4.5 w-4.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    ) : (
                      <div className="h-4.5 w-4.5 rounded-full border-2 border-zinc-800" />
                    )}
                  </div>
                  <span className={cn(isCurrent && "translate-x-1 transition-transform")}>{text}</span>
                </div>
              );
            })}
          </div>

          {/* Loading tracker bar */}
          <div className="bg-zinc-900 h-2 rounded-full overflow-hidden max-w-md mx-auto">
            <div 
              className="bg-gradient-to-r from-accent-cyan to-accent-purple h-full transition-all duration-500 ease-out" 
              style={{ width: `${((activeStep + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
