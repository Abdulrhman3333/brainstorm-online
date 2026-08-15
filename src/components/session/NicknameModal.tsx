"use client";

import { useState } from "react";
import { Dices, UserRound } from "lucide-react";
import Modal from "@/components/ui/Modal";

const NAMES = [
  "أبو محمد",
  "أم سارة",
  "الصقر",
  "الجوكر",
  "نورة",
  "خالد",
  "ليان",
  "عمر",
  "ريم",
  "سلطان",
  "دانة",
  "فهد",
];

export default function NicknameModal({
  current,
  onSave,
  onClose,
}: {
  current: string;
  onSave: (name: string) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(current);

  return (
    <Modal open onClose={onClose} title={current ? "تغيير الاسم" : "ما اسمك؟"}>
      <div className="mb-3 flex items-start gap-3 rounded-xl bg-indigo-50 p-3 text-[13px] leading-6 text-indigo-800">
        <UserRound size={18} className="mt-0.5 shrink-0" />
        سيظهر اسمك بجوار أفكارك وتعليقاتك. لا حاجة لتسجيل — الاسم يُحفظ في جهازك
        فقط.
      </div>
      <div className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={30}
          autoFocus={!current}
          placeholder="اكتب اسمك أو لقبك"
          className="h-12 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 text-base outline-none focus:border-indigo-400 focus:bg-white"
        />
        <button
          onClick={() =>
            setName(NAMES[Math.floor(Math.random() * NAMES.length)])
          }
          aria-label="اسم عشوائي"
          className="grid size-12 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-500 active:scale-95"
        >
          <Dices size={20} />
        </button>
      </div>
      <button
        onClick={() => {
          const n = name.trim();
          if (n) onSave(n.slice(0, 30));
        }}
        disabled={!name.trim()}
        className="mt-4 h-12 w-full rounded-xl bg-indigo-600 text-base font-extrabold text-white transition active:scale-[0.98] disabled:opacity-50"
      >
        {current ? "حفظ" : "متابعة"}
      </button>
    </Modal>
  );
}
