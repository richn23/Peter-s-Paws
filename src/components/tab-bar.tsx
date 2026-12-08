"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { openAddSheet } from "@/components/add-sheet";

const iconProps = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const tabs = [
  {
    href: "/",
    label: "Map",
    icon: (
      <svg {...iconProps}>
        <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z" />
        <path d="M9 4v14M15 6v14" />
      </svg>
    ),
  },
  {
    href: "/feed",
    label: "Feed",
    icon: (
      <svg {...iconProps}>
        <rect x="4" y="4" width="16" height="16" rx="3" />
        <path d="M8 9h8M8 13h8M8 17h5" />
      </svg>
    ),
  },
  { href: "/add", label: "Add", icon: null },
  {
    href: "/cats",
    label: "Cats",
    icon: (
      <svg {...iconProps}>
        <path d="M5 4l4 4h6l4-4v9a7 7 0 0 1-14 0z" />
        <path d="M9.5 13h.01M14.5 13h.01" />
      </svg>
    ),
  },
  {
    href: "/memory",
    label: "Memory",
    icon: (
      <svg {...iconProps}>
        <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
      </svg>
    ),
  },
];

// The bottom tabs: Map, Feed, +, Cats, Memory.
export function TabBar() {
  return <TabBarView pathname={usePathname()} />;
}

/** The tabs themselves. Shown with no tab highlighted while a page is still loading. */
export function TabBarView({ pathname }: { pathname: string }) {
  // Forms have their own Save bar at the bottom, so the tabs step aside.
  if (pathname.startsWith("/add/") || pathname === "/memory/add") return null;
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-jasmine pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex h-[76px] max-w-md items-start justify-around px-1.5 pt-2">
        {tabs.map((tab) => {
          const active = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);

          if (tab.href === "/add") {
            return (
              <button
                key={tab.href}
                type="button"
                onClick={openAddSheet}
                aria-label="Add: I've seen a cat, a cat is hurt, share a moment, or ask for help"
                className="flex w-16 justify-center"
              >
                <span className="-mt-[22px] flex size-14 items-center justify-center rounded-full border-4 border-jasmine bg-leaf text-jasmine shadow-[0_4px_12px_rgba(20,50,30,.3)]">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              </button>
            );
          }

          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 w-16 flex-col items-center gap-[3px] text-[11px] no-underline ${
                active ? "font-bold text-leaf" : "font-medium text-moss"
              }`}
            >
              {tab.icon}
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
