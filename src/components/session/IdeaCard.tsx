"use client";

import { MessageCircle } from "lucide-react";
import VoteButtons from "@/components/ui/VoteButtons";
import { formatNumber, score as calcScore, timeAgo } from "@/lib/format";
import type { Idea, VoteValue } from "@/lib/types";

export default function IdeaCard({
  idea,
  mine,
  onOpen,
  onVote,
}: {
  idea: Idea;
  mine: boolean;
  onOpen: () => void;
  onVote: (value: VoteValue) => void;
}) {
  const s = calcScore(idea.likes, idea.dislikes);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => e.key === "Enter" && onOpen()}
      className="w-full cursor-pointer rounded-2xl border border-slate-200/80 bg-white p-3 text-start shadow-sm transition active:scale-[0.99]"
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="line-clamp-1 text-[15px] font-extrabold leading-6 text-slate-800">
            {idea.title}
          </div>
          {idea.description && (
            <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-slate-500">
              {idea.description}
            </p>
          )}
        </div>
        <span
          className={`shrink-0 rounded-xl px-2 py-1 text-xs font-black tabular-nums ${
            s > 0
              ? "bg-emerald-50 text-emerald-600"
              : s < 0
                ? "bg-rose-50 text-rose-600"
                : "bg-slate-100 text-slate-500"
          }`}
        >
          {s > 0 ? "+" : ""}
          {formatNumber(s)}
        </span>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5 text-[11px] text-slate-400">
          <span className="flex items-center gap-1">
            <MessageCircle size={13} />
            {formatNumber(idea.commentsCount)}
          </span>
          <span>·</span>
          <span className="max-w-24 truncate font-semibold text-slate-500">
            {mine ? "أنت" : idea.authorName}
          </span>
          <span>·</span>
          <span className="shrink-0">{timeAgo(idea.createdAt)}</span>
        </div>
        <VoteButtons
          size="sm"
          likes={idea.likes}
          dislikes={idea.dislikes}
          myVote={idea.myVote}
          onVote={onVote}
        />
      </div>
    </div>
  );
}
