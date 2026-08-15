"use client";

import { ThumbsDown, ThumbsUp } from "lucide-react";
import { formatNumber } from "@/lib/format";
import type { VoteValue } from "@/lib/types";

export default function VoteButtons({
  likes,
  dislikes,
  myVote,
  size = "sm",
  onVote,
}: {
  likes: number;
  dislikes: number;
  myVote: number;
  size?: "sm" | "md";
  onVote: (value: VoteValue) => void;
}) {
  const isSm = size === "sm";
  const btn = isSm
    ? "h-7 gap-1 px-2 text-[11px]"
    : "h-9 gap-1.5 px-3.5 text-sm";
  const icon = isSm ? 13 : 17;

  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={(e) => {
          e.stopPropagation();
          onVote(myVote === 1 ? 0 : 1);
        }}
        aria-label="أعجبني"
        className={`flex items-center rounded-full font-bold transition active:scale-95 ${btn} ${
          myVote === 1
            ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-300"
            : "bg-slate-100 text-slate-500"
        }`}
      >
        <ThumbsUp size={icon} />
        {formatNumber(likes)}
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onVote(myVote === -1 ? 0 : -1);
        }}
        aria-label="لم يعجبني"
        className={`flex items-center rounded-full font-bold transition active:scale-95 ${btn} ${
          myVote === -1
            ? "bg-rose-100 text-rose-600 ring-1 ring-rose-300"
            : "bg-slate-100 text-slate-500"
        }`}
      >
        <ThumbsDown size={icon} />
        {formatNumber(dislikes)}
      </button>
    </div>
  );
}
