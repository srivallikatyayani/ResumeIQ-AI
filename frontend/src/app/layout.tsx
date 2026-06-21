import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import GlowBackground from "@/components/GlowBackground";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "ResumeIQ AI - AI-Powered Resume Intelligence Platform",
  description: "Evaluate software engineering resumes with ex-Google SDE hiring standards. Get ATS compatibility, FAANG readiness scores, skill graphs, career roadmaps, and chat with AI mentors.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-background text-zinc-100 min-h-screen flex flex-col selection:bg-accent-cyan/20 selection:text-accent-cyan">
        {/* Ambient aesthetics */}
        <GlowBackground />
        
        {/* Header Navigation */}
        <Navbar />
        
        {/* Content Wrapper */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8 z-10">
          {children}
        </main>
      </body>
    </html>
  );
}
