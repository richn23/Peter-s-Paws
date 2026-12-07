import { Suspense } from "react";
import { SightingForm } from "@/components/forms/sighting-form";
import { Loading } from "@/components/load-state";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <SightingForm />
    </Suspense>
  );
}
