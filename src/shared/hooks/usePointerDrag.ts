import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

export interface DragPosition {
  x: number;
  y: number;
}

/** Clamps normalized [0, 1] stage coordinates within a safe margin. */
export function clampNormalized(x: number, y: number, margin = 0.08): DragPosition {
  return {
    x: Math.min(1 - margin, Math.max(margin, x)),
    y: Math.min(1 - margin, Math.max(margin, y)),
  };
}

/** Tracks touch/mouse/Apple Pencil drag deltas using Pointer Events and setPointerCapture. */
export function usePointerDrag({
  onDragStart,
  onDragMove,
  onDragEnd,
}: {
  onDragStart?: (clientX: number, clientY: number) => void;
  onDragMove?: (clientX: number, clientY: number) => void;
  onDragEnd?: (clientX: number, clientY: number) => void;
} = {}) {
  const [offset, setOffset] = useState<DragPosition>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const startRef = useRef<{ pointerId: number; x: number; y: number } | null>(null);

  const resetDrag = () => {
    startRef.current = null;
    setIsDragging(false);
    setOffset({ x: 0, y: 0 });
  };

  const handlers = {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      e.currentTarget.setPointerCapture?.(e.pointerId);
      startRef.current = { pointerId: e.pointerId, x: e.clientX, y: e.clientY };
      setIsDragging(true);
      onDragStart?.(e.clientX, e.clientY);
    },
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
      if (!startRef.current || startRef.current.pointerId !== e.pointerId) return;
      setOffset({
        x: e.clientX - startRef.current.x,
        y: e.clientY - startRef.current.y,
      });
      onDragMove?.(e.clientX, e.clientY);
    },
    onPointerUp: (e: ReactPointerEvent<HTMLElement>) => {
      if (!startRef.current || startRef.current.pointerId !== e.pointerId) return;
      resetDrag();
      onDragEnd?.(e.clientX, e.clientY);
    },
    onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => {
      if (!startRef.current || startRef.current.pointerId !== e.pointerId) return;
      resetDrag();
    },
  };

  return { offset, isDragging, handlers };
}
