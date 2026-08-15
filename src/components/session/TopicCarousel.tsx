"use client";

import { useEffect, useRef } from "react";
import type { Topic } from "@/lib/types";

export default function TopicCarousel({
  topics,
  activeIdx,
  onChange,
  renderPanel,
}: {
  topics: Topic[];
  activeIdx: number;
  onChange: (idx: number) => void;
  renderPanel: (topic: Topic, idx: number) => React.ReactNode;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  // Sync external index changes (chevrons / overview) into scroll position
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || topics.length === 0) return;
    const w = el.clientWidth;
    if (w === 0) return;
    const target = -Math.min(activeIdx, topics.length - 1) * w;
    if (Math.abs(el.scrollLeft - target) > 4) {
      el.scrollTo({ left: target, behavior: "smooth" });
    }
  }, [activeIdx, topics.length]);

  // Keep position correct on resize / rotation
  useEffect(() => {
    const onResize = () => {
      const el = scrollerRef.current;
      if (!el || el.clientWidth === 0) return;
      el.scrollLeft = -activeIdx * el.clientWidth;
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeIdx]);

  function handleScroll() {
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const el = scrollerRef.current;
      if (!el || el.clientWidth === 0) return;
      const idx = Math.min(
        Math.max(Math.round(Math.abs(el.scrollLeft) / el.clientWidth), 0),
        Math.max(topics.length - 1, 0)
      );
      if (idx !== activeIdx) onChange(idx);
    });
  }

  return (
    <div
      ref={scrollerRef}
      onScroll={handleScroll}
      className="no-scrollbar h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden"
    >
      <div className="flex h-full">
        {topics.map((topic, idx) => (
          <div
            key={topic.id}
            className="no-scrollbar h-full w-full shrink-0 snap-start overflow-y-auto"
          >
            {renderPanel(topic, idx)}
          </div>
        ))}
      </div>
    </div>
  );
}
