import { Suspense } from "react";
import { MapHome } from "@/components/map/map-home";

export default function MapPage() {
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-sage" />}>
      <MapHome />
    </Suspense>
  );
}
