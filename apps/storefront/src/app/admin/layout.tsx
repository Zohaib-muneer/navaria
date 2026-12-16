import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import styles from "./layout.module.css";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession();
  if (!session) redirect("/auth/login?redirect=/admin");
  if (session.role !== "admin") redirect("/account");

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Navaria Operations</p>
          <h1>Atelier Control</h1>
        </div>
        <span className={styles.adminBadge}>Administrator</span>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
