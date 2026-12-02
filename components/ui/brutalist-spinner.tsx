"use client";

export default function BrutalistSpinner({ className = "" }: { className?: string }) {
  return <div className={`brutalist-spinner ${className}`} aria-hidden="true" />;
}