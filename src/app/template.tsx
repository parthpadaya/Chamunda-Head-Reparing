import type { ReactNode } from "react";

/** Route wrapper keeping SSR and mobile content immediately visible without opacity:0 locks. */
export default function Template({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
