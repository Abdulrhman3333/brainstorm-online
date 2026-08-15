"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";

export default function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
      <div
        className="animate-fade-in absolute inset-0 bg-slate-900/50"
        onClick={onClose}
      />
      <div className="animate-sheet-in relative flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-md sm:rounded-3xl">
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <h3 className="text-base font-extrabold text-slate-900">{title}</h3>
          <button
            onClick={onClose}
            aria-label="إغلاق"
            className="grid size-8 place-items-center rounded-full bg-slate-100 text-slate-500 active:scale-95"
          >
            <X size={16} />
          </button>
        </div>
        <div className="no-scrollbar overflow-y-auto px-5 pb-5 pb-safe">
          {children}
        </div>
      </div>
    </div>
  );
}
