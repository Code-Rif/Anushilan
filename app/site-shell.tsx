"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useSyncExternalStore } from "react";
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

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const language = useSyncExternalStore(subscribe, readLanguage, () => "bn" as const);
  const path = usePathname();
  const t = studentText[language];
  const home = homeText[language];
  const title = path === "/login" ? t.login : path === "/register" ? t.register :
    path === "/forgot-password" ? t.resetPassword : path === "/dashboard/password" ? t.newPassword :
    path === "/mock-test" ? home.mock : path.startsWith("/notes/") ? home.notes :
    path === "/dashboard/practice" || path.startsWith("/practice") ? t.math : path === "/dashboard" ? t.dashboard : home.title;

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${home.brand} | ${title}`;
  }, [language, title, home.brand]);

  return (
    <LanguageContext.Provider value={language}>
      <header className="masthead"><div className="frame masthead-inner">
        <Link href="/" className="wordmark"><BookMark />{home.brand}</Link>
        <nav className="site-nav" aria-label={language === "bn" ? "প্রধান মেনু" : "Main menu"}>
          <Link href="/#library">{home.library}</Link>
          <Link href="/mock-test" aria-current={path === "/mock-test" ? "page" : undefined}>{home.mock}</Link>
          <Link href="/dashboard" prefetch={false} aria-current={path === "/dashboard" ? "page" : undefined}>{t.dashboard}</Link>
        </nav>
        <div className="masthead-actions">
          <div className="language-picker" role="group" aria-label={home.language}>
            {(["bn", "en"] as const).map((option) => (
              <button key={option} type="button" lang={option} aria-pressed={language === option}
                onClick={() => changeLanguage(option)}>{option === "bn" ? "বাংলা" : "English"}</button>
            ))}
          </div>
          {!path.startsWith("/dashboard") && <Link href={path === "/login" ? "/register" : "/login"} className="top-login">
            {path === "/login" ? t.register : t.login}<span aria-hidden="true">↗</span>
          </Link>}
        </div>
      </div></header>
      {children}
    </LanguageContext.Provider>
  );
}
