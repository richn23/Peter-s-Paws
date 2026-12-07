import { Suspense } from "react";
import { ConcernForm } from "@/components/forms/concern-form";
import { Loading } from "@/components/load-state";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <ConcernForm />
    </Suspense>
  );
}
