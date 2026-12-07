import { Suspense } from "react";
import { RegisterCatForm } from "@/components/forms/register-cat-form";
import { Loading } from "@/components/load-state";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <RegisterCatForm />
    </Suspense>
  );
}
