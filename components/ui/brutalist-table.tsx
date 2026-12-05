"use client";

import { HTMLAttributes, forwardRef, ReactNode } from "react";
import { BrutalistBadge } from "./brutalist-badge";

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T, index: number) => ReactNode;
  className?: string;
  headerClassName?: string;
}

interface BrutalistTableProps<T> extends HTMLAttributes<HTMLTableElement> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  emptyMessage?: string;
  emptyIcon?: ReactNode;
  rowClassName?: (row: T, index: number) => string;
  onRowClick?: (row: T) => void;
}

export function BrutalistTable<T>({
  columns,
  data,
  keyExtractor,
  emptyMessage = "No data found",
  emptyIcon,
  rowClassName,
  onRowClick,
  className = "",
  ...props
}: BrutalistTableProps<T>) {
  if (data.length === 0) {
    return (
      <div className="p-12 text-center">
         {emptyIcon && (
           <div className="w-12 h-12 mx-auto text-ink mb-4">{emptyIcon}</div>
         )}
        <h3 className="text-lg font-bold font-display text-ink mb-2">{emptyMessage}</h3>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full {...props}" {...props}>
        <thead>
          <tr className="border-b-3 border-ink">
            {columns.map((column) => (
              <th
                key={column.key}
                className={`text-left py-4 px-6 font-bold font-display text-sm uppercase tracking-wider text-ink ${column.headerClassName || ""}`}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
             <tr
               key={keyExtractor(row)}
               className={`border-b border-ink hover:bg-primary transition-colors ${rowClassName?.(row, index) || ""} ${onRowClick ? "cursor-pointer" : ""}`}
               onClick={() => onRowClick?.(row)}
             >
              {columns.map((column) => (
                <td key={column.key} className={`py-4 px-6 ${column.className || ""}`}>
                  {column.render ? column.render(row, index) : String(row[column.key as keyof T] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}