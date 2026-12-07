import { AppHeader } from "@/components/app-header";
import { ComingSoon } from "@/components/coming-soon";

export default function AddPage() {
  return (
    <>
      <AppHeader title="Add" subtitle="What would you like to share?" />
      <ComingSoon title="Coming soon">
        Register a sighting, share a moment, report a concern or register a cat.
      </ComingSoon>
    </>
  );
}
