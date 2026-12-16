import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AccountSidebar } from "@/components/account/AccountSidebar";
import { getServerSession } from "@/lib/auth";
import { getServerBackendUser } from "@/lib/backend-api";
import styles from "./layout.module.css";

export default async function AccountLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getServerSession();
  if (!session) {
    redirect("/auth/login?redirect=/account");
  }

  const user = await getServerBackendUser();
  if (!user) {
    redirect("/auth/login?redirect=/account");
  }

  return (
    <div className={styles.container}>
      <div className={styles.grid}>
        <AccountSidebar user={user} />
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}