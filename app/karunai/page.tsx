"use client";

import Header from "@/components/Header";
import KarunaiChat from "@/lib/karunai-shared/KarunaiChat";

// The chat itself is shared with the KarunAI app: edit it only in 14 KarunAI/karunai-app/shared/karunai, then sync.
export default function Page() {
  return (
    <div className="flex flex-col" style={{ height: "calc(100dvh - 3.9rem - env(safe-area-inset-bottom))" }}>
      <Header title="KarunAI" sub="A guide to Vallalar's teachings" />
      <div className="mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col">
        <KarunaiChat app="pocket" showHeader={false} />
      </div>
    </div>
  );
}
