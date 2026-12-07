import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { ComingSoon } from "@/components/coming-soon";

export default function AboutPage() {
  return (
    <>
      <AppHeader title="About" subtitle="Why Peter Paws exists" />
      <ComingSoon title="Peter's story">
        Peter, known as Spotty, will open this page. Then why the app exists and how it works.
      </ComingSoon>
      <p className="mt-6 text-center">
        <Link href="/settings" className="font-semibold text-leaf">
          Settings
        </Link>
      </p>
    </>
  );
}
