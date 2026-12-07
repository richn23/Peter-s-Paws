import Link from "next/link";
import { Jasmine } from "@/components/garden-art";

// The thank-you screen shown once the database has really saved something.
export function Saved({
  title,
  children,
  actions,
}: {
  title: string;
  children?: React.ReactNode;
  actions: { href: string; label: string; primary?: boolean }[];
}) {
  return (
    <main className="mx-4 mt-10 flex flex-col items-center gap-3 rounded-3xl border border-line bg-white px-6 py-10 text-center shadow-[0_2px_8px_rgba(31,77,51,.08)]">
      <span className="flex size-16 items-center justify-center rounded-full bg-forest">
        <Jasmine size={34} />
      </span>
      <h1 className="font-script text-[32px] font-bold leading-tight text-forest" role="status">
        {title}
      </h1>
      {children && <div className="max-w-xs text-[15px] leading-relaxed text-moss">{children}</div>}
      <div className="mt-3 flex w-full flex-col gap-2">
        {actions.map((a) => (
          <Link
            key={a.href + a.label}
            href={a.href}
            className={`flex h-12 items-center justify-center rounded-full px-5 font-semibold no-underline ${
              a.primary ? "bg-leaf text-jasmine" : "border-[1.5px] border-leaf text-leaf"
            }`}
          >
            {a.label}
          </Link>
        ))}
      </div>
    </main>
  );
}
