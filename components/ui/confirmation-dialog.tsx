"use client";

import { AlertTriangle, X } from "lucide-react";
import { BrutalistModal } from "./brutalist-modal";
import { BrutalistButton } from "./brutalist-button";

interface ConfirmationDialogProps {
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

export default function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmVariant = "primary",
  loading = false,
}: ConfirmationDialogProps) {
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
        <div className="flex items-start gap-4 p-4 border-2 border-ink bg-canvas/50">
          <div className="w-10 h-10 border-3 border-ink flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-ink" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-body text-ink">{message}</p>
            <p className="text-xs font-body text-ink/60 mt-2">
              This action will be recorded in the audit log
            </p>
            {confirmVariant === "destructive" && (
              <p className="text-xs font-body text-secondary mt-2">
                This is a destructive action and cannot be undone
              </p>
            )}
          </div>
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