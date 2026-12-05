"use client";

import { forwardRef, ButtonHTMLAttributes } from "react";

interface BrutalistButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "destructive" | "ghost" | "outline";
  size?: "default" | "sm" | "lg";
  loading?: boolean;
}

export const BrutalistButton = forwardRef<HTMLButtonElement, BrutalistButtonProps>(
  (
    {
      variant = "primary",
      size = "default",
      loading = false,
      disabled,
      children,
      className = "",
      ...props
    },
    ref,
  ) => {
    const baseClasses =
      "brutalist-press brutalist-button font-display font-bold uppercase tracking-wide transition-all duration-100 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2";

    const variantClasses = {
      primary: "",
      destructive: "brutalist-button-destructive",
      ghost: "brutalist-button-ghost",
      outline: "brutalist-button-outline",
    };

    const sizeClasses = {
      sm: "!h-10 !px-3 !text-sm !min-w-0",
      default: "!h-12 !px-5 !text-base",
      lg: "!h-14 !px-7 !text-lg",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        {...props}
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <span className="brutalist-spinner w-4 h-4" aria-hidden="true" />
            <span>{children || "Loading..."}</span>
          </span>
        ) : (
          children
        )}
      </button>
    );
  },
);

BrutalistButton.displayName = "BrutalistButton";