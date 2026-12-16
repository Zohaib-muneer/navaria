import { redirect } from "next/navigation";
import { AddressBook } from "@/components/account/AddressBook";
import { getServerSession } from "@/lib/auth";
import { getServerBackendUser } from "@/lib/backend-api";
import styles from "../page.module.css";

export const metadata = {
  title: "Shipping Addresses | Navaria",
};

export default async function AccountAddressesPage() {
  const session = await getServerSession();
  if (!session) redirect("/auth/login");

  const user = await getServerBackendUser();
  if (!user) redirect("/auth/login");

  return (
    <section>
      <header className={styles.header}>
        <h1 className={styles.title}>Shipping Addresses</h1>
        <p className={styles.subtitle}>
          Manage saved destinations for swift checkout.
        </p>
      </header>
      <AddressBook initialAddresses={user.addresses} />
    </section>
  );
}