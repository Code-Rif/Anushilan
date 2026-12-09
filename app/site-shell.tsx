"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useActionState, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { logout } from "./auth/actions";
import { homeText } from "./home-text";
import { IconBolt, IconBook, IconChart, IconClock, IconLayers, IconNotebook, IconPlay, IconRefresh, IconTarget } from "./icons";
import { studentText } from "./student-text";

type Language = keyof typeof homeText;
const LanguageContext = createContext<Language>("bn");
const preference = "anushilan-language";
let memoryPreference: Language | undefined;

function readLanguage(): Language {
  if (memoryPreference) return memoryPreference;
  try { return localStorage.getItem(preference) === "en" ? "en" : "bn"; }
  catch { return "bn"; }
}

function changeLanguage(next: Language) {
  try {
    localStorage.setItem(preference, next);
    memoryPreference = undefined;
  } catch {
    memoryPreference = next;
  }
  window.dispatchEvent(new Event(preference));
}

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(preference, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(preference, update);
  };
}

export function useCopy() {
  const language = useContext(LanguageContext);
  return { language, home: homeText[language], t: studentText[language] };
}

export function BookMark() {
  return <span className="book-mark" aria-hidden="true"><i /><i /></span>;
}

// Session state for the header. The server is the only session holder, so the
// shell asks /auth/me who is signed in; the answer is cached across client
// navigations and re-checked whenever the path changes (login/logout move
// the path, so the header follows).
let cachedAuthEmail: string | null | undefined;
let cachedAuthRole: string | null | undefined;

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const language = useSyncExternalStore(subscribe, readLanguage, () => "bn" as const);
  const path = usePathname();
  const [authEmail, setAuthEmail] = useState<string | null | undefined>(cachedAuthEmail);
  const [authRole, setAuthRole] = useState<string | null | undefined>(cachedAuthRole);
  const [, logoutAction] = useActionState(logout, undefined);

  useEffect(() => {
    let live = true;
    fetch("/auth/me", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { email?: string | null; role?: string | null }) => {
        if (!live) return;
        cachedAuthEmail = data.email ?? null;
        cachedAuthRole = data.role ?? null;
        setAuthEmail(cachedAuthEmail);
        setAuthRole(cachedAuthRole);
      })
      .catch(() => {});
    return () => { live = false; };
  }, [path]);
  const t = studentText[language];
  const home = homeText[language];
  const title = path === "/login" ? t.login : path === "/register" ? t.register :
    path === "/privacy" ? home.footerPrivacy : path === "/terms" ? home.footerTerms :
    path === "/dashboard" ? t.dashboard : path === "/practice" ? t.practiceNav :
    path.startsWith("/papers") ? t.papersNav :
    path === "/petrobangla" ? t.petroNav :
    path === "/lessons" ? t.lessonsNav : path === "/notebook" ? t.notebookNav :
    path.startsWith("/quiz") ? t.practiceNav : home.title;

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${home.brand} | ${title}`;
  }, [language, title, home.brand]);

  // Footer year: new Date() is not allowed during prerender in a client
  // component (Next cache components), so the real year is read through
  // useSyncExternalStore's client snapshot; the server snapshot returns the
  // fallback so prerender and hydration agree.
  const year = useSyncExternalStore(
    () => () => {},
    () =>
      new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en", {
        useGrouping: false,
      }).format(new Date().getFullYear()),
    () => (language === "bn" ? "২০২৬" : "2026"),
  );

  return (
    <LanguageContext.Provider value={language}>
      <div className="bg-fx" aria-hidden="true">
        <i />
        <i />
        <i />
        <span className="fx-icon" style={{ left: "5%", top: "16%", width: 44, height: 44, color: "#2f7d5f", animationDuration: "34s", animationDelay: "-6s" }}><IconBook /></span>
        <span className="fx-icon" style={{ left: "88%", top: "12%", width: 38, height: 38, color: "#b66c21", animationDuration: "29s", animationDelay: "-12s" }}><IconTarget /></span>
        <span className="fx-icon" style={{ left: "78%", top: "58%", width: 52, height: 52, color: "#93392a", animationDuration: "40s", animationDelay: "-3s" }}><IconNotebook /></span>
        <span className="fx-icon" style={{ left: "11%", top: "64%", width: 36, height: 36, color: "#93392a", animationDuration: "31s", animationDelay: "-18s" }}><IconChart /></span>
        <span className="fx-icon" style={{ left: "46%", top: "7%", width: 30, height: 30, color: "#2f7d5f", animationDuration: "26s", animationDelay: "-9s" }}><IconBolt /></span>
        <span className="fx-icon" style={{ left: "62%", top: "82%", width: 42, height: 42, color: "#b66c21", animationDuration: "37s", animationDelay: "-21s" }}><IconPlay /></span>
        <span className="fx-icon" style={{ left: "26%", top: "86%", width: 34, height: 34, color: "#2f7d5f", animationDuration: "33s", animationDelay: "-14s" }}><IconClock /></span>
        <span className="fx-icon" style={{ left: "94%", top: "78%", width: 34, height: 34, color: "#2f7d5f", animationDuration: "28s", animationDelay: "-4s" }}><IconLayers /></span>
      </div>
      <header className="masthead"><div className="frame masthead-inner">
        <Link href="/" className="wordmark"><BookMark />{home.brand}</Link>
        <nav className="site-nav" aria-label={language === "bn" ? "প্রধান মেনু" : "Main menu"}>
          <Link href="/#sample"><IconBolt className="nav-ic" />{t.practice}</Link>
          <Link href="/practice" prefetch={false} aria-current={path === "/practice" ? "page" : undefined}><IconTarget className="nav-ic" />{t.practiceNav}</Link>
          <Link href="/courses" prefetch={false} aria-current={path.startsWith("/courses") ? "page" : undefined}><IconLayers className="nav-ic" />{t.coursesNav}</Link>
          <Link href="/papers" prefetch={false} aria-current={path.startsWith("/papers") ? "page" : undefined}><IconRefresh className="nav-ic" />{t.papersNav}</Link>
          <Link href="/petrobangla" prefetch={false} aria-current={path === "/petrobangla" ? "page" : undefined}><IconBolt className="nav-ic" />{t.petroNav}</Link>
          <Link href="/lessons" prefetch={false} aria-current={path === "/lessons" ? "page" : undefined}><IconBook className="nav-ic" />{t.lessonsNav}</Link>
          <Link href="/notebook" prefetch={false} aria-current={path === "/notebook" ? "page" : undefined}><IconNotebook className="nav-ic" />{t.notebookNav}</Link>
          <Link href="/dashboard" prefetch={false} aria-current={path === "/dashboard" ? "page" : undefined}><IconChart className="nav-ic" />{t.dashboard}</Link>
        </nav>
        <div className="masthead-actions">
          <div className="language-picker" role="group" aria-label={home.language}>
            {(["bn", "en"] as const).map((option) => (
              <button key={option} type="button" lang={option} aria-pressed={language === option}
                onClick={() => changeLanguage(option)}>{option === "bn" ? "বাংলা" : "English"}</button>
            ))}
          </div>
          {authEmail ? (
            <>
              {authRole === "admin" && (
                <Link href="/admin" prefetch={false} className="top-login">{t.adminNav}</Link>
              )}
              {authRole === "instructor" && (
                <Link href="/studio" prefetch={false} className="top-login">{t.studioNav}</Link>
              )}
              <form action={logoutAction}>
                <button type="submit" className="top-login">{t.logout}</button>
              </form>
            </>
          ) : path !== "/dashboard" && (
            <Link href={path === "/login" ? "/register" : "/login"} className="top-login">
              {path === "/login" ? t.register : t.login}<span aria-hidden="true">↗</span>
            </Link>
          )}
        </div>
      </div></header>
      {children}
      <footer className="site-footer">
        <div className="frame footer-grid">
          <div className="footer-brand">
            <Link href="/" className="wordmark"><BookMark />{home.brand}</Link>
            <p>{home.footerTag}</p>
          </div>
          <nav className="footer-col" aria-label={home.footerExplore}>
            <h3>{home.footerExplore}</h3>
            <Link href="/">{home.brand}</Link>
            <Link href="/#sample">{t.practice}</Link>
            <Link href="/practice" prefetch={false}>{t.practiceNav}</Link>
          </nav>
          <nav className="footer-col" aria-label={home.footerStudy}>
            <h3>{home.footerStudy}</h3>
            <Link href="/lessons" prefetch={false}>{t.lessonsNav}</Link>
            <Link href="/notebook" prefetch={false}>{t.notebookNav}</Link>
            <Link href="/dashboard" prefetch={false}>{t.dashboard}</Link>
          </nav>
        </div>
        <div className="frame footer-base">
          <span>© {year} {home.brand}</span>
          <nav className="footer-legal" aria-label={language === "bn" ? "আইনি পেজ" : "Legal pages"}>
            <Link href="/privacy" prefetch={false}>{home.footerPrivacy}</Link>
            <Link href="/terms" prefetch={false}>{home.footerTerms}</Link>
          </nav>
          <span>{home.footerRights}</span>
        </div>
      </footer>
    </LanguageContext.Provider>
  );
}
