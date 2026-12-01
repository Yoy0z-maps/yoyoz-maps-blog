import type { DragEvent } from "react";

export const DND_TYPE = "application/x-yoy0z-nodes";

export type DragData = { ids: string[]; source: "desktop" | "files" };

export function writeDrag(e: DragEvent, data: DragData) {
  e.dataTransfer.setData(DND_TYPE, JSON.stringify(data));
  e.dataTransfer.effectAllowed = "move";
}

export function readDrag(e: DragEvent): DragData | null {
  e.preventDefault();
  try {
    const raw = e.dataTransfer.getData(DND_TYPE);
    if (!raw) return null;
    const data = JSON.parse(raw) as DragData;
    return Array.isArray(data.ids) ? data : null;
  } catch {
    return null;
  }
}

export const hasDrag = (e: DragEvent) => e.dataTransfer.types.includes(DND_TYPE);
