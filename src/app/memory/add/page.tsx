import { Suspense } from "react";
import { MemorialForm } from "@/components/forms/memorial-form";
import { Loading } from "@/components/load-state";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <MemorialForm />
    </Suspense>
  );
}
