import { AppHeader } from "@/components/app-header";
import { ComingSoon } from "@/components/coming-soon";

export default function MapPage() {
  return (
    <>
      <AppHeader title="Peter Paws" subtitle="The Gardens" logo />
      <ComingSoon title="The map is coming">
        Soon you will see The Gardens here, with a little face for every cat at the spot they were last seen.
      </ComingSoon>
    </>
  );
}
