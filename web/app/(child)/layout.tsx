import { ChildGate } from "@/components/ChildGate";
import { ChildShell } from "@/components/ChildShell";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <ChildGate><ChildShell>{children}</ChildShell></ChildGate>;
}
