import type { ReactNode } from "react";
import { LiveProvider } from "@/components/LiveProvider";
import { LiveShell } from "@/components/LiveShell";

export default function LiveLayout({ children }: { children: ReactNode }) {
  return (
    <LiveProvider>
      <LiveShell>{children}</LiveShell>
    </LiveProvider>
  );
}
