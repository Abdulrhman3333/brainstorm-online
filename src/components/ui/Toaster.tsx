"use client";

import { useEffect, useState } from "react";

type ToastItem = { id: number; message: string };

export default function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    const handler = (e: Event) => {
      const message = (e as CustomEvent<string>).detail;
      const id = Date.now() + Math.random();
      setItems((prev) => [...prev.slice(-2), { id, message }]);
      setTimeout(() => {
        setItems((prev) => prev.filter((t) => t.id !== id));
      }, 2400);
    };
    window.addEventListener("bs-toast", handler);
    return () => window.removeEventListener("bs-toast", handler);
  }, []);

  if (items.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[100] flex flex-col items-center gap-2 px-4">
      {items.map((t) => (
        <div
          key={t.id}
          className="animate-pop-in rounded-full bg-slate-900/90 px-4 py-2 text-sm font-semibold text-white shadow-lg"
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
