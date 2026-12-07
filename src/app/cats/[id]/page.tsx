import { Suspense } from "react";
import { CatProfile } from "@/components/cat-profile";
import { Loading } from "@/components/load-state";

export default function CatPage({ params }: PageProps<"/cats/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <CatProfile params={params} />
    </Suspense>
  );
}
