"use client";
import { tilt } from "./tilt";
import { flushSync } from "react-dom";
import { useState, useRef, useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { NativeLink as Link } from "./native-link";
import { audible, cueFor, prime, listen, onSound, play, silence, toggleSound } from "@/lib/sound";
import { Mark, Arrow, Blocks } from "./mark";
import { portfolioProjects, matches, range } from "@/lib/portfolio-projects";
const nav = [
  ["Home", "/"],
  ["Work", "/work"],
  ["About", "/profile"],
  ["CV", "/cv"],
];
export function SiteHeader({ lost }: { lost?: boolean }) {
  useEffect(tilt, []);
  const path = usePathname()?.replace(/\/$/, "") || "/";
  const sound = useSyncExternalStore(onSound, audible, () => false);
  const [query, search] = useState("");
  const [menu, setMenu] = useState(false);
  const panel = useRef<HTMLDialogElement>(null);

  function show(isMenu = false) {
    const dialog = panel.current;
    if (!dialog) return;
    // Render the right controls before native modal focus runs.
    flushSync(() => {
      search("");
      setMenu(isMenu);
    });
    dialog.showModal();
    dialog.scrollTop = 0;
    // The menu itself takes the focus, so that no page in it looks chosen already.
    (isMenu ? dialog : dialog.querySelector("input"))?.focus({ preventScroll: true });
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && panel.current?.open) {
        e.preventDefault();
        play("close");
        panel.current.close();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        play("open");
        show();
      }
    };
    const resume = () => {
      try {
        listen(sessionStorage.getItem("sound") === "yes");
      } catch {}
    };
    resume();
    function chime(e: Event) {
      if (!e.isTrusted || !(e.target instanceof Element)) return;
      const control = e.target.closest("a,button,summary,#inspect");
      if (!control || control.matches(".sound,.copy-email,[data-quiet]"))
        return;
      if (
        e.type === "click" &&
        control instanceof HTMLAnchorElement &&
        control.dataset.sounded &&
        performance.now() - Number(control.dataset.sounded) < 550 &&
        (e as MouseEvent).detail > 0
      )
        return;
      if (
        e.type === "pointerdown" &&
        control instanceof HTMLAnchorElement &&
        (e as PointerEvent).pointerType === "mouse" &&
        (e as PointerEvent).button === 0
      ) {
        control.dataset.sounded = String(performance.now());
        play(cueFor(control));
        return;
      }
      if (e.type === "click") play(cueFor(control));
      else prime(control);
    }
    const hide = () => {
      if (document.hidden) silence();
    };
    window.addEventListener("pointerdown", chime);
    window.addEventListener("focusin", chime);
    window.addEventListener("pagehide", silence);
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pageshow", resume);
    window.addEventListener("keydown", key);
    window.addEventListener("click", chime);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("click", chime);
      window.removeEventListener("pageshow", resume);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pointerdown", chime);
      window.removeEventListener("focusin", chime);
      window.removeEventListener("pagehide", silence);
      silence();
    };
  }, []);
  const items = nav.map(([title, url]) => (
    <Link
      key={url}
      href={url}
      aria-current={
        path === url
          ? "page"
          : url === "/work" &&
              !lost && !["/", "/profile", "/cv", "/contact"].includes(path) && !path.startsWith("/for/")
            ? "location"
            : undefined
      }
    >
      {title}
    </Link>
  ));
  const results = portfolioProjects.filter((p) => matches(p, query));
  return (
    <>
      <header className="bar">
        <Link href="/" className="who" aria-label="Daniel Christopher home">
          <Mark />
        </Link>
        <nav aria-label="Main navigation">
          {items.slice(1, 3)}
          <Link href="/contact" aria-current={path === "/contact" ? "page" : undefined}>
            Contact
          </Link>
          <Link href="/#play" className="toy">
            <Blocks />
            Play
          </Link>
          <button
            type="button"
            className="finder"
            aria-label="Search projects"
            aria-haspopup="dialog"
            title="Search projects (Ctrl or ⌘ K)"
            onClick={() => show()}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6" />
            </svg>
          </button>
          <button
            type="button"
            aria-haspopup="dialog"
            className="burger"
            onClick={() => show(true)}
          >
            Menu
          </button>
          <Link href="/cv" className="act" aria-current={path === "/cv" ? "page" : undefined}>
            CV
          </Link>
        </nav>
      </header>
      <dialog
        ref={panel}
        aria-label={menu ? "Menu" : "Project finder"}
        id="site-menu"
        className="quick"
        tabIndex={-1}
        data-menu={menu || undefined}
        onClick={(e) => {
          if (e.target === panel.current) {
            play("close");
            panel.current.close();
          }
        }}
      >
        <div>
          <div className="quick-head">
            {menu ? <Mark /> : <strong>Find a project</strong>}
            <button onClick={() => panel.current?.close()}>
              Close
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M2 2l10 10M12 2 2 12" />
              </svg>
            </button>
          </div>
          {menu && (
            <nav aria-label="Pages">
              {items}
              <Link href="/contact" aria-current={path === "/contact" ? "page" : undefined}>Contact</Link>
              <Link href="/#play" className="toy" onClick={() => panel.current?.close()}>
                <Blocks />
                Play a quick game
              </Link>
            </nav>
          )}
          <input
            type="search"
            placeholder="Search work, skills or tools"
            aria-label="Project search"
            value={query}
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && query) panel.current?.querySelector<HTMLElement>(".matches a")?.click();
            }}
          />
          {(!menu || query) && (
            <div className="matches">
              <span role="status">{results.length} {results.length === 1 ? "project" : "projects"}</span>
              {results.map((p) => (
                <Link href={p.href} key={p.id}>
                  {p.title}
                  <Arrow size={16} />
                </Link>
              ))}
            </div>
          )}
          <div className="preferences">
            <button
              type="button"
              className="sound"
              role="switch"
              aria-checked={sound}
              onClick={toggleSound}
            >
              Sound
            </button>
            {menu && <a href="mailto:dccchidera@gmail.com">Email me</a>}
          </div>
          {menu && (
            <nav className="band" aria-label="Kinds of work">
              {range.map(({ kind, name }) => (
                <Link key={kind} href={"/#" + kind} data-kind={kind} onClick={() => panel.current?.close()}>
                  {name}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </dialog>
      <noscript>
        <nav className="simple-nav">
          {items}
          <Link href="/contact" aria-current={path === "/contact" ? "page" : undefined}>Contact</Link>
        </nav>
      </noscript>
    </>
  );
}
