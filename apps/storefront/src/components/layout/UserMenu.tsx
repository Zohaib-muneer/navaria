"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { ChevronDown, LogOut, ShieldCheck, UserRound } from "lucide-react";
import styles from "./UserMenu.module.css";

export function UserMenu() {
  const router = useRouter();
  const { user, hasFetched, refreshSession, logout } = useAuthStore();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasFetched) {
      void refreshSession();
    }
  }, [hasFetched, refreshSession]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  if (!hasFetched) {
    return null;
  }

  if (!user) {
    return (
      <div className={styles.wrapper}>
        <Link href="/auth/login" className={styles.authLink}>
          <UserRound size={16} strokeWidth={1.8} aria-hidden="true" />
          <span>Sign In</span>
        </Link>
      </div>
    );
  }

  const firstName = user.name.split(" ")[0];

  async function handleLogout() {
    setOpen(false);
    await logout();
    router.push("/");
    router.refresh();
  }

  return (
    <div className={styles.wrapper} ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={styles.trigger}
        aria-expanded={open}
      >
        <span className={styles.triggerAvatar} aria-hidden="true">
          {firstName.charAt(0).toUpperCase()}
        </span>
        <span className={styles.triggerName}>{firstName}</span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>

      {open && (
        <div className={styles.dropdown}>
          <div className={styles.menuHeader}>{user.email}</div>
            {user.role === "admin" && (
              <Link
                href="/admin"
                className={styles.menuItem}
                onClick={() => setOpen(false)}
              >
                <ShieldCheck size={16} aria-hidden="true" />
                <span>Atelier Control</span>
              </Link>
            )}
          <Link
            href="/account"
            className={styles.menuItem}
            onClick={() => setOpen(false)}
          >
            Profile &amp; Scent Notes
          </Link>
          <Link
            href="/account/orders"
            className={styles.menuItem}
            onClick={() => setOpen(false)}
          >
            Order History
          </Link>
          <Link
            href="/account/orders/wishlist"
            className={styles.menuItem}
            onClick={() => setOpen(false)}
          >
            Scent Wardrobe
          </Link>
          <Link
            href="/account/addresses"
            className={styles.menuItem}
            onClick={() => setOpen(false)}
          >
            Addresses
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className={styles.menuItem}
          >
            <LogOut size={16} aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );
}