import { AppHeader } from "@/components/app-header";
import { ComingSoon } from "@/components/coming-soon";

export default function FeedPage() {
  return (
    <>
      <AppHeader title="Feed" subtitle="What is happening in The Gardens" />
      <ComingSoon title="Nothing shared yet">
        Sightings, moments and concerns from neighbours will appear here, newest first.
      </ComingSoon>
    </>
  );
}
