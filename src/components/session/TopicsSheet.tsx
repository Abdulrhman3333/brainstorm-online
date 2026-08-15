"use client";

import { useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { formatNumber } from "@/lib/format";
import { toast } from "@/lib/toast";
import type { Topic } from "@/lib/types";

export default function TopicsSheet({
  topics,
  activeIdx,
  isAdmin,
  onClose,
  onPick,
  onAdd,
  onDelete,
}: {
  topics: Topic[];
  activeIdx: number;
  isAdmin: boolean;
  onClose: () => void;
  onPick: (idx: number) => void;
  onAdd: (title: string) => Promise<void>;
  onDelete: (topic: Topic) => void;
}) {
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);

  async function add() {
    const t = title.trim();
    if (!t || busy) return;
    setBusy(true);
    try {
      await onAdd(t);
      setTitle("");
    } catch (err) {
      toast(err instanceof Error ? err.message : "حدث خطأ، حاول مجددًا");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open onClose={onClose} title="كل المواضيع">
      <ul className="mb-4 space-y-2">
        {topics.map((topic, idx) => (
          <li key={topic.id}>
            <div
              className={`flex items-center gap-3 rounded-2xl border p-3 transition ${
                idx === activeIdx
                  ? "border-indigo-300 bg-indigo-50"
                  : "border-slate-200 bg-white"
              }`}
            >
              <button
                onClick={() => onPick(idx)}
                className="flex min-w-0 flex-1 items-center gap-3 text-start"
              >
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-xl text-xs font-black ${
                    idx === activeIdx
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {formatNumber(idx + 1)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-extrabold text-slate-800">
                    {topic.title}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {formatNumber(topic.ideasCount)} فكرة
                  </span>
                </span>
              </button>
              {isAdmin && (
                <button
                  onClick={() => onDelete(topic)}
                  aria-label={`حذف موضوع ${topic.title}`}
                  className="grid size-9 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-500 active:scale-95"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          </li>
        ))}
        {topics.length === 0 && (
          <li className="rounded-2xl bg-slate-50 p-4 text-center text-sm text-slate-400">
            لا توجد مواضيع بعد — أضف أول موضوع أدناه
          </li>
        )}
      </ul>

      <div className="flex gap-2 border-t border-slate-100 pt-4">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
          placeholder="عنوان موضوع جديد"
          className="h-12 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 text-base outline-none focus:border-indigo-400 focus:bg-white"
        />
        <button
          onClick={add}
          disabled={busy || !title.trim()}
          aria-label="إضافة موضوع"
          className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white transition active:scale-95 disabled:opacity-50"
        >
          {busy ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Plus size={20} />
          )}
        </button>
      </div>
    </Modal>
  );
}
