import Link from "next/link";
import { Bell } from "@/components/bell";
import { JasmineVine, PawLogo } from "@/components/garden-art";

type Props = {
  title: string;
  subtitle?: string;
  /** Show the paw logo next to the title (used on the Map home screen). */
  logo?: boolean;
  children?: React.ReactNode;
};

// The dark green header at the top of the main screens:
// title, About link, Settings and the notification bell.
export function AppHeader({ title, subtitle, logo = false, children }: Props) {
  return (
    <header className="relative z-10 flex flex-col gap-3 overflow-hidden rounded-b-[26px] bg-forest px-4 pb-4 pt-[calc(16px+env(safe-area-inset-top))] shadow-[0_4px_14px_rgba(20,50,30,.3)]">
      <JasmineVine className="pointer-events-none absolute -right-3.5 top-2 opacity-55" />

      <div className="relative flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {logo && <PawLogo />}
          <div className="flex flex-col gap-0.5">
            <h1 className="font-script text-[30px] font-bold leading-none text-jasmine">{title}</h1>
            {subtitle && <span className="text-[13px] italic text-mint">{subtitle}</span>}
          </div>
        </div>

        <div className="flex items-center gap-0.5">
          <Link href="/about" className="px-1.5 py-3 text-[13px] font-semibold text-jasmine no-underline">
            About
          </Link>
          <Link href="/settings" aria-label="Settings" className="flex size-11 items-center justify-center rounded-full text-jasmine">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
            </svg>
          </Link>
          <Bell />
        </div>
      </div>

      {children && <div className="relative">{children}</div>}
    </header>
  );
}
