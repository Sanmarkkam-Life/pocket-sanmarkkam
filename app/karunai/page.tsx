"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Header from "@/components/Header";
import KarunaiChat from "@/lib/karunai-shared/KarunaiChat";

// The chat itself is shared with the KarunAI app: edit it only in 14 KarunAI/karunai-app/shared/karunai, then sync.
function Chat() {
  // came from "Ask KarunAI about this passage": pre-fill, the reader sends it
  const about = useSearchParams().get("about");
  const initial = about ? `About this passage, ${about}\n\nWhat does it mean, and how can I live it?` : "";
  return <KarunaiChat app="pocket" showHeader={false} initialInput={initial} />;
}

export default function Page() {
  return (
    <div className="flex flex-col" style={{ height: "calc(100dvh - 3.9rem - env(safe-area-inset-bottom))" }}>
      <Header title="KarunAI" sub="A guide to Vallalar's teachings" />
      <div className="mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col">
        <Suspense>
          <Chat />
        </Suspense>
      </div>
    </div>
  );
}
