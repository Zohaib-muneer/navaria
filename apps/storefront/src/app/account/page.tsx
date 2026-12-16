import { redirect } from "next/navigation";
import { ScentProfileForm } from "@/components/account/ScentProfileForm";
import { getServerSession } from "@/lib/auth";
import { getServerBackendUser } from "@/lib/backend-api";
import styles from "./page.module.css";

export const metadata = {
  title: "My Account & Scent Profile | Navaria",
};

export default async function AccountProfilePage() {
  const session = await getServerSession();
  if (!session) redirect("/auth/login");

  const user = await getServerBackendUser();
  if (!user) redirect("/auth/login");

  return (
    <section>
      <header className={styles.header}>
        <h1 className={styles.title}>Profile & Scent Notes</h1>
        <p className={styles.subtitle}>
          Personalize your olfactory preferences for the Navaria Scent
          Sommelier.
        </p>
      </header>
      <ScentProfileForm initialUser={user} />
    </section>
  );
}