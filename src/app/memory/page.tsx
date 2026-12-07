import { AppHeader } from "@/components/app-header";
import { ComingSoon } from "@/components/coming-soon";

export default function MemoryPage() {
  return (
    <>
      <AppHeader title="Memory" subtitle="Cats we remember" />
      <ComingSoon title="Remembering Peter">
        Peter (Spotty) will be the first cat here, with a place for neighbours to add their memories.
      </ComingSoon>
    </>
  );
}
