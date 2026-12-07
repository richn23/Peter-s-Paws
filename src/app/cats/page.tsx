import { AppHeader } from "@/components/app-header";
import { ComingSoon } from "@/components/coming-soon";

export default function CatsPage() {
  return (
    <>
      <AppHeader title="Cats" subtitle="Every cat in The Gardens" />
      <ComingSoon title="No cats yet">
        Search by name or AKA name, and browse every cat&apos;s face.
      </ComingSoon>
    </>
  );
}
