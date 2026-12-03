"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useActionState, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { logout } from "./auth/actions";
import { homeText } from "./home-text";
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

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const language = useSyncExternalStore(subscribe, readLanguage, () => "bn" as const);
  const path = usePathname();
  const [authEmail, setAuthEmail] = useState<string | null | undefined>(cachedAuthEmail);
  const [, logoutAction] = useActionState(logout, undefined);

  useEffect(() => {
    let live = true;
    fetch("/auth/me", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { email?: string | null }) => {
        if (!live) return;
        cachedAuthEmail = data.email ?? null;
        setAuthEmail(cachedAuthEmail);
      })
      .catch(() => {});
    return () => { live = false; };
  }, [path]);
  const t = studentText[language];
  const home = homeText[language];
  const title = path === "/login" ? t.login : path === "/register" ? t.register :
    path === "/dashboard" ? t.dashboard : path === "/practice" ? t.practiceNav :
    path === "/lessons" ? t.lessonsNav : path === "/notebook" ? t.notebookNav :
    path.startsWith("/quiz") ? t.practiceNav : home.title;

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${home.brand} | ${title}`;
  }, [language, title, home.brand]);

  return (
    <LanguageContext.Provider value={language}>
      <header className="masthead"><div className="frame masthead-inner">
        <Link href="/" className="wordmark"><BookMark />{home.brand}</Link>
        <nav className="site-nav" aria-label={language === "bn" ? "প্রধান মেনু" : "Main menu"}>
          <Link href="/#sample">{t.practice}</Link>
          <Link href="/practice" prefetch={false} aria-current={path === "/practice" ? "page" : undefined}>{t.practiceNav}</Link>
          <Link href="/lessons" prefetch={false} aria-current={path === "/lessons" ? "page" : undefined}>{t.lessonsNav}</Link>
          <Link href="/notebook" prefetch={false} aria-current={path === "/notebook" ? "page" : undefined}>{t.notebookNav}</Link>
          <Link href="/dashboard" prefetch={false} aria-current={path === "/dashboard" ? "page" : undefined}>{t.dashboard}</Link>
        </nav>
        <div className="masthead-actions">
          <div className="language-picker" role="group" aria-label={home.language}>
            {(["bn", "en"] as const).map((option) => (
              <button key={option} type="button" lang={option} aria-pressed={language === option}
                onClick={() => changeLanguage(option)}>{option === "bn" ? "বাংলা" : "English"}</button>
            ))}
          </div>
          {authEmail ? (
            <form action={logoutAction}>
              <button type="submit" className="top-login">{t.logout}</button>
            </form>
          ) : path !== "/dashboard" && (
            <Link href={path === "/login" ? "/register" : "/login"} className="top-login">
              {path === "/login" ? t.register : t.login}<span aria-hidden="true">↗</span>
            </Link>
          )}
        </div>
      </div></header>
      {children}
    </LanguageContext.Provider>
  );
}
