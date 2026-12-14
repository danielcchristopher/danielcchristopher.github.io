"use client";
import { useLens } from "./glass-controls";
import { tilt } from "./tilt";
import { flushSync } from "react-dom";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { NativeLink as Link } from "./native-link";
import { cueFor, prime, listen, play, silence } from "@/lib/sound";
import { Mark, Arrow } from "./mark";
import { ThemeSwitch } from "./theme-switch";
import { portfolioProjects, matches } from "@/lib/portfolio-projects";
const nav = [
  ["Home", "/"],
  ["Work", "/work"],
  ["About", "/profile"],
  ["CV", "/cv"],
];
export function SiteHeader() {
  useEffect(tilt, []);
  const path = usePathname()?.replace(/\/$/, "") || "/";
  const [sound, setSound] = useState(false);
  const [query, search] = useState("");
  const [menu, setMenu] = useState(false);
  const panel = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLElement>(null);

  useLens(bar);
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
    dialog.querySelector<HTMLElement>(isMenu ? "a" : "input")?.focus({ preventScroll: true });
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
    const chapters = [
      ...document.querySelectorAll<HTMLElement>(".films .feature"),
    ];
    const tabs = [
      ...document.querySelectorAll<HTMLAnchorElement>(".reel-index a"),
    ];
    let frame = 0;
    const update = () => {
      frame = 0;
      bar.current?.classList.toggle("floating", window.scrollY > 50);
      if (!chapters.length) return;
      const index = chapters.reduce(
        (last, c, i) =>
          c.getBoundingClientRect().top < innerHeight * 0.52 ? i : last,
        0,
      );
      tabs.forEach((tab, i) => {
        if (i === index && !tab.hasAttribute("aria-current"))
          tab.setAttribute("aria-current", "location");
        if (i !== index) tab.removeAttribute("aria-current");
      });
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const resume = () => {
      try {
        const on = sessionStorage.getItem("sound") === "yes";
        listen(on);
        setSound(on);
      } catch {}
    };
    resume();
    scroll();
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
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", key);
      window.removeEventListener("click", chime);
      window.removeEventListener("scroll", scroll);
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
              !["/", "/profile", "/cv", "/contact"].includes(path)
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
      <header ref={bar} className={"mast " + (path === "/" ? "over" : "")}>
        <Link href="/" className="dc" aria-label="Daniel Christopher home">
          <Mark />
        </Link>
        <nav className="capsule" aria-label="Main navigation">
          <i className="liquid" aria-hidden="true" />
          {items}
          <button
            className="finder"
            aria-label="Search projects"
            aria-haspopup="dialog"
            title="Search projects (Ctrl or ⌘ K)"
            onClick={() => show()}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6" />
            </svg>
          </button>
        </nav>
        <div className="utilities">
          <button
            className="sound"
            title={sound ? "Mute sound" : "Enable sound"}
            aria-label={sound ? "Sound on" : "Sound off"}
            aria-pressed={sound}
            onClick={() => {
              listen(!sound, true);
              setSound(!sound);
              try {
                sessionStorage.setItem("sound", sound ? "no" : "yes");
              } catch {}
            }}
          >
            <span aria-hidden="true">
              {[5, 12, 19, 9, 15, 6].map((h) => (
                <i key={h} style={{ height: h }} />
              ))}
            </span>
            <span>Sound {sound ? "on" : "off"}</span>
          </button>
          <Link href="/cv" className="smallCV">
            CV
          </Link>
          <Link
            href="/contact"
            className="talk"
            aria-current={path === "/contact" ? "page" : undefined}
          >
            Contact <Arrow size={16} />
          </Link>
          <button
            aria-haspopup="dialog"
            className="burger"
            onClick={() => show(true)}
          >
            Menu
          </button>
        </div>
      </header>
      <dialog
        ref={panel}
        aria-label={menu ? "Menu" : "Project finder"}
        id="site-menu"
        className="quick"
        onClick={(e) => {
          if (e.target === panel.current) {
            play("close");
            panel.current.close();
          }
        }}
      >
        <div>
          <div className="quick-head">
            {menu && (
              <svg className="menu-weave" aria-hidden="true" viewBox="0 0 320 72" preserveAspectRatio="none">
                {Array.from({ length: 18 }, (_, i) => (
                  <path key={i} d={`M0 ${70-i*2} C100 ${90-i*6} 175 ${-65+i*8} 320 ${55-i*4}`} />
                ))}
              </svg>
            )}
            <strong>{menu ? "Menu" : "Find a project"}</strong>
            <button onClick={() => panel.current?.close()}>Close ×</button>
          </div>
          {menu && (
            <nav>
              {items}
              <Link href="/contact" aria-current={path === "/contact" ? "page" : undefined}>Contact</Link>
            </nav>
          )}
          <input
            type="search"
            placeholder="Search work, skills or tools"
            aria-label="Project search"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {(!menu || query) && (
            <div className="matches">
              <span role="status">{results.length} projects</span>
              {results.map((p) => (
                <Link href={p.href} key={p.id}>
                  {p.title}
                  <Arrow size={16} />
                </Link>
              ))}
            </div>
          )}
          <div className="preferences">
            Appearance <ThemeSwitch />
          </div>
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
