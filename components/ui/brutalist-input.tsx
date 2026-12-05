"use client";

import { forwardRef, InputHTMLAttributes, LabelHTMLAttributes } from "react";

interface BrutalistInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  labelClassName?: string;
  icon?: React.ReactNode;
  error?: string;
  helperText?: string;
}

export const BrutalistInput = forwardRef<HTMLInputElement, BrutalistInputProps>(
  (
    {
      label,
      labelClassName = "block text-sm font-bold font-display text-ink mb-2 uppercase tracking-wide",
      icon,
      error,
      helperText,
      className = "",
      id,
      disabled,
      required,
      ...props
    },
    ref,
  ) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={inputId} className={labelClassName}>
            {label}
            {required && <span className="text-secondary ml-1" aria-hidden="true">*</span>}
          </label>
        )}
        <div className="relative">
           {icon && (
             <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-ink">
               {icon}
             </div>
           )}
          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            required={required}
             className={`
               brutalist-input
               ${icon ? "pl-12" : ""}
               ${error ? "border-secondary bg-secondary" : ""}
               ${disabled ? "opacity-60 cursor-not-allowed" : ""}
               ${className}
             `}
            aria-invalid={error ? "true" : "false"}
            aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
            {...props}
          />
        </div>
        {error && (
          <p id={`${inputId}-error`} className="text-sm font-body text-secondary" role="alert">
            {error}
          </p>
        )}
         {helperText && !error && (
           <p id={`${inputId}-helper`} className="text-sm font-body text-ink">
             {helperText}
           </p>
         )}
      </div>
    );
  },
);

BrutalistInput.displayName = "BrutalistInput";