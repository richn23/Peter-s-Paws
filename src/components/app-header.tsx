import Link from "next/link";
import { JasmineVine, PawLogo } from "@/components/garden-art";

type Props = {
  title: string;
  subtitle?: string;
  /** Show the paw logo next to the title (used on the Map home screen). */
  logo?: boolean;
  children?: React.ReactNode;
};

// The dark green header at the top of the main screens:
// title, About link and the notification bell.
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
          <button
            type="button"
            aria-label="Notifications"
            className="relative flex size-11 items-center justify-center rounded-full bg-jasmine/15 text-jasmine"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9a6 6 0 0 1 12 0c0 6 2 8 2 8H4s2-2 2-8" />
              <path d="M10 20a2 2 0 0 0 4 0" />
            </svg>
          </button>
        </div>
      </div>

      {children && <div className="relative">{children}</div>}
    </header>
  );
}
