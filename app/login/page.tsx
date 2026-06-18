import type { Metadata } from "next";
import { login } from "./actions";

export const metadata: Metadata = {
  title: "Sign in",
};

type LoginPageProps = {
  searchParams: Promise<{ error?: string; next?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  return (
    <section className="login-shell">
      <div className="login-card">
        <div className="brand-mark large">J</div>
        <p className="eyebrow">Private collection</p>
        <h1>Journal NFC Archive</h1>
        <p className="muted">Sign in to open your journal catalog.</p>
        {params.error ? (
          <p className="form-error" role="alert">
            Incorrect username or password.
          </p>
        ) : null}
        <form action={login} className="stack-form">
          <input name="next" type="hidden" value={params.next || "/"} />
          <label>
            Username
            <input
              autoComplete="username"
              autoFocus
              name="username"
              required
              type="text"
            />
          </label>
          <label>
            Password
            <input
              autoComplete="current-password"
              name="password"
              required
              type="password"
            />
          </label>
          <button className="button primary full" type="submit">
            Sign in
          </button>
        </form>
      </div>
    </section>
  );
}
