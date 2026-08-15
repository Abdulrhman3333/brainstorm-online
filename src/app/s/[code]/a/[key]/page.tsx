"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { setAdminKey } from "@/lib/identity";

export default function AdminCapturePage() {
  const router = useRouter();
  const { code, key } = useParams<{ code: string; key: string }>();

  useEffect(() => {
    if (code && key) {
      const upper = code.toUpperCase();
      setAdminKey(upper, key);
      router.replace(`/s/${upper}`);
    }
  }, [code, key, router]);

  return (
    <main className="flex min-h-dvh items-center justify-center">
      <Loader2 size={28} className="animate-spin text-indigo-500" />
    </main>
  );
}
