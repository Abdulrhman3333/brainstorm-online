"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { toast } from "@/lib/toast";

export default function IdeaFormModal({
  initial,
  onClose,
  onSubmit,
}: {
  initial: { title: string; description: string } | null;
  onClose: () => void;
  onSubmit: (title: string, description: string) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (busy || !title.trim()) return;
    setBusy(true);
    try {
      await onSubmit(title.trim(), description.trim());
    } catch (err) {
      toast(err instanceof Error ? err.message : "حدث خطأ، حاول مجددًا");
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={busy ? () => undefined : onClose}
      title={initial ? "تعديل الفكرة" : "فكرة جديدة"}
    >
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={200}
        autoFocus
        placeholder="عنوان الفكرة"
        className="mb-3 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-base font-bold outline-none focus:border-indigo-400 focus:bg-white"
      />
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        maxLength={4000}
        rows={5}
        placeholder="وصف مختصر للفكرة (اختياري) — يمكن للمهتمين فتح الفكرة لقراءة الوصف كاملًا والتعليق عليها"
        className="mb-4 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base leading-7 outline-none focus:border-indigo-400 focus:bg-white"
      />
      <div className="flex gap-2">
        <button
          onClick={onClose}
          disabled={busy}
          className="h-12 flex-1 rounded-xl bg-slate-100 text-base font-bold text-slate-600 active:scale-[0.98] disabled:opacity-50"
        >
          إلغاء
        </button>
        <button
          onClick={submit}
          disabled={busy || !title.trim()}
          className="flex h-12 flex-[2] items-center justify-center gap-2 rounded-xl bg-indigo-600 text-base font-extrabold text-white transition active:scale-[0.98] disabled:opacity-50"
        >
          {busy && <Loader2 size={18} className="animate-spin" />}
          {initial ? "حفظ التعديلات" : "نشر الفكرة"}
        </button>
      </div>
    </Modal>
  );
}
