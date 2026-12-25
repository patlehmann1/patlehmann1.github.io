"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "@/components/ui/icons/pixel";
import { Button } from "@/components/ui/button";
import { MusicToggle } from "@/components/ui/music-toggle";
import { CommandPaletteTrigger } from "@/components/ui/command-palette";
import { usePathname } from "next/navigation";
import { useScrollToSection } from "@/hooks/useScrollToSection";
import { UI } from "@/lib/constants";
import { NavigationLogo } from "./navigation-logo";
import { DesktopNavigation } from "./desktop-navigation";
import { MobileNavigation } from "./mobile-navigation";
import { navigationHeaderClasses } from "@/lib/ui-utils";

/**
 * Main navigation component that coordinates between desktop and mobile navigation
 *
 * Features:
 * - Responsive design with desktop and mobile variants
 * - Scroll-based header styling
 * - Smooth scrolling for hash links
 * - Active link highlighting
 */
export function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const pathname = usePathname();
  const scrollToSection = useScrollToSection();

  React.useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > UI.scrollThreshold;
      setScrolled(isScrolled);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /**
   * Framer Motion restores the scroll position while it measures the closing menu, which cancels a scroll
   * already in progress. Links tapped in the open menu wait here until it has closed.
   */
  const pendingHref = React.useRef<string | null>(null);

  const handleNavClick = React.useCallback((href: string) => {
    if (!isMenuOpen) {
      scrollToSection(href);
      return;
    }

    pendingHref.current = href;
    setIsMenuOpen(false);
  }, [isMenuOpen, scrollToSection]);

  const handleMenuClosed = React.useCallback(() => {
    if (pendingHref.current === null) return;

    scrollToSection(pendingHref.current);
    pendingHref.current = null;
  }, [scrollToSection]);

  const handleLogoClick = React.useCallback(() => {
    handleNavClick("#");
  }, [handleNavClick]);

  const isActiveItem = React.useCallback((href: string) => {
    if (href.startsWith("/")) {
      return pathname.startsWith(href);
    }
    return false;
  }, [pathname]);

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={navigationHeaderClasses(scrolled)}
    >
      <nav className="max-w-6xl mx-auto px-3 sm:px-4 lg:px-6 py-4">
        <div className="flex items-center justify-between">
          <NavigationLogo onLogoClick={handleLogoClick} />

          <div className="flex items-center gap-4 lg:gap-8">
            <DesktopNavigation onNavClick={handleNavClick} isActiveItem={isActiveItem} />
            <CommandPaletteTrigger />
            <MusicToggle />

            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden touch-target touch-feedback"
              onClick={() => {
                pendingHref.current = null;
                setIsMenuOpen(!isMenuOpen);
              }}
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        <AnimatePresence onExitComplete={handleMenuClosed}>
          {isMenuOpen && (
            <MobileNavigation
              key="mobile-navigation"
              isMenuOpen={isMenuOpen}
              onNavClick={handleNavClick}
              isActiveItem={isActiveItem}
              onClose={() => setIsMenuOpen(false)}
            />
          )}
        </AnimatePresence>
      </nav>
    </motion.header>
  );
}