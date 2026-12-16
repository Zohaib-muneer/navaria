"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { PublicUser } from "@/lib/user-schemas";
import { useAuthStore } from "@/store/useAuthStore";
import { Heart, LayoutDashboard, LogOut, MapPin, Package, UserRound } from "lucide-react";
import styles from "./AccountSidebar.module.css";

const NAV_ITEMS = [
  { href: "/account", label: "Profile & Scent Notes", icon: UserRound },
  { href: "/account/orders", label: "Order History", icon: Package },
  { href: "/account/orders/wishlist", label: "Scent Wardrobe", icon: Heart },
  { href: "/account/addresses", label: "Shipping Addresses", icon: MapPin },
];

export function AccountSidebar({ user }: { user: PublicUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);
  const firstName = user.name.trim().split(/\s+/)[0] ?? user.name;
  const initial = firstName.charAt(0).toUpperCase();
  const wishlistCount = user.wishlistSlugs.length;
  const addressCount = user.addresses.length;

  async function handleLogout() {
    await logout();
    router.push("/");
    router.refresh();
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.userHeader}>
        <div className={styles.identity}>
          <span className={styles.avatar} aria-hidden="true">
            {initial}
          </span>
          <div>
            <span className={styles.badge}>
              {user.role === "vip"
                ? "Atelier VIP"
                : user.role === "admin"
                ? "Atelier Admin"
                : "Navaria Member"}
            </span>
            <h2 className={styles.name}>{user.name}</h2>
          </div>
        </div>
        <p className={styles.email}>{user.email}</p>
      </div>

      <nav className={styles.nav} aria-label="Account sections">
        {user.role === "admin" && (
          <Link href="/admin" className={styles.navLink}>
            <LayoutDashboard size={17} strokeWidth={1.8} aria-hidden="true" />
            <span>Atelier Control</span>
          </Link>
        )}
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navLink} ${isActive ? styles.active : ""}`}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
              <span>{item.label}</span>
              {item.href === "/account/orders/wishlist" && wishlistCount > 0 && (
                <span className={styles.count}>{wishlistCount}</span>
              )}
              {item.href === "/account/addresses" && addressCount > 0 && (
                <span className={styles.count}>{addressCount}</span>
              )}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        className={styles.logoutBtn}
      >
        <LogOut size={16} strokeWidth={1.8} aria-hidden="true" />
        <span>Sign Out</span>
      </button>
    </aside>
  );
}