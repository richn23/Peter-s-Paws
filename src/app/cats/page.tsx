import { Suspense } from "react";
import { CatsSearch } from "@/components/cats-search";
import { Loading } from "@/components/load-state";

export default function CatsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <CatsSearch />
    </Suspense>
  );
}
