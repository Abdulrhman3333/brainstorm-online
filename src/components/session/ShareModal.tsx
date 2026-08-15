"use client";

import { useState } from "react";
import { Check, Copy, Link2, Share2, ShieldAlert } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { copyText } from "@/lib/clipboard";
import { getAdminKey } from "@/lib/identity";
import { toast } from "@/lib/toast";

export default function ShareModal({
  open,
  code,
  onClose,
}: {
  open: boolean;
  code: string;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState<string | null>(null);

  // The modal is only ever opened by a user interaction (client-side),
  // so window is guaranteed to exist whenever we get past this guard.
  if (!open || typeof window === "undefined") return null;

  const origin = window.location.origin;
  const memberLink = `${origin}/s/${code}`;
  const adminKey = getAdminKey(code);
  const adminLink = adminKey ? `${origin}/s/${code}/a/${adminKey}` : null;

  async function copy(link: string, label: string) {
    const ok = await copyText(link);
    if (ok) {
      setCopied(label);
      setTimeout(() => setCopied(null), 1500);
    } else {
      toast("تعذر النسخ، انسخ الرابط يدويًا");
    }
  }

  async function nativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "انضم لجلسة العصف الذهني",
          url: memberLink,
        });
      } catch {
        // user cancelled
      }
    } else {
      copy(memberLink, "member");
    }
  }

  return (
    <Modal open onClose={onClose} title="مشاركة الجلسة">
      <div className="rounded-2xl border border-slate-200 p-3">
        <div className="mb-2 flex items-center gap-2 text-sm font-extrabold text-slate-800">
          <Link2 size={16} className="text-indigo-600" />
          رابط الأعضاء
        </div>
        <div className="flex items-center gap-2">
          <div
            className="min-w-0 flex-1 truncate rounded-xl bg-slate-100 px-3 py-2.5 text-xs text-slate-600"
            dir="ltr"
          >
            {memberLink}
          </div>
          <button
            onClick={() => copy(memberLink, "member")}
            aria-label="نسخ"
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white active:scale-95"
          >
            {copied === "member" ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>
        <button
          onClick={nativeShare}
          className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-indigo-50 text-sm font-bold text-indigo-700 active:scale-[0.98]"
        >
          <Share2 size={15} />
          مشاركة عبر التطبيقات
        </button>
      </div>

      {adminLink && (
        <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-3">
          <div className="mb-2 flex items-center gap-2 text-sm font-extrabold text-amber-800">
            <ShieldAlert size={16} />
            رابط المسؤول (لك فقط)
          </div>
          <p className="mb-2 text-[11px] leading-5 text-amber-700">
            هذا الرابط يمنح صلاحية حذف أي فكرة أو تعليق أو موضوع. احتفظ به لنفسك.
          </p>
          <div className="flex items-center gap-2">
            <div
              className="min-w-0 flex-1 truncate rounded-xl bg-white/70 px-3 py-2.5 text-xs text-slate-600"
              dir="ltr"
            >
              {adminLink}
            </div>
            <button
              onClick={() => copy(adminLink, "admin")}
              aria-label="نسخ"
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-500 text-white active:scale-95"
            >
              {copied === "admin" ? <Check size={16} /> : <Copy size={16} />}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
