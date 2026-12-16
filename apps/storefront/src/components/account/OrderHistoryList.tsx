import Image from "next/image";
import Link from "next/link";
import type { UserOrder } from "@/lib/user-schemas";
import styles from "./OrderHistoryList.module.css";

export function OrderHistoryList({ orders }: { orders: UserOrder[] }) {
  if (orders.length === 0) {
    return (
      <div className={styles.empty}>
        <p>You have not placed any fragrance orders yet.</p>
        <Link href="/shop" className={styles.shopLink}>
          Explore the Collection
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.list}>
      {orders.map((order) => (
        <article key={order.id} className={styles.orderCard}>
          <header className={styles.orderHeader}>
            <div>
              <div className={styles.orderNumber}>{order.orderNumber}</div>
              <div className={styles.orderMeta}>
                {new Date(order.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}{" "}
                · {order.shippingCity}
              </div>
            </div>
            <span className={styles.status}>{order.status}</span>
          </header>

          <div className={styles.items}>
            {order.items.map((item) => (
              <div key={`${order.id}-${item.slug}`} className={styles.itemRow}>
                <Image
                  src={item.image}
                  alt={item.title}
                  width={56}
                  height={68}
                  className={styles.thumb}
                />
                <div className={styles.itemInfo}>
                  <Link
                    href={`/products/${item.slug}`}
                    className={styles.itemTitle}
                  >
                    {item.title}
                  </Link>
                  <div className={styles.itemSub}>
                    {item.size} · Qty {item.quantity}
                  </div>
                </div>
                <div className={styles.itemPrice}>
                  Rs {(item.unitPrice * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          <footer className={styles.orderFooter}>
            <span>Paid via {order.paymentMethod}</span>
            <strong>Total: Rs {order.total.toFixed(2)}</strong>
          </footer>
        </article>
      ))}
    </div>
  );
}