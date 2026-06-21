"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cpu, LayoutDashboard, Terminal, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const pathname = usePathname();

  const links = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/integrations", label: "Integrations", icon: Terminal },
    { href: "/admin", label: "Admin Panel", icon: ShieldAlert },
  ];

  return (
    <header className="sticky top-0 z-50 w-full px-6 py-4 flex items-center justify-between backdrop-blur-md border-b border-white/5 bg-background/40">
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-accent-cyan to-accent-purple p-[1px] shadow-neon-cyan/20 group-hover:shadow-neon-cyan/50 transition-all duration-300">
            <div className="h-full w-full rounded-xl bg-zinc-950 flex items-center justify-center">
              <Cpu className="h-5 w-5 text-accent-cyan group-hover:scale-110 transition-transform duration-300" />
            </div>
          </div>
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent group-hover:text-white transition-colors duration-300">
            ResumeIQ <span className="bg-gradient-to-r from-accent-cyan to-accent-purple bg-clip-text text-transparent">AI</span>
          </span>
        </Link>

        {/* Links Navigation */}
        <nav className="flex items-center gap-1 md:gap-4">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all duration-300 hover:text-white hover:bg-white/5",
                  isActive 
                    ? "bg-white/5 text-accent-cyan border border-accent-cyan/20 shadow-neon-cyan/5" 
                    : "text-zinc-400"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
