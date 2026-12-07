import { Suspense } from "react";
import { MomentForm } from "@/components/forms/moment-form";
import { Loading } from "@/components/load-state";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <MomentForm />
    </Suspense>
  );
}
