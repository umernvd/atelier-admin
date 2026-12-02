"use client";

import { HTMLAttributes, forwardRef } from "react";

interface BrutalistBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "primary" | "destructive" | "ink" | "default";
}

export const BrutalistBadge = forwardRef<HTMLSpanElement, BrutalistBadgeProps>(
  ({ variant = "default", className = "", children, ...props }, ref) => {
    const variantClasses = {
      primary: "brutalist-badge brutalist-badge-primary",
      destructive: "brutalist-badge brutalist-badge-destructive",
      ink: "brutalist-badge brutalist-badge-ink",
      default: "brutalist-badge brutalist-badge-ink",
    };

    return (
      <span
        ref={ref}
        className={`${variantClasses[variant]} ${className}`}
        {...props}
      >
        {children}
      </span>
    );
  },
);

BrutalistBadge.displayName = "BrutalistBadge";