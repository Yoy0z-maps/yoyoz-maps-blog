"use client";
import { useRef, useState, type PointerEvent, type MouseEvent } from "react";

/** Pointer gestures shared by touch, pen and mouse; horizontal native scrolling stays available. */
export function useSwipe(
  direction: "up" | "down",
  onSwipe: () => void,
  threshold = 64,
) {
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const moved = useRef(false);
  const [distance, setDistance] = useState(0);
  const signedDistance = (e: PointerEvent<HTMLElement>) =>
    start.current
      ? (e.clientY - start.current.y) * (direction === "up" ? -1 : 1)
      : 0;
  return {
    distance,
    handlers: {
      onPointerDown(e: PointerEvent<HTMLElement>) {
        if (!e.isPrimary || e.button !== 0) return;
        start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
        moved.current = false;
      },
      onPointerMove(e: PointerEvent<HTMLElement>) {
        if (!start.current || start.current.id !== e.pointerId) return;
        const dy = signedDistance(e);
        if (dy > 8 && dy > Math.abs(e.clientX - start.current.x)) {
          moved.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          setDistance(dy);
        }
      },
      onPointerUp(e: PointerEvent<HTMLElement>) {
        if (!start.current || start.current.id !== e.pointerId) return;
        const complete = moved.current && signedDistance(e) >= threshold;
        start.current = null;
        setDistance(0);
        if (e.currentTarget.hasPointerCapture(e.pointerId))
          e.currentTarget.releasePointerCapture(e.pointerId);
        if (complete) onSwipe();
      },
      onPointerCancel() {
        start.current = null;
        setDistance(0);
      },
      onLostPointerCapture() {
        start.current = null;
        setDistance(0);
      },
      onClickCapture(e: MouseEvent<HTMLElement>) {
        if (moved.current && e.detail !== 0) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
    },
  };
}
