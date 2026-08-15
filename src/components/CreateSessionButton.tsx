"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { createSession } from "@/lib/api";
import { setAdminKey } from "@/lib/identity";
import { toast } from "@/lib/toast";

export default function CreateSessionButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleCreate() {
    if (busy) return;
    setBusy(true);
    try {
      const { code, adminKey } = await createSession(title.trim());
      setAdminKey(code, adminKey);
      router.push(`/s/${code}?share=1`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "حدث خطأ، حاول مجددًا");
      setBusy(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-6 py-4 text-lg font-extrabold text-indigo-700 shadow-xl shadow-indigo-900/30 transition active:scale-[0.98]"
      >
        <Plus size={22} />
        أنشئ جلسة جديدة
      </button>

      <Modal
        open={open}
        onClose={busy ? () => undefined : () => setOpen(false)}
        title="جلسة جديدة"
      >
        <p className="mb-3 text-sm leading-6 text-slate-500">
          أدخل عنوانًا للجلسة (اختياري)، وستحصل على رابط لمشاركته مع الأعضاء.
        </p>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={100}
          placeholder="مثال: أفكار لرحلة نهاية الأسبوع"
          className="mb-4 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-base outline-none focus:border-indigo-400 focus:bg-white"
        />
        <button
          onClick={handleCreate}
          disabled={busy}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-base font-extrabold text-white transition active:scale-[0.98] disabled:opacity-60"
        >
          {busy && <Loader2 size={18} className="animate-spin" />}
          {busy ? "جارٍ الإنشاء..." : "إنشاء الجلسة"}
        </button>
      </Modal>
    </>
  );
}
