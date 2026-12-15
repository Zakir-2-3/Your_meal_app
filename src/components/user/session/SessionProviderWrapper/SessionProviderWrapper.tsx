"use client";

import { SessionProvider } from "next-auth/react";

import { useSyncNextAuthUser } from "@/hooks/auth/useSyncNextAuthUser";

function SyncAuthUserWithRedux() {
  useSyncNextAuthUser();
  return null;
}

export default function SessionProviderWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider refetchInterval={60 * 30} refetchOnWindowFocus={false}>
      <SyncAuthUserWithRedux />
      {children}
    </SessionProvider>
  );
}
