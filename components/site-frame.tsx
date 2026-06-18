"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/login/actions";

export function SiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLogin = pathname === "/login";

  if (isLogin) {
    return <main className="login-page">{children}</main>;
  }

  return (
    <>
      <header className="site-header">
        <div className="nav-shell">
          <Link className="brand" href="/">
            <span className="brand-mark">J</span>
            <span>
              Journal NFC
              <small>Archive</small>
            </span>
          </Link>
          <nav aria-label="Main navigation">
            <Link href="/">Journals</Link>
            <Link href="/search">Search</Link>
            <Link className="nav-add" href="/journals/new">
              Add journal
            </Link>
            <form action={logout}>
              <button className="nav-logout" type="submit">
                Log out
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="page-shell">{children}</main>
      <footer className="site-footer">
        Journal NFC Archive · Private collection
      </footer>
    </>
  );
}
