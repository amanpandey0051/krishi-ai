"use client";

import Link from "next/link";
import { Sprout, LayoutDashboard, ScanSearch, MessageSquare } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-emerald-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-emerald-800 font-bold text-lg">
          <Sprout className="h-6 w-6 text-emerald-600" />
          <span>Krishi AI</span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-5 text-sm font-medium text-slate-700">
          <Link
            href="/diagnose"
            className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-white hover:bg-emerald-800 transition"
          >
            <ScanSearch className="h-4 w-4" />
            <span>Diagnose Crop</span>
          </Link>
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 hover:bg-emerald-50 hover:text-emerald-800 transition"
          >
            <LayoutDashboard className="h-4 w-4" />
            <span className="hidden sm:inline">History</span>
          </Link>
          <Link
            href="/chatbot"
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 hover:bg-emerald-50 hover:text-emerald-800 transition"
          >
            <MessageSquare className="h-4 w-4" />
            <span className="hidden sm:inline">Farmer Chat</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
