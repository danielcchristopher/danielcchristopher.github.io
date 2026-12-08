"use client";
import { useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { NativeLink } from "@/components/native-link";
import { SiteEffects } from "@/components/site-effects";
import { ThemeSwitch } from "@/components/theme-switch";
import { portfolioProjects } from "@/lib/portfolio-projects";

const navigation = [
  { label: "Projects", href: "/work", detail: "Apps, campaigns and research" },
  { label: "About", href: "/profile", detail: "My background and experience" },
  { label: "Contact", href: "/contact", detail: "Email and LinkedIn" },
  { label: "CV", href: "/cv", detail: "One page PDF" },
];
const projectPaths = new Set([
  ...portfolioProjects.map(({ href }) => href.split("#")[0]),
  "/research",
  "/research-case",
]);

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  function openMenu() {
    const menu = dialog.current;
    if (!menu || menu.open) return;
    menu.showModal();
    setOpen(true);
  }

  function closeMenu() {
    dialog.current?.close();
  }
  const currentPath = pathname?.replace(/\/$/, "");
  const insideProjects = !!currentPath &&
    (projectPaths.has(currentPath) || currentPath.startsWith("/work/"));

  function current(href: string) {
    if (currentPath === href) return "page";
    if (href === "/work" && insideProjects) return "location";
    return undefined;
  }
  return (
    <>
      <SiteEffects />
      <header className="portfolio-header">
        <div className="shell portfolio-header-inner">
          <NativeLink
            href="/"
            className="portfolio-wordmark"
            aria-label="Daniel Christopher home"
          >
            <span className="portfolio-wordmark-copy">
              Daniel Christopher
            </span>
          </NativeLink>
          <nav className="portfolio-desktop-nav" aria-label="Main navigation">
            {navigation.map((n) => (
              <NativeLink
                key={n.href}
                href={n.href}
                aria-current={current(n.href)}
              >
                {n.label}
              </NativeLink>
            ))}
          </nav>
          <div className="portfolio-header-actions">
            <NativeLink href="/cv" className="portfolio-mobile-cv portfolio-text-link" aria-current={current("/cv")}>CV</NativeLink>
            <ThemeSwitch />
            <button
              type="button"
              className="portfolio-menu-trigger"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={openMenu}
            >
              Menu
            </button>
          </div>
        </div>
      </header>
      <dialog
        className="portfolio-menu"
        id="site-menu"
        ref={dialog}
        aria-label="Main menu"
        onClose={(event) => {
          if (!event.currentTarget.open) setOpen(false);
        }}
      >
        <div className="portfolio-menu-top">
          <span>Daniel Christopher</span>
          <button type="button" onClick={closeMenu}>
            Close menu <span aria-hidden="true">×</span>
          </button>
        </div>
        <nav aria-label="Mobile navigation">
          {navigation.map((n) => (
            <NativeLink
              key={n.href}
              href={n.href}
              aria-current={current(n.href)}
              onClick={closeMenu}
            >
              <span>
                <strong>{n.label}</strong>
                <small>{n.detail}</small>
              </span>
              <span aria-hidden="true">↗</span>
            </NativeLink>
          ))}
        </nav>
        <p>Manchester, UK · Native German speaker</p>
      </dialog>
    </>
  );
}
