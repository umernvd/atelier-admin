"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

interface UsersSearchProps {
  initialSearch?: string;
}

export default function UsersSearch({ initialSearch = "" }: UsersSearchProps) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    params.set("page", "1");
    router.push(`/admin/users?${params.toString()}`);
  };

  const handleClear = () => {
    setSearch("");
    router.push("/admin/users");
  };

  return (
    <form onSubmit={handleSearch} className="space-y-4">
      <label htmlFor="user-search" className="sr-only">
        Search users by email
      </label>
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <div className="absolute left-4 top-1/2 -translate-y-1/2">
            <Search className="w-5 h-5 text-ink" />
          </div>
          <input
            id="user-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by email..."
            className="w-full pl-12 pr-12 py-3 border-3 border-ink bg-canvas text-ink font-body placeholder:text-ink/40 focus:outline-none focus-ring-3 focus:ring-primary focus:ring-offset-2 focus:ring-offset-canvas brutalist-shadow"
          />
          {search && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-ink hover:text-ink brutalist-press"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={isSearching}
          className="brutalist-press brutalist-button !h-12 !px-6 shrink-0"
        >
          {isSearching ? "Searching..." : "Search"}
        </button>
      </div>
    </form>
  );
}