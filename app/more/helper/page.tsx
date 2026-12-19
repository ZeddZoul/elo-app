"use client";

import { useEffect, useRef, useState } from "react";
import { PageTitle, useResetOnLeave } from "@/components/ui";
import { answer, Question } from "@/lib/helper";
import { useApp } from "@/lib/store";
import { T } from "@/lib/text";

const QUESTIONS: Question[] = ["goal", "restock", "slow", "profit"];

export default function HelperPage() {
  const { state, now } = useApp();
  const [chat, setChat] = useState<{ id: number; question: Question; reply: string }[]>([]);
  const end = useRef<HTMLDivElement>(null);
  useResetOnLeave(() => setChat([]));

  useEffect(() => {
    if (chat.length > 0) end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chat.length]);

  const ask = (question: Question) => setChat((c) => [...c, { id: c.length, question, reply: answer(question, state, now) }]);

  return (
    <div className="flex flex-1 flex-col gap-4">
      <PageTitle back="/more">{T.helper.title}</PageTitle>

      <div className="flex flex-1 flex-col gap-3" aria-live="polite">
        <p className="max-w-[85%] self-start rounded-3xl rounded-bl-md bg-mist px-4 py-3">{T.helper.intro}</p>
        {chat.map((turn) => (
          <div key={turn.id} className="flex flex-col gap-3">
            <p className="max-w-[85%] animate-rise self-end rounded-3xl rounded-br-md bg-blue px-4 py-3 font-semibold text-navy">
              <span className="sr-only">{T.helper.you}: </span>
              {T.helper.questions[turn.question]}
            </p>
            <p className="max-w-[90%] animate-rise self-start rounded-3xl rounded-bl-md bg-mist px-4 py-3 text-[17px] leading-relaxed">{turn.reply}</p>
          </div>
        ))}
        <div ref={end} />
      </div>

      <div className="sticky bottom-[calc(4.25rem+env(safe-area-inset-bottom))] -mx-4 grid grid-cols-2 gap-2 border-t border-line bg-white px-4 py-3">
        {QUESTIONS.map((question) => (
          <button key={question} onClick={() => ask(question)} className="min-h-14 rounded-2xl border-2 border-blue-line bg-blue-soft px-3 text-left font-bold leading-tight active:bg-blue-line">
            {T.helper.questions[question]}
          </button>
        ))}
      </div>
    </div>
  );
}
