"use client";

import React from "react";

export default function GlowBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Background radial overlays */}
      <div className="absolute inset-0 bg-background bg-grid-pattern opacity-60" />
      
      {/* Floating neon orbs */}
      <div 
        className="glow-orb bg-accent-cyan" 
        style={{
          width: "500px",
          height: "500px",
          top: "-10%",
          left: "-10%",
          animationDelay: "0s",
        }} 
      />
      <div 
        className="glow-orb bg-accent-purple" 
        style={{
          width: "600px",
          height: "600px",
          bottom: "-15%",
          right: "-10%",
          animationDelay: "4s",
        }} 
      />
      <div 
        className="glow-orb bg-accent-pink" 
        style={{
          width: "400px",
          height: "400px",
          top: "40%",
          left: "60%",
          animationDelay: "2s",
        }} 
      />
      
      {/* Subtle linear darkness gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/50 pointer-events-none" />
    </div>
  );
}
