"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Menu, Plus, X } from "lucide-react";
import { contactMailtoHref } from "@/lib/contact";
import type { Category } from "@/types/market";

const nav = [
  ["Directory", "/companies"],
  ["Weekly brief", "/weekly"],
  ["Trends", "/trends"],
  ["Office map", "/research"],
  ["Jobs", "/jobs"],
];
const extras = [
  ["Categories", "/categories"],
  ["News", "/feed"],
  ["Ask Atlas", "/ask"],
  ["My profile", "/profile"],
  ["Methodology", "/trends#method"],
  ["Contact", contactMailtoHref],
];
function Brand() {
  return (
    <Link className="brand" href="/" aria-label="AI Atlas NYC home">
      <svg
        width="37"
        height="37"
        viewBox="0 0 40 40"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <circle cx="20" cy="20" r="18" />
        <ellipse cx="20" cy="20" rx="9" ry="18" />
        <path d="M2 20h36M5 10.5q15 4 30 0M5 29.5q15-4 30 0M20 2v36" />
        <circle
          cx="28"
          cy="12"
          r="5.6"
          fill="#f34a22"
          stroke="#fff"
          strokeWidth="1.4"
        />
      </svg>
      AI Atlas NYC
    </Link>
  );
}
export function AppShell({
  children,
  rightPanel,
}: {
  children: ReactNode;
  rightPanel?: ReactNode;
  search?: string;
  onSearchChange?: (v: string) => void;
  activeCategory?: Category | "all";
  onCategorySelect?: (v: Category) => void;
}) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <div className="publication">
      <header
        className="mast"
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
      >
        <div className="wrap">
          <Brand />
          <nav
            aria-label="Main navigation"
            id="main-nav"
            className={open ? "expanded" : ""}
          >
            {nav.map(([name, url]) => (
              <Link
                key={url}
                onClick={() => setOpen(false)}
                href={url}
                aria-current={
                  path.startsWith(url) || (path === "/" && url === "/companies")
                    ? "page"
                    : undefined
                }
              >
                {name}
              </Link>
            ))}
            <Link href="/profile" className="phone-only">
              My profile
            </Link>
          </nav>
          <Link href="/submit" className="suggest">
            <Plus size={16} />
            Submit company
          </Link>
          <button
            type="button"
            className="phone-only burger"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="main-nav"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <div
        className={
          rightPanel
            ? "mx-auto grid max-w-7xl md:grid-cols-[minmax(0,1fr)_360px]"
            : ""
        }
      >
        {children}
        {rightPanel}
      </div>
      <footer className="end">
        <div className="wrap">
          <Brand />
          <nav aria-label="More links">
            {extras.map(([name, url]) => (
              <Link key={name} href={url}>
                {name}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
