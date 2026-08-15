"use client";

import { useState } from "react";
import {
  Loader2,
  Pencil,
  Send,
  Trash2,
  X,
} from "lucide-react";
import VoteButtons from "@/components/ui/VoteButtons";
import { formatNumber, score as calcScore, timeAgo } from "@/lib/format";
import { toast } from "@/lib/toast";
import type { Comment, Idea, VoteValue } from "@/lib/types";

function CommentItem({
  comment,
  mine,
  isAdmin,
  onVote,
  onEdit,
  onDelete,
}: {
  comment: Comment;
  mine: boolean;
  isAdmin: boolean;
  onVote: (value: VoteValue) => void;
  onEdit: (text: string) => Promise<void>;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(comment.body);
  const [busy, setBusy] = useState(false);

  async function save() {
    if (busy || !text.trim()) return;
    setBusy(true);
    try {
      await onEdit(text.trim());
      setEditing(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="border-b border-slate-100 py-3 last:border-0">
      <div className="flex items-center gap-2">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-indigo-100 text-[11px] font-black text-indigo-700">
          {(mine ? "أنت" : comment.authorName).trim().charAt(0) || "؟"}
        </span>
        <span className="truncate text-xs font-extrabold text-slate-700">
          {mine ? "أنت" : comment.authorName}
        </span>
        <span className="shrink-0 text-[11px] text-slate-400">
          {timeAgo(comment.createdAt)}
          {comment.updatedAt > comment.createdAt && " · عُدّل"}
        </span>
        <div className="ms-auto flex shrink-0 gap-1">
          {mine && !editing && (
            <button
              onClick={() => {
                setText(comment.body);
                setEditing(true);
              }}
              aria-label="تعديل التعليق"
              className="grid size-7 place-items-center rounded-lg bg-slate-100 text-slate-500 active:scale-95"
            >
              <Pencil size={13} />
            </button>
          )}
          {(mine || isAdmin) && (
            <button
              onClick={onDelete}
              aria-label="حذف التعليق"
              className="grid size-7 place-items-center rounded-lg bg-rose-50 text-rose-500 active:scale-95"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>

      {editing ? (
        <div className="mt-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            maxLength={2000}
            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm leading-6 outline-none focus:border-indigo-400 focus:bg-white"
          />
          <div className="mt-1.5 flex gap-2">
            <button
              onClick={() => setEditing(false)}
              className="h-9 flex-1 rounded-lg bg-slate-100 text-sm font-bold text-slate-600"
            >
              إلغاء
            </button>
            <button
              onClick={save}
              disabled={busy || !text.trim()}
              className="flex h-9 flex-[2] items-center justify-center gap-1.5 rounded-lg bg-indigo-600 text-sm font-extrabold text-white disabled:opacity-50"
            >
              {busy && <Loader2 size={14} className="animate-spin" />}
              حفظ
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-slate-700">
          {comment.body}
        </p>
      )}

      <div className="mt-1.5">
        <VoteButtons
          size="sm"
          likes={comment.likes}
          dislikes={comment.dislikes}
          myVote={comment.myVote}
          onVote={onVote}
        />
      </div>
    </div>
  );
}

export default function IdeaDetailSheet({
  idea,
  comments,
  myUserId,
  isAdmin,
  onClose,
  onEdit,
  onDelete,
  onVote,
  onComment,
  onEditComment,
  onDeleteComment,
  onVoteComment,
}: {
  idea: Idea;
  comments: Comment[];
  myUserId: string;
  isAdmin: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onVote: (value: VoteValue) => void;
  onComment: (text: string) => Promise<void>;
  onEditComment: (commentId: string, text: string) => Promise<void>;
  onDeleteComment: (commentId: string) => void;
  onVoteComment: (commentId: string, value: VoteValue) => void;
}) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const s = calcScore(idea.likes, idea.dislikes);

  async function send() {
    if (sending || !text.trim()) return;
    setSending(true);
    try {
      await onComment(text.trim());
      setText("");
    } catch (err) {
      toast(err instanceof Error ? err.message : "حدث خطأ");
    } finally {
      setSending(false);
    }
  }

  const mine = idea.createdBy === myUserId;

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex flex-col bg-slate-50">
      <header className="pt-safe sticky top-0 z-10 flex h-14 items-center gap-1 border-b border-slate-200 bg-white/95 px-2 backdrop-blur">
        <button
          onClick={onClose}
          aria-label="رجوع"
          className="grid size-10 place-items-center rounded-xl text-slate-500 active:scale-95"
        >
          <X size={22} />
        </button>
        <div className="min-w-0 flex-1 truncate text-center text-sm font-bold text-slate-400">
          {formatNumber(idea.commentsCount)} تعليق
        </div>
        <div className="flex items-center gap-1">
          {mine && (
            <button
              onClick={onEdit}
              aria-label="تعديل الفكرة"
              className="grid size-10 place-items-center rounded-xl text-slate-500 active:scale-95"
            >
              <Pencil size={18} />
            </button>
          )}
          {(mine || isAdmin) && (
            <button
              onClick={onDelete}
              aria-label="حذف الفكرة"
              className="grid size-10 place-items-center rounded-xl text-rose-500 active:scale-95"
            >
              <Trash2 size={18} />
            </button>
          )}
        </div>
      </header>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pt-4">
        <h2 className="text-lg font-black leading-8 text-slate-900">
          {idea.title}
        </h2>
        <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-400">
          <span className="font-bold text-slate-500">
            {mine ? "أنت" : idea.authorName}
          </span>
          <span>·</span>
          <span>{timeAgo(idea.createdAt)}</span>
          {idea.updatedAt > idea.createdAt && (
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-400">
              عُدّلت
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm">
          <span className="text-xs font-bold text-slate-500">
            التقييم العام:{" "}
            <span
              className={`text-sm font-black tabular-nums ${
                s > 0 ? "text-emerald-600" : s < 0 ? "text-rose-600" : "text-slate-500"
              }`}
            >
              {s > 0 ? "+" : ""}
              {formatNumber(s)}
            </span>
          </span>
          <VoteButtons
            size="md"
            likes={idea.likes}
            dislikes={idea.dislikes}
            myVote={idea.myVote}
            onVote={onVote}
          />
        </div>

        <div className="mt-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <h3 className="mb-1 text-xs font-extrabold text-slate-400">الوصف</h3>
          {idea.description ? (
            <p className="whitespace-pre-wrap text-[15px] leading-7 text-slate-700">
              {idea.description}
            </p>
          ) : (
            <p className="text-sm text-slate-300">لا يوجد وصف لهذه الفكرة</p>
          )}
        </div>

        <div className="mt-4 mb-4 rounded-2xl border border-slate-200/80 bg-white px-4 shadow-sm">
          <h3 className="border-b border-slate-100 py-3 text-sm font-extrabold text-slate-800">
            التعليقات ({formatNumber(comments.length)})
          </h3>
          {comments.length === 0 ? (
            <p className="py-4 text-center text-sm text-slate-400">
              لا توجد تعليقات بعد — كن أول من يعزز هذه الفكرة أو يستوضحها
            </p>
          ) : (
            comments.map((c) => (
              <CommentItem
                key={c.id}
                comment={c}
                mine={c.createdBy === myUserId}
                isAdmin={isAdmin}
                onVote={(v) => onVoteComment(c.id, v)}
                onEdit={async (t) => onEditComment(c.id, t)}
                onDelete={() => onDeleteComment(c.id)}
              />
            ))
          )}
        </div>
      </div>

      <div className="pb-safe sticky bottom-0 border-t border-slate-200 bg-white p-3">
        <div className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            maxLength={2000}
            placeholder="اكتب تعليقًا لتطوير الفكرة..."
            className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 text-base outline-none focus:border-indigo-400 focus:bg-white"
          />
          <button
            onClick={send}
            disabled={sending || !text.trim()}
            aria-label="إرسال"
            className="grid size-11 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white transition active:scale-95 disabled:opacity-40"
          >
            {sending ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Send size={18} className="-scale-x-100" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
