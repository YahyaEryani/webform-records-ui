import { useEffect } from "react";
import "./Modal.css";

type ModalProps = {
  isOpen: boolean;
  /** Optional Arabic title shown in the modal header */
  titleAr?: string;
  /** Called when user clicks backdrop, close button, or presses Escape */
  onClose: () => void;
  children: React.ReactNode;
};

export default function Modal({ isOpen, titleAr, onClose, children }: ModalProps) {
  // Close on Escape while modal is open
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Unmount completely when closed (keeps DOM clean)
  if (!isOpen) return null;

  const ariaLabel = titleAr || "نافذة";
  const showHeader = Boolean(titleAr); // keep header only if there's a title

  return (
    <div className="msyModal" role="dialog" aria-modal="true" aria-label={ariaLabel}>
      {/* Backdrop (click to close) */}
      <button
        className="msyModal__backdrop"
        type="button"
        onClick={onClose}
        aria-label="إغلاق"
      />

      <div className="msyModal__panel" dir="rtl">
        {showHeader && (
          <div className="msyModal__header">
            <div className="msyModal__title">{titleAr}</div>

            <button
              className="msyModal__close"
              type="button"
              onClick={onClose}
              aria-label="إغلاق النافذة"
            >
              ✕
            </button>
          </div>
        )}

        <div className="msyModal__body">{children}</div>
      </div>
    </div>
  );
}