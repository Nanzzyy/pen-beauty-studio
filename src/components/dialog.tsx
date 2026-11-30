"use client";

import { useEffect, useId, useRef, type KeyboardEventHandler, type ReactNode } from "react";
import { X } from "lucide-react";
import { useEnterMotion } from "./motion";

export function Dialog({ label, closeLabel, onClose, onKeyDown, children }: {
  label: string;
  closeLabel: string;
  onClose: () => void;
  onKeyDown?: KeyboardEventHandler<HTMLDialogElement>;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const headingId = useId();
  useEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);
  useEnterMotion(panel, true);

  return (
    <dialog ref={ref} className="dialog-shell" aria-labelledby={headingId}
      onKeyDown={onKeyDown}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={panel} className="dialog-panel">
        <button type="button" className="icon-button dialog-close" aria-label={closeLabel} onClick={onClose}><X size={21} /></button>
        <h2 id={headingId}>{label}</h2>
        {children}
      </div>
    </dialog>
  );
}
