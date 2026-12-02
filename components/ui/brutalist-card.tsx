"use client";

import { HTMLAttributes, forwardRef } from "react";

interface BrutalistCardProps extends HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
  bordered?: boolean;
  shadowed?: boolean;
}

export const BrutalistCard = forwardRef<HTMLDivElement, BrutalistCardProps>(
  (
    {
      padded = true,
      bordered = true,
      shadowed = true,
      className = "",
      children,
      ...props
    },
    ref,
  ) => {
    const baseClasses = "bg-canvas";

    const modifierClasses = [
      padded && "p-6",
      bordered && "border-3 border-ink",
      shadowed && "shadow-[4px_4px_0_0_#000]",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div ref={ref} className={`${baseClasses} ${modifierClasses} ${className}`} {...props}>
        {children}
      </div>
    );
  },
);

BrutalistCard.displayName = "BrutalistCard";