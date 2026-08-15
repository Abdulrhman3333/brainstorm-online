"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  LayoutGrid,
  Lightbulb,
  Loader2,
  Plus,
  Share2,
  WifiOff,
} from "lucide-react";
import Link from "next/link";
import IdeaCard from "./IdeaCard";
import IdeaDetailSheet from "./IdeaDetailSheet";
import IdeaFormModal from "./IdeaFormModal";
import NicknameModal from "./NicknameModal";
import ShareModal from "./ShareModal";
import TopicCarousel from "./TopicCarousel";
import TopicsSheet from "./TopicsSheet";
import * as api from "@/lib/api";
import { formatNumber } from "@/lib/format";
import {
  getAdminKey,
  getNickname,
  getUserId,
  setNickname as persistNickname,
} from "@/lib/identity";
import { toast } from "@/lib/toast";
import type { Idea, IdeaSort, Snapshot, VoteValue } from "@/lib/types";

export default function SessionView({ code }: { code: string }) {
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [connError, setConnError] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [sort, setSort] = useState<IdeaSort>("top");
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [nicknameOpen, setNicknameOpen] = useState(false);
  const [detailIdeaId, setDetailIdeaId] = useState<string | null>(null);
  const [ideaForm, setIdeaForm] = useState<{
    open: boolean;
    topicId: string | null;
    ideaId: string | null;
    initial: { title: string; description: string } | null;
  }>({ open: false, topicId: null, ideaId: null, initial: null });

  const snapRef = useRef<Snapshot | null>(null);
  const userId = useMemo(() => getUserId(), []);
  const [isAdmin] = useState(() => getAdminKey(code) !== null);
  const [nickname, setNicknameState] = useState(() => getNickname() ?? "");

  const applySnap = useCallback((s: Snapshot) => {
    snapRef.current = s;
    setSnap(s);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const { changed, snapshot } = await api.getSnapshot(
        code,
        snapRef.current?.v ?? 0
      );
      if (changed && snapshot) applySnap(snapshot);
      setConnError(false);
    } catch (err) {
      if (err instanceof api.ApiError && err.status === 404) {
        setNotFound(true);
      } else {
        setConnError(true);
      }
    }
  }, [code, applySnap]);

  // Initial load + polling every 3s (paused when tab is hidden)
  useEffect(() => {
    refresh();
    const timer = setInterval(() => {
      if (!document.hidden) refresh();
    }, 3000);
    const onVisible = () => {
      if (!document.hidden) refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  // Deferred first-time setup: nickname prompt + share dialog (?share=1).
  // setState runs inside a timeout callback (post-hydration) on purpose.
  useEffect(() => {
    const t = setTimeout(() => {
      if (!getNickname()) setNicknameOpen(true);
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("share") === "1" && getAdminKey(code) !== null) {
        setShareOpen(true);
      }
    }, 80);
    return () => clearTimeout(t);
  }, [code]);

  // Keep the active topic index in range (topics may be deleted by the admin)
  const effectiveIdx = snap
    ? Math.min(activeIdx, Math.max(0, snap.topics.length - 1))
    : 0;

  const guard = useCallback(
    async (fn: () => Promise<void>, successMsg?: string) => {
      try {
        await fn();
        await refresh();
        if (successMsg) toast(successMsg);
      } catch (err) {
        toast(err instanceof Error ? err.message : "حدث خطأ، حاول مجددًا");
      }
    },
    [refresh]
  );

  const castVote = useCallback(
    (kind: "idea" | "comment", id: string, value: VoteValue) => {
      const prev = snapRef.current;
      if (prev) {
        const key = kind === "idea" ? "ideas" : "comments";
        const list = prev[key].map((x) => {
          if (x.id !== id) return x;
          const v0 = x.myVote;
          return {
            ...x,
            likes: x.likes + (value === 1 ? 1 : 0) - (v0 === 1 ? 1 : 0),
            dislikes: x.dislikes + (value === -1 ? 1 : 0) - (v0 === -1 ? 1 : 0),
            myVote: value,
          };
        });
        applySnap({ ...prev, [key]: list } as Snapshot);
      }
      const call =
        kind === "idea"
          ? api.voteIdea(code, id, value)
          : api.voteComment(code, id, value);
      call.then(refresh).catch(refresh);
    },
    [code, applySnap, refresh]
  );

  const topic = snap?.topics[effectiveIdx] ?? null;
  const hasTopics = (snap?.topics.length ?? 0) > 0;

  const detailIdea = useMemo(
    () =>
      snap && detailIdeaId
        ? (snap.ideas.find((i) => i.id === detailIdeaId) ?? null)
        : null,
    [snap, detailIdeaId]
  );
  const detailComments = useMemo(
    () =>
      snap && detailIdea
        ? snap.comments.filter((c) => c.ideaId === detailIdea.id)
        : [],
    [snap, detailIdea]
  );

  if (notFound) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center px-6 text-center">
        <CircleAlert size={48} className="text-slate-300" />
        <h1 className="mt-4 text-lg font-extrabold text-slate-800">
          الجلسة غير موجودة
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          تأكد من صحة الرابط، أو ربما تم حذف الجلسة.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white"
        >
          العودة للصفحة الرئيسية
        </Link>
      </main>
    );
  }

  if (!snap) {
    return (
      <main className="flex min-h-dvh items-center justify-center">
        <Loader2 size={28} className="animate-spin text-indigo-500" />
      </main>
    );
  }

  return (
    <main className="mx-auto flex h-dvh w-full max-w-md flex-col overflow-hidden bg-slate-50">
      <header className="pt-safe sticky top-0 z-40 shrink-0 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="flex h-14 items-center gap-1.5 px-3">
          <button
            onClick={() => setShareOpen(true)}
            aria-label="مشاركة"
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600 active:scale-95"
          >
            <Share2 size={18} />
          </button>
          <div className="min-w-0 flex-1 text-center">
            <div className="truncate text-sm font-extrabold text-slate-800">
              {snap.session.title}
            </div>
            <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
              {isAdmin && (
                <span className="rounded-md bg-amber-100 px-1.5 font-black text-amber-700">
                  مسؤول
                </span>
              )}
              <span dir="ltr" className="font-mono">
                {code}
              </span>
            </div>
          </div>
          <button
            onClick={() => setOverviewOpen(true)}
            aria-label="كل المواضيع"
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600 active:scale-95"
          >
            <LayoutGrid size={18} />
          </button>
          <button
            onClick={() => setNicknameOpen(true)}
            aria-label="تغيير الاسم"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-violet-600 text-sm font-black text-white active:scale-95"
          >
            {(nickname || "؟").charAt(0)}
          </button>
        </div>
      </header>

      {connError && (
        <div className="flex shrink-0 items-center justify-center gap-2 bg-amber-50 py-1.5 text-[11px] font-bold text-amber-700">
          <WifiOff size={12} />
          ضعيف الاتصال — جارٍ إعادة المحاولة...
        </div>
      )}

      <div className="flex shrink-0 items-center gap-1 border-b border-slate-100 bg-white px-2 py-2">
        <button
          onClick={() => setActiveIdx(Math.max(0, effectiveIdx - 1))}
          disabled={effectiveIdx === 0}
          aria-label="الموضوع السابق"
          className="grid size-9 place-items-center rounded-xl bg-slate-100 text-slate-600 active:scale-95 disabled:opacity-30"
        >
          <ChevronRight size={18} />
        </button>
        <div className="min-w-0 flex-1 text-center">
          <div className="truncate text-[15px] font-extrabold text-slate-800">
            {topic ? topic.title : "لا مواضيع بعد"}
          </div>
          {hasTopics && (
            <div className="text-[11px] text-slate-400 tabular-nums">
              {formatNumber(effectiveIdx + 1)} /{" "}
              {formatNumber(snap.topics.length)} ·{" "}
              {formatNumber(topic?.ideasCount ?? 0)} فكرة
            </div>
          )}
        </div>
        <button
          onClick={() =>
            setActiveIdx(Math.min(snap.topics.length - 1, effectiveIdx + 1))
          }
          disabled={effectiveIdx >= snap.topics.length - 1}
          aria-label="الموضوع التالي"
          className="grid size-9 place-items-center rounded-xl bg-slate-100 text-slate-600 active:scale-95 disabled:opacity-30"
        >
          <ChevronLeft size={18} />
        </button>
      </div>

      <div className="relative min-h-0 flex-1">
        {hasTopics ? (
          <TopicCarousel
            topics={snap.topics}
            activeIdx={effectiveIdx}
            onChange={setActiveIdx}
            renderPanel={(t) => (
              <div className="px-3 pt-3 pb-32">
                <IdeaList
                  ideas={snap.ideas.filter((i) => i.topicId === t.id)}
                  sort={sort}
                  onSortChange={setSort}
                  userId={userId}
                  onOpen={(id) => setDetailIdeaId(id)}
                  onVote={(id, v) => castVote("idea", id, v)}
                  onAdd={() =>
                    setIdeaForm({
                      open: true,
                      topicId: t.id,
                      ideaId: null,
                      initial: null,
                    })
                  }
                />
              </div>
            )}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center px-8 text-center">
            <div className="grid size-20 place-items-center rounded-3xl bg-indigo-50">
              <LayoutGrid size={36} className="text-indigo-400" />
            </div>
            <h2 className="mt-5 text-base font-extrabold text-slate-800">
              لا توجد مواضيع بعد
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-slate-500">
              المواضيع هي المحاور التي تتوزع عليها الأفكار. أضف أول موضوع لتبدأ
              الجلسة.
            </p>
            <button
              onClick={() => setOverviewOpen(true)}
              className="mt-5 flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white active:scale-95"
            >
              <Plus size={17} />
              أضف أول موضوع
            </button>
          </div>
        )}

        {hasTopics && topic && (
          <button
            onClick={() =>
              setIdeaForm({
                open: true,
                topicId: topic.id,
                ideaId: null,
                initial: null,
              })
            }
            className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-indigo-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-indigo-600/30 transition active:scale-95"
          >
            <Plus size={18} />
            فكرة جديدة
          </button>
        )}
      </div>

      {nicknameOpen && (
        <NicknameModal
          current={nickname}
          onClose={() => setNicknameOpen(false)}
          onSave={(name) => {
            const firstTime = nickname === "";
            persistNickname(name);
            setNicknameState(name);
            setNicknameOpen(false);
            if (firstTime) toast(`أهلًا ${name}! ابدأ بإضافة فكرتك`);
          }}
        />
      )}

      <ShareModal
        open={shareOpen}
        code={code}
        onClose={() => setShareOpen(false)}
      />

      {overviewOpen && (
        <TopicsSheet
          topics={snap.topics}
          activeIdx={effectiveIdx}
          isAdmin={isAdmin}
          onClose={() => setOverviewOpen(false)}
          onPick={(idx) => {
            setActiveIdx(idx);
            setOverviewOpen(false);
          }}
          onAdd={(title) =>
            guard(() => api.createTopic(code, title), "أُضيف الموضوع")
          }
          onDelete={(t) => {
            if (
              window.confirm(
                `حذف الموضوع «${t.title}» وكل الأفكار والتعليقات داخله؟`
              )
            ) {
              void guard(() => api.deleteTopic(code, t.id), "تم حذف الموضوع");
            }
          }}
        />
      )}

      {ideaForm.open && (
        <IdeaFormModal
          initial={ideaForm.initial}
          onClose={() =>
            setIdeaForm({ open: false, topicId: null, ideaId: null, initial: null })
          }
          onSubmit={async (title, description) => {
            try {
              if (ideaForm.ideaId) {
                await api.updateIdea(code, ideaForm.ideaId, title, description);
                toast("تم حفظ التعديلات");
              } else if (ideaForm.topicId) {
                await api.createIdea(code, ideaForm.topicId, title, description);
                toast("نُشرت فكرتك");
              }
              setIdeaForm({
                open: false,
                topicId: null,
                ideaId: null,
                initial: null,
              });
            } finally {
              await refresh();
            }
          }}
        />
      )}

      {detailIdea && (
        <IdeaDetailSheet
          idea={detailIdea}
          comments={detailComments}
          myUserId={userId}
          isAdmin={isAdmin}
          onClose={() => setDetailIdeaId(null)}
          onEdit={() =>
            setIdeaForm({
              open: true,
              topicId: detailIdea.topicId,
              ideaId: detailIdea.id,
              initial: {
                title: detailIdea.title,
                description: detailIdea.description,
              },
            })
          }
          onDelete={() => {
            if (window.confirm("حذف هذه الفكرة وكل تعليقاتها؟")) {
              setDetailIdeaId(null);
              void guard(() => api.deleteIdea(code, detailIdea.id), "تم الحذف");
            }
          }}
          onVote={(v) => castVote("idea", detailIdea.id, v)}
          onComment={async (text) => {
            await api.addComment(code, detailIdea.id, text);
            await refresh();
          }}
          onEditComment={async (commentId, text) => {
            await api.updateComment(code, commentId, text);
            await refresh();
          }}
          onDeleteComment={(commentId) => {
            if (window.confirm("حذف هذا التعليق؟")) {
              void guard(() => api.deleteComment(code, commentId), "تم الحذف");
            }
          }}
          onVoteComment={(commentId, v) => castVote("comment", commentId, v)}
        />
      )}
    </main>
  );
}

