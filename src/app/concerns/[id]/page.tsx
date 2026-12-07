import { Suspense } from "react";
import { ConcernView } from "@/components/concern-view";
import { Loading } from "@/components/load-state";

export default function ConcernPage({ params }: PageProps<"/concerns/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <ConcernView params={params} />
    </Suspense>
  );
}
