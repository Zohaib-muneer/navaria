"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import type { PublicUser } from "@/lib/user-schemas";
import styles from "./AuthForm.module.css";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const redirectTo = searchParams.get("redirect") || "/account";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as {
        user?: PublicUser;
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error ?? "Unable to sign in.");
        setSubmitting(false);
        return;
      }

      setUser(data.user);
      router.push(redirectTo);
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setSubmitting(false);
    }
  }

  function fillDemoCustomer() {
    setEmail("zainab@example.com");
    setPassword("Navaria123!");
    setError(null);
  }

  function fillDemoAdmin() {
    setEmail("admin@navaria.com");
    setPassword("Admin123!");
    setError(null);
  }

  return (
    <div className={styles.card}>
      <p className={styles.eyebrow}>Navaria Atelier</p>
      <h1 className={styles.title}>Welcome Back</h1>
      <p className={styles.subtitle}>
        Sign in to access your scent profile, orders, and saved fragrances.
      </p>

      <form className={styles.form} onSubmit={handleSubmit}>
        {error && <p className={styles.error}>{error}</p>}

        <div className={styles.field}>
          <label htmlFor="login-email" className={styles.label}>
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            className={styles.input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="login-password" className={styles.label}>
            Password
          </label>
          <div className={styles.passwordWrap}>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              className={styles.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            <button
              type="button"
              className={styles.passwordToggle}
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className={styles.submitBtn}
        >
          {submitting ? "Signing In..." : "Sign In"}
        </button>
      </form>

      <div className={styles.demoBox}>
        <strong>Demo Access</strong>
        <div className={styles.demoActions}>
          <button type="button" onClick={fillDemoCustomer} className={styles.demoFillBtn}>
            Customer
          </button>
          <button type="button" onClick={fillDemoAdmin} className={styles.demoFillBtn}>
            Administrator
          </button>
        </div>
      </div>

      <p className={styles.footer}>
        New to Navaria?{" "}
        <Link href="/auth/register" className={styles.link}>
          Create an account
        </Link>
      </p>
    </div>
  );
}