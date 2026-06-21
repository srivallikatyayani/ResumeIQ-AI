"use client";

import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, Cpu, User, AlertCircle } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ChatSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  resumeId: string;
}

interface Message {
  id?: string;
  role: "user" | "assistant";
  content: string;
  created_at?: string;
}

export default function ChatSidebar({ isOpen, onClose, resumeId }: ChatSidebarProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  // Load chat logs on open
  useEffect(() => {
    if (isOpen && resumeId) {
      const loadChatLogs = async () => {
        try {
          setError(null);
          const history = await api.getChatHistory(resumeId);
          setMessages(history);
        } catch (e: any) {
          console.error("Failed to load chat history:", e);
          setError("Failed to retrieve chat history.");
        }
      };
      loadChatLogs();
    }
  }, [isOpen, resumeId]);

  // Scroll to bottom on updates
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading || !resumeId) return;

    const userText = input.trim();
    setInput("");
    setError(null);
    
    // Optimistic insert
    const tempUserMsg: Message = { role: "user", content: userText };
    setMessages(prev => [...prev, tempUserMsg]);
    setLoading(true);

    try {
      const response = await api.sendChatMessage(resumeId, userText);
      setMessages(prev => [...prev.filter(m => m !== tempUserMsg), tempUserMsg, response]);
    } catch (err: any) {
      console.error(err);
      setError("Message delivery failed. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className={cn(
        "fixed top-0 right-0 h-full w-full sm:w-[450px] bg-zinc-950 border-l border-white/10 shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-out transform",
        isOpen ? "translate-x-0" : "translate-x-full"
      )}
    >
      {/* Header */}
      <div className="p-4 border-b border-white/5 flex items-center justify-between bg-zinc-900/50">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-accent-cyan/15 flex items-center justify-center">
            <Cpu className="h-4.5 w-4.5 text-accent-cyan" />
          </div>
          <div>
            <h4 className="font-bold text-white text-sm">AI Career Mentor</h4>
            <span className="text-[10px] text-zinc-500 font-mono">EX-GOOGLE REVIEW CO-PILOT</span>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 rounded-lg border border-white/5 hover:border-white/10 text-zinc-400 hover:text-white transition-all"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Message History */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4"
      >
        {messages.length === 0 && !loading && (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
            <MessageSquare className="h-10 w-10 text-zinc-600 animate-pulse" />
            <p className="text-zinc-400 text-xs max-w-[80%] leading-relaxed">
              Ask about your FAANG alignment gaps, study plans, or request optimized rewrites for experience bullets!
            </p>
          </div>
        )}

        {messages.map((msg, index) => {
          const isUser = msg.role === "user";
          return (
            <div 
              key={index}
              className={cn(
                "flex gap-3 max-w-[85%] rounded-xl p-3 text-xs leading-relaxed border",
                isUser 
                  ? "ml-auto bg-accent-cyan/5 border-accent-cyan/20 text-zinc-200" 
                  : "mr-auto bg-zinc-900 border-white/5 text-zinc-300"
              )}
            >
              {/* Profile indicators */}
              <div className="shrink-0">
                {isUser ? (
                  <User className="h-4 w-4 text-accent-cyan" />
                ) : (
                  <Cpu className="h-4 w-4 text-accent-purple" />
                )}
              </div>
              <div>
                <span className="font-bold text-[10px] text-zinc-500 uppercase block mb-1">
                  {isUser ? "You" : "AI Mentor"}
                </span>
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          );
        })}

        {/* Loading Spinner bubble */}
        {loading && (
          <div className="mr-auto bg-zinc-900 border border-white/5 rounded-xl p-3 text-xs flex gap-3 max-w-[85%] items-center">
            <Cpu className="h-4 w-4 text-accent-purple animate-spin" />
            <span className="text-zinc-500 font-mono">Analyzing context...</span>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-950/20 border border-red-500/20 rounded-xl text-xs text-red-400 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Input box */}
      <form 
        onSubmit={handleSend}
        className="p-4 border-t border-white/5 bg-zinc-900/20 flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question..."
          className="flex-1 bg-zinc-950 border border-white/5 rounded-xl px-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-accent-cyan transition-all"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="bg-gradient-to-r from-accent-cyan to-accent-purple disabled:opacity-50 text-white p-2.5 rounded-xl transition-all shadow-neon-cyan/15 flex items-center justify-center shrink-0"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
