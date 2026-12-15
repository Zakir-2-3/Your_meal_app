import { Suspense } from "react";

import HomeClientWrapper from "@/components/home/HomeClientWrapper";

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeClientWrapper />
    </Suspense>
  );
}
