"use client";

import Link from "next/link";
import { InstallAppButton } from "@/components/AppInstall";
import Image from "next/image";
import { useState } from "react";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/practice-tests", label: "Practice Tests" },
    { href: "/ai-skills-course", label: "AI Course" },
    { href: "/agents", label: "Agents" },
    { href: "/skills", label: "AI Skills" },
    { href: "/ai-interview-questions", label: "AI Interview Q&A" },
    { href: "/study-abroad", label: "Study Abroad" },
    { href: "/global-careers", label: "Careers" },
    { href: "/blog", label: "Blog" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="site-container flex items-center justify-between py-3">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt="Nishaglobal Education logo"
            width={44}
            height={44}
            priority
            className="h-11 w-11 object-contain"
          />
          <div className="hidden sm:block">
            <span className="block text-lg font-semibold text-slate-900">
              Nishaglobal Education
            </span>
            <span className="block text-xs text-slate-500">
              English Tests • AI Skills • Study Abroad
            </span>
          </div>
        </Link>

        <div className="hidden items-center gap-5 md:flex">
          <nav className="flex gap-5 text-sm font-medium">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                className="text-slate-700 hover:text-blue-700"
                href={item.href}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/practice-tests"
            className="site-btn-primary"
          >
            Start practising
          </Link>
        </div>

        <button
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          ☰
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <div className="site-container flex flex-col gap-1 py-3 text-base">
            <Link
              href="/practice-tests"
              onClick={() => setOpen(false)}
              className="site-btn-primary text-center"
            >
              Start practising
            </Link>

            <InstallAppButton className="block rounded-lg px-2 py-2.5 text-left font-semibold text-blue-700 hover:bg-slate-50" />
            {navLinks.map((item) => (
              <Link
                key={item.href}
                onClick={() => setOpen(false)}
                href={item.href}
                className="block rounded-lg px-2 py-2.5 text-slate-700 hover:bg-slate-50"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}