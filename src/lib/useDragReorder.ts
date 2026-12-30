import { useRef, useState } from 'react';
import type { DragEvent } from 'react';

// Minimal HTML5 drag-and-drop reordering for a flat list. Works alongside
// explicit move-up/move-down buttons, which remain the accessible fallback
// for anyone who can't (or doesn't want to) drag.
export function useDragReorder<T>(items: T[], setItems: (next: T[]) => void) {
  const dragFrom = useRef<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  function onDragStart(index: number) {
    dragFrom.current = index;
  }
  function onDragOver(index: number, e: DragEvent) {
    e.preventDefault();
    setOverIndex(index);
  }
  function onDragLeave(index: number) {
    setOverIndex((cur) => (cur === index ? null : cur));
  }
  function onDrop(index: number, e: DragEvent) {
    e.preventDefault();
    setOverIndex(null);
    const from = dragFrom.current;
    dragFrom.current = null;
    if (from === null || from === index) return;
    const next = items.slice();
    const [moved] = next.splice(from, 1);
    next.splice(index, 0, moved);
    setItems(next);
  }

  return { onDragStart, onDragOver, onDragLeave, onDrop, overIndex };
}