function IdeaList({
  ideas,
  sort,
  onSortChange,
  userId,
  onOpen,
  onVote,
  onAdd,
}: {
  ideas: Idea[];
  sort: IdeaSort;
  onSortChange: (s: IdeaSort) => void;
  userId: string;
  onOpen: (id: string) => void;
  onVote: (id: string, value: VoteValue) => void;
  onAdd: () => void;
}) {
  const sorted = useMemo(() => {
    const list = [...ideas];
    list.sort((a, b) => {
      if (sort === "new") return b.createdAt - a.createdAt;
      const sa = a.likes - a.dislikes;
      const sb = b.likes - b.dislikes;
      return sb !== sa ? sb - sa : b.createdAt - a.createdAt;
    });
    return list;
  }, [ideas, sort]);

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <span className="text-xs font-bold text-slate-400">
          {formatNumber(ideas.length)} فكرة
        </span>
        <div className="flex gap-1 rounded-full bg-slate-100 p-0.5">
          <SortChip
            active={sort === "top"}
            label="الأكثر تأييدًا"
            onClick={() => onSortChange("top")}
          />
          <SortChip
            active={sort === "new"}
            label="الأحدث"
            onClick={() => onSortChange("new")}
          />
        </div>
      </div>

      {sorted.length === 0 ? (
        <EmptyTopic onAdd={onAdd} />
      ) : (
        <div className="space-y-2.5">
          {sorted.map((idea) => (
            <IdeaCard
              key={idea.id}
              idea={idea}
              mine={idea.createdBy === userId}
              onOpen={() => onOpen(idea.id)}
              onVote={(v) => onVote(idea.id, v)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SortChip({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-[11px] font-extrabold transition ${
        active ? "bg-white text-indigo-700 shadow-sm" : "text-slate-400"
      }`}
    >
      {label}
    </button>
  );
}

function EmptyTopic({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center pt-14 text-center">
      <div className="grid size-16 place-items-center rounded-2xl bg-indigo-50">
        <Lightbulb size={28} className="text-indigo-400" />
      </div>
      <h3 className="mt-4 text-sm font-extrabold text-slate-700">
        لا توجد أفكار في هذا الموضوع بعد
      </h3>
      <p className="mt-1 text-xs leading-5 text-slate-400">
        كن أول من يضيف فكرة — اضغط الزر بالأسفل
      </p>
      <button
        onClick={onAdd}
        className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-extrabold text-white active:scale-95"
      >
        + أضف فكرة
      </button>
    </div>
  );
}
