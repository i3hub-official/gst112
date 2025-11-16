"use client";

import Link from "next/link";
import { ThemeToggle } from "./ui/theme-toggle";
import { useState } from "react";

export default function Header() {
  const [logoSrc, setLogoSrc] = useState("/mouau_logo.webp");

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card backdrop-blur shadow-sm">
      <div className="w-full px-4 sm:px-6 lg:px-12 py-4 flex justify-between items-center">
        {/* Logo + Title */}
        <Link
          href="/"
          className="flex items-center gap-3 hover:opacity-80 transition-opacity"
        >
          <div className="p-2 border-2 rounded-xl border-primary bg-primary/20">
            <img
              src={logoSrc}
              alt="MOUAU Logo"
              className="h-6 w-6 sm:h-7 sm:w-7 object-contain"
              onError={() =>
                setLogoSrc("https://placehold.co/40x40/1d9d21/fff600?text=M")
              }
            />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-foreground">
              MOUAU - GST 112
            </h1>
            <p className="text-xs sm:block text-muted-foreground">
              Nigerian People and Culture
            </p>
          </div>
        </Link>

        {/* Navigation / Actions */}
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            href="/auth/signin"
            className="px-4 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            Sign In
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
