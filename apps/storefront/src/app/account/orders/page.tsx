import { redirect } from "next/navigation";
import { OrderHistoryList } from "@/components/account/OrderHistoryList";
import { getServerSession } from "@/lib/auth";
import { getServerBackendOrders } from "@/lib/backend-api";
import styles from "../page.module.css";

export const metadata = {
  title: "Order History | Navaria",
};

export default async function AccountOrdersPage() {
  const session = await getServerSession();
  if (!session) redirect("/auth/login");

  const orders = await getServerBackendOrders();

  return (
    <section>
      <header className={styles.header}>
        <h1 className={styles.title}>Order History</h1>
        <p className={styles.subtitle}>
          Track your Navaria fragrance deliveries and past acquisitions.
        </p>
      </header>
      <OrderHistoryList orders={orders} />
    </section>
  );
}