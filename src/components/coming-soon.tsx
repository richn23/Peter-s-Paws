import { Jasmine } from "@/components/garden-art";

// A gentle placeholder for screens that are built in later steps.
export function ComingSoon({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mx-4 mt-6 flex flex-col items-center gap-3 rounded-[18px] border border-line bg-white px-6 py-10 text-center shadow-[0_2px_8px_rgba(31,77,51,.08)]">
      <span className="flex size-14 items-center justify-center rounded-full bg-forest">
        <Jasmine size={30} />
      </span>
      <h2 className="font-script text-[26px] font-bold leading-tight text-forest">{title}</h2>
      <p className="max-w-xs text-[15px] leading-relaxed text-moss">{children}</p>
    </section>
  );
}
