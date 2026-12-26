"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Palette, Check } from "@/components/ui/icons/pixel";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { THEMES } from "@/lib/constants";

const GAP = 8;

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);
  const [dropdownPosition, setDropdownPosition] = React.useState<{ top: number; right: number } | null>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('[data-theme-selector]')) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      // Keeps Escape from also closing the menu this button sits in.
      event.stopPropagation();
      setIsOpen(false);
      buttonRef.current?.focus();
    };

    if (isOpen) {
      document.addEventListener('click', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('click', handleClickOutside);
        document.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen]);

  React.useLayoutEffect(() => {
    if (!isOpen) return;

    const updatePosition = () => {
      if (!buttonRef.current || !listRef.current) return;
      const button = buttonRef.current.getBoundingClientRect();
      const list = listRef.current.getBoundingClientRect();
      const below = button.bottom + GAP;
      const isRoomBelow = below + list.height + GAP <= window.innerHeight;
      const viewportWidth = document.documentElement.clientWidth;

      setDropdownPosition({
        top: isRoomBelow ? below : Math.max(GAP, button.top - GAP - list.height),
        right: Math.max(GAP, Math.min(viewportWidth - button.right, viewportWidth - list.width - GAP)),
      });
    };

    updatePosition();
    listRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen]);

  if (!mounted) {
    return (
      <Button variant="outline" size="sm" className="w-9 h-9 p-0 border-primary/20 hover:border-primary/40 hover:bg-primary/10" aria-label="Select theme">
        <Palette className="h-4 w-4" />
      </Button>
    );
  }

  const dropdown = isOpen && (
    <div
      ref={listRef}
      className="fixed w-48 rounded-lg border border-border bg-popover shadow-lg z-[60] max-h-[calc(100dvh-1rem)] overflow-y-auto"
      style={{
        top: `${dropdownPosition?.top ?? 0}px`,
        right: `${dropdownPosition?.right ?? 0}px`
      }}
      data-theme-selector
    >
      <div className="p-2 space-y-1">
        {THEMES.map((t) => (
          <button
            key={t.value}
            onClick={(e) => {
              e.stopPropagation();
              setTheme(t.value);
              setIsOpen(false);
              buttonRef.current?.focus();
            }}
            aria-pressed={theme === t.value}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent/50 transition-colors text-left"
          >
            <div
              className="w-4 h-4 rounded-full border border-border/50"
              style={{ backgroundColor: t.color }}
            />
            <span className="flex-1 text-sm font-450 text-foreground">
              {t.label}
            </span>
            {theme === t.value && (
              <Check className="h-4 w-4 text-primary" />
            )}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <div className="relative" data-theme-selector>
        <Button
          ref={buttonRef}
          variant="outline"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          className="w-9 h-9 p-0 border-primary/20 hover:border-primary/40 hover:bg-primary/10 transition-all duration-300"
          aria-label="Select theme"
          aria-expanded={isOpen}
        >
          <Palette className="h-4 w-4 text-primary" />
        </Button>
      </div>

      {isOpen && createPortal(dropdown, document.body)}
    </>
  );
}