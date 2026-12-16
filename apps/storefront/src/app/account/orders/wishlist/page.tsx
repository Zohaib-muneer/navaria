import { redirect } from "next/navigation";
import { WishlistGrid } from "@/components/account/WishlistGrid";
import { getServerSession } from "@/lib/auth";
import { getServerBackendUser } from "@/lib/backend-api";
import { CATALOG_SUMMARIES } from "@/lib/user-repository";
import styles from "../../../page.module.css";

export const metadata = {
  title: "Scent Wardrobe | Navaria",
};

export default async function AccountWishlistPage() {
  const session = await getServerSession();
  if (!session) redirect("/auth/login");

  const user = await getServerBackendUser();
  if (!user) redirect("/auth/login");

  const savedProducts = CATALOG_SUMMARIES.filter((p) =>
    user.wishlistSlugs.includes(p.slug)
  );

  return (
    <section>
      <header className={styles.header}>
        <h1 className={styles.title}>Scent Wardrobe</h1>
        <p className={styles.subtitle}>
          Fragrances you have bookmarked for future rituals and gifting.
        </p>
      </header>
      <WishlistGrid initialItems={savedProducts} />
    </section>
  );
}