import { ChildGate } from "@/components/ChildGate";
import { ChildShell } from "@/components/ChildShell";
import { VoiceActivityProvider } from "@/lib/motion";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ChildGate>
      <VoiceActivityProvider>
        <ChildShell>{children}</ChildShell>
      </VoiceActivityProvider>
    </ChildGate>
  );
}
