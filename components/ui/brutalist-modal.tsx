"use client";

import { useEffect, useRef, Fragment } from "react";
import { createPortal } from "react-dom";
import { BrutalistButton } from "./brutalist-button";
import { X } from "lucide-react";

interface BrutalistModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  showCloseButton?: boolean;
}

export function BrutalistModal({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = "md",
  showCloseButton = true,
}: BrutalistModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  const sizeClasses = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  // Focus management
  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement;
      // Trap focus
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          onClose();
        }
        if (e.key === "Tab" && contentRef.current) {
          const focusableElements = contentRef.current.querySelectorAll<
            HTMLElement
          >(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
          );
          const firstElement = focusableElements[0];
          const lastElement = focusableElements[focusableElements.length - 1];

          if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement?.focus();
          } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement?.focus();
          }
        }
      };

      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";

      // Focus first focusable element
      setTimeout(() => {
        const focusable = contentRef.current?.querySelector<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        focusable?.focus();
      }, 0);

      return () => {
        document.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "";
        previousActiveElement.current?.focus();
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const modalContent = (
    <Fragment>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink z-50"
        style={{ opacity: 0.5 }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        className="fixed inset-0 z-50 flex min-h-full items-center justify-center p-4"
        onKeyDown={(e) => e.stopPropagation()}
      >
        <div
          ref={contentRef}
          className={`relative w-full ${sizeClasses[size]} brutalist-card !p-0 max-h-[90vh] overflow-hidden`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="border-b-3 border-ink p-6 sticky top-0 bg-canvas z-10 flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-xl font-black font-display text-ink">{title}</h2>
              {description && (
                <p className="text-sm text-ink mt-1 font-body">{description}</p>
              )}
            </div>
            {showCloseButton && (
                <button
                  onClick={onClose}
                  type="button"
                  className="w-10 h-10 border-3 border-ink bg-canvas flex items-center justify-center hover:bg-primary transition-colors brutalist-press"
                  aria-label="Close modal"
                >
                <X className="w-5 h-5 text-ink" />
              </button>
            )}
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
            {children}
          </div>
        </div>
      </div>
    </Fragment>
  );

  if (typeof window === "undefined") return null;

  return createPortal(modalContent, document.body);
}

interface BrutalistConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: "primary" | "destructive";
  loading?: boolean;
}

export function BrutalistConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmVariant = "primary",
  loading = false,
}: BrutalistConfirmDialogProps) {
  const handleConfirm = () => {
    if (!loading) {
      onConfirm();
    }
  };

  return (
    <BrutalistModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
    >
      <div className="space-y-6">
        <div className="p-4 border-2 border-ink bg-canvas">
          <p className="text-sm font-body text-ink">{message}</p>
        </div>
        <div className="flex items-center justify-end space-x-3 border-t-3 border-ink pt-6">
          <BrutalistButton
            variant="destructive"
            onClick={onClose}
            disabled={loading}
            size="default"
          >
            {cancelText}
          </BrutalistButton>
          <BrutalistButton
            variant={confirmVariant}
            onClick={handleConfirm}
            disabled={loading}
            size="default"
            loading={loading}
          >
            {confirmText}
          </BrutalistButton>
        </div>
      </div>
    </BrutalistModal>
  );
}