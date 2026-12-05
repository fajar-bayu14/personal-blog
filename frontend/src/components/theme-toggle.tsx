"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Button as NbButton } from "@/components/public/nb-ui";

export function ThemeToggle({ neubrutalism = false }: { neubrutalism?: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const Btn = neubrutalism ? NbButton : Button;

  if (!mounted) {
    return (
      <Btn
        variant="outline"
        size="icon"
        aria-label="Toggle theme"
        className={neubrutalism ? "h-11 w-11" : "h-9 w-9"}
        disabled
      >
        <Sun className="h-4 w-4" />
      </Btn>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <Btn
      variant="outline"
      size="icon"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={neubrutalism ? "h-11 w-11" : "h-9 w-9"}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Btn>
  );
}
