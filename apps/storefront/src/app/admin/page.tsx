"use client";

import { useEffect, useState } from "react";
import {
  Boxes,
  CircleDollarSign,
  LayoutDashboard,
  Package,
  Settings,
  Tag,
  Users,
} from "lucide-react";
import type { Product } from "@/lib/schemas";
import type { PublicUser, UserOrder, OrderStatus } from "@/lib/user-schemas";
import type { Promotion, AdminContent } from "@/lib/admin-store";
import type { StoreLocation } from "@/lib/schemas";
import type { PaymentMethodConfig } from "@/data/payment-methods";
import styles from "./page.module.css";

type Tab = "overview" | "orders" | "products" | "customers" | "promotions" | "content";

interface Overview {
  metrics: {
    revenue: number;
    orders: number;
    customers: number;
    products: number;
    variants: number;
    lowStock: number;
    pendingOrders: number;
  };
  recentOrders: UserOrder[];
}

const TABS: Array<{ id: Tab; label: string; icon: typeof LayoutDashboard }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: Package },
  { id: "products", label: "Products", icon: Boxes },
  { id: "customers", label: "Customers", icon: Users },
  { id: "promotions", label: "Promotions", icon: Tag },
  { id: "content", label: "Content", icon: Settings },
];

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("overview");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<PublicUser[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [content, setContent] = useState<AdminContent | null>(null);
  const [locations, setLocations] = useState<StoreLocation[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<UserOrder | null>(null);
  const [newLocation, setNewLocation] = useState({
    city: "",
    name: "",
    address: "",
    hours: "",
    phone: "",
  });
  const [promotionDraft, setPromotionDraft] = useState({
    code: "",
    label: "",
    discountPercent: 10,
    minSubtotal: 0,
  });
  const emptyProduct: Product = {
    id: "",
    slug: "",
    name: "",
    subtitle: "",
    category: "fragrance",
    pricingTier: "regular",
    scentFamily: "Oud & Resin",
    concentration: "Extrait de Parfum",
    alcoholFree: false,
    description: "",
    craftStory: "",
    layeringTip: "",
    rating: 5,
    reviewCount: 0,
    longevityHours: 10,
    longevityScore: 8,
    sillageScore: 8,
    seasonality: [],
    occasions: [],
    notes: { top: [], heart: [], base: [] },
    variants: [],
    image: { src: "", alt: "" },
    featured: false,
    bestseller: false,
  };
  const [productDraft, setProductDraft] = useState<Product>(emptyProduct);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useEffect(() => {
    void loadAll();
  }, []);

  async function loadAll() {
    setLoading(true);
    const [overviewRes, ordersRes, productsRes, customersRes, promotionsRes, contentRes] =
      await Promise.all([
        fetch("/api/admin/overview"),
        fetch("/api/admin/orders"),
        fetch("/api/admin/products"),
        fetch("/api/admin/customers"),
        fetch("/api/admin/promotions"),
        fetch("/api/admin/content"),
      ]);

    if (overviewRes.ok) setOverview(await overviewRes.json());
    if (ordersRes.ok) setOrders((await ordersRes.json()).orders);
    if (productsRes.ok) setProducts((await productsRes.json()).products);
    if (customersRes.ok) setCustomers((await customersRes.json()).customers);
    if (promotionsRes.ok) setPromotions((await promotionsRes.json()).promotions);
    if (contentRes.ok) {
      const contentData = await contentRes.json();
      setContent(contentData.content);
      setLocations(contentData.locations ?? []);
      setPaymentMethods(contentData.paymentMethods ?? []);
    }
    setLoading(false);
  }

  async function updateOrder(orderId: string, status: OrderStatus) {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    if (res.ok) await loadAll();
  }

  async function deleteOrder(orderId: string) {
    const res = await fetch("/api/admin/orders", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    if (res.ok) {
      setSelectedOrder(null);
      await loadAll();
    }
  }

  async function updateProduct(slug: string, updates: Partial<Product>) {
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, updates }),
    });
    if (res.ok) await loadAll();
  }

  async function saveProductEdit() {
    if (!editingProduct) return;
    await updateProduct(editingProduct.slug, editingProduct);
    setEditingProduct(null);
  }

  function updateDraftList(
    field: "top" | "heart" | "base",
    value: string
  ) {
    setProductDraft({
      ...productDraft,
      notes: {
        ...productDraft.notes,
        [field]: value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      },
    });
  }

  async function createProduct() {
    if (!productDraft.name.trim() || !productDraft.slug.trim()) return;
    const draft = {
      ...productDraft,
      variants:
        productDraft.variants.length > 0
          ? productDraft.variants
          : [{
              id: `variant-${crypto.randomUUID().slice(0, 8)}`,
              label: "50ml Signature Flacon",
              volume: "50ml",
              price: 100,
              inStock: true,
            }],
    };
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    if (res.ok) {
      setProductDraft(emptyProduct);
      await loadAll();
    }
  }

  async function deleteProduct(slug: string) {
    const res = await fetch("/api/admin/products", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    });
    if (res.ok) await loadAll();
  }

  async function updateCustomer(userId: string, role: PublicUser["role"]) {
    const res = await fetch("/api/admin/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role }),
    });
    if (res.ok) await loadAll();
  }

  async function updatePromotion(code: string, enabled: boolean) {
    const res = await fetch("/api/admin/promotions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, enabled }),
    });
    if (res.ok) await loadAll();
  }

  async function createPromotion() {
    const res = await fetch("/api/admin/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: promotionDraft.code,
        label: promotionDraft.label,
        discountRate: promotionDraft.discountPercent / 100,
        minSubtotal: promotionDraft.minSubtotal,
      }),
    });
    if (res.ok) {
      setPromotionDraft({
        code: "",
        label: "",
        discountPercent: 10,
        minSubtotal: 0,
      });
      await loadAll();
    }
  }

  async function deletePromotion(code: string) {
    const res = await fetch("/api/admin/promotions", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    if (res.ok) await loadAll();
  }

  async function saveContent() {
    if (!content) return;
    await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(content),
    });
  }

  async function createLocation() {
    if (!newLocation.city.trim() || !newLocation.address.trim()) return;
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "location",
        location: {
          ...newLocation,
          services: [],
        },
      }),
    });
    if (res.ok) {
      setNewLocation({ city: "", name: "", address: "", hours: "", phone: "" });
      await loadAll();
    }
  }

  async function deleteLocation(locationId: string) {
    const res = await fetch("/api/admin/content", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "location", locationId }),
    });
    if (res.ok) await loadAll();
  }

  async function updatePaymentMethod(
    method: PaymentMethodConfig,
    updates: Partial<PaymentMethodConfig>
  ) {
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "payment",
        paymentMethod: {
          id: method.id,
          enabled: updates.enabled ?? method.enabled,
          feeAmount: updates.feeAmount ?? method.feeAmount,
        },
      }),
    });
    if (res.ok) await loadAll();
  }

  function exportOrders() {
    const csv = [
      ["Order", "Customer", "Status", "Total", "Date"].join(","),
      ...filteredOrders.map((order) =>
        [order.orderNumber, order.shippingCity, order.status, order.total, order.createdAt]
          .map((value) => `"${String(value).replaceAll('"', '""')}"`)
          .join(",")
      ),
    ].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "navaria-orders.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const filteredOrders = orders.filter((order) => {
    if (!dateFrom && !dateTo) return true;
    const date = order.createdAt.slice(0, 10);
    if (dateFrom && date < dateFrom) return false;
    if (dateTo && date > dateTo) return false;
    return true;
  });

  if (loading) {
    return <div className={styles.loading}>Loading atelier operations...</div>;
  }

  return (
    <div className={styles.console}>
      <nav className={styles.tabs} aria-label="Admin sections">
        {TABS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              className={`${styles.tab} ${tab === item.id ? styles.tabActive : ""}`}
              onClick={() => setTab(item.id)}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {tab === "overview" && overview && (
        <section>
          <div className={styles.metrics}>
            <article className={styles.metric}>
              <CircleDollarSign size={20} />
              <span>Net Revenue</span>
              <strong>Rs {overview.metrics.revenue.toFixed(2)}</strong>
            </article>
            <article className={styles.metric}>
              <Package size={20} />
              <span>Orders</span>
              <strong>{overview.metrics.orders}</strong>
            </article>
            <article className={styles.metric}>
              <Users size={20} />
              <span>Customers</span>
              <strong>{overview.metrics.customers}</strong>
            </article>
            <article className={styles.metric}>
              <Boxes size={20} />
              <span>Low Stock Variants</span>
              <strong>{overview.metrics.lowStock}</strong>
            </article>
          </div>

          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <p className={styles.kicker}>Live activity</p>
                <h2>Recent Orders</h2>
              </div>
              <button type="button" className={styles.secondaryBtn} onClick={exportOrders}>
                Export CSV
              </button>
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr><th>Order</th><th>Destination</th><th>Status</th><th>Total</th></tr>
                </thead>
                <tbody>
                  {overview.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>{order.orderNumber}</td>
                      <td>{order.shippingCity}</td>
                      <td><span className={styles.status}>{order.status}</span></td>
                      <td>Rs {order.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {tab === "orders" && (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div><p className={styles.kicker}>Fulfillment</p><h2>Orders</h2></div>
            <button type="button" className={styles.secondaryBtn} onClick={exportOrders}>Export CSV</button>
          </div>
          <div className={styles.orderFilters}>
            <label>
              <span>From date</span>
              <input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} />
            </label>
            <label>
              <span>To date</span>
              <input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} />
            </label>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => {
                setDateFrom("");
                setDateTo("");
              }}
            >
              Clear
            </button>
            <strong>{filteredOrders.length} orders</strong>
          </div>
          <div className={styles.cardList}>
            {filteredOrders.map((order) => (
              <article className={styles.rowCard} key={order.id}>
                <button
                  type="button"
                  className={styles.orderNumberBtn}
                  onClick={() => setSelectedOrder(order)}
                >
                  <strong>{order.orderNumber}</strong>
                  <p>{new Date(order.createdAt).toLocaleString()}</p>
                </button>
                <div><span>Destination</span><strong>{order.shippingCity}</strong></div>
                <div><span>Payment</span><strong>{order.paymentMethod}</strong></div>
                <div><span>Total</span><strong>Rs {order.total.toFixed(2)}</strong></div>
                <select
                  aria-label={`Status for ${order.orderNumber}`}
                  value={order.status}
                  onChange={(event) => void updateOrder(order.id, event.target.value as OrderStatus)}
                  className={styles.select}
                >
                  {["pending", "processing", "shipped", "delivered", "cancelled"].map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === "products" && (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div><p className={styles.kicker}>Catalog</p><h2>Products & Inventory</h2></div>
          </div>
          <div className={styles.createProduct}>
            <input aria-label="Product slug" placeholder="Product slug" value={productDraft.slug}
              onChange={(event) => setProductDraft({ ...productDraft, slug: event.target.value })} />
            <input aria-label="Product name" placeholder="Product name" value={productDraft.name}
              onChange={(event) => setProductDraft({ ...productDraft, name: event.target.value })} />
            <input aria-label="Product subtitle" placeholder="Subtitle" value={productDraft.subtitle}
              onChange={(event) => setProductDraft({ ...productDraft, subtitle: event.target.value })} />
            <select aria-label="Product category" value={productDraft.category}
              onChange={(event) => setProductDraft({ ...productDraft, category: event.target.value as Product["category"] })}>
              <option value="fragrance">Fragrance</option><option value="oil">Pure Oil</option><option value="deal">Deal</option>
            </select>
            <select aria-label="Pricing tier" value={productDraft.pricingTier}
              onChange={(event) => setProductDraft({ ...productDraft, pricingTier: event.target.value as Product["pricingTier"] })}>
              <option value="regular">Regular</option><option value="sale">Sale</option><option value="deal">Deal</option>
            </select>
            <input aria-label="Deal tag" placeholder="Deal tag" value={productDraft.dealTag ?? ""}
              onChange={(event) => setProductDraft({ ...productDraft, dealTag: event.target.value || undefined })} />
            <select aria-label="Scent family" value={productDraft.scentFamily}
              onChange={(event) => setProductDraft({ ...productDraft, scentFamily: event.target.value as Product["scentFamily"] })}>
              {["Oud & Resin", "Botanical Citrus", "Velvet Floral", "Spiced Amber", "Green Moss & Vetiver"].map((family) =>
                <option key={family} value={family}>{family}</option>)}
            </select>
            <input aria-label="Concentration" placeholder="Concentration" value={productDraft.concentration}
              onChange={(event) => setProductDraft({ ...productDraft, concentration: event.target.value })} />
            <input aria-label="Oil base" placeholder="Oil base" value={productDraft.oilBase ?? ""}
              onChange={(event) => setProductDraft({ ...productDraft, oilBase: event.target.value || undefined })} />
            <input aria-label="Paired product slug" placeholder="Paired product slug" value={productDraft.pairedSlug ?? ""}
              onChange={(event) => setProductDraft({ ...productDraft, pairedSlug: event.target.value || undefined })} />
            <input aria-label="Image source" placeholder="/images/products/image.jpg" value={productDraft.image.src}
              onChange={(event) => setProductDraft({ ...productDraft, image: { ...productDraft.image, src: event.target.value } })} />
            <input aria-label="Image alt text" placeholder="Image description" value={productDraft.image.alt}
              onChange={(event) => setProductDraft({ ...productDraft, image: { ...productDraft.image, alt: event.target.value } })} />
            <input aria-label="Image credit" placeholder="Image credit" value={productDraft.image.credit ?? ""}
              onChange={(event) => setProductDraft({ ...productDraft, image: { ...productDraft.image, credit: event.target.value || undefined } })} />
            <textarea aria-label="Description" placeholder="Product description" value={productDraft.description}
              onChange={(event) => setProductDraft({ ...productDraft, description: event.target.value })} />
            <textarea aria-label="Craft story" placeholder="Craft story" value={productDraft.craftStory}
              onChange={(event) => setProductDraft({ ...productDraft, craftStory: event.target.value })} />
            <textarea aria-label="Layering tip" placeholder="Layering tip" value={productDraft.layeringTip}
              onChange={(event) => setProductDraft({ ...productDraft, layeringTip: event.target.value })} />
            <input aria-label="Top notes" placeholder="Top notes, comma separated" value={productDraft.notes.top.join(", ")}
              onChange={(event) => updateDraftList("top", event.target.value)} />
            <input aria-label="Heart notes" placeholder="Heart notes, comma separated" value={productDraft.notes.heart.join(", ")}
              onChange={(event) => updateDraftList("heart", event.target.value)} />
            <input aria-label="Base notes" placeholder="Base notes, comma separated" value={productDraft.notes.base.join(", ")}
              onChange={(event) => updateDraftList("base", event.target.value)} />
            <input aria-label="Seasonality" placeholder="Seasonality, comma separated" value={productDraft.seasonality.join(", ")}
              onChange={(event) => setProductDraft({
                ...productDraft,
                seasonality: event.target.value
                  .split(",")
                  .map((item) => item.trim())
                  .filter(Boolean),
              })} />
            <input aria-label="Occasions" placeholder="Occasions, comma separated" value={productDraft.occasions.join(", ")}
              onChange={(event) => setProductDraft({
                ...productDraft,
                occasions: event.target.value
                  .split(",")
                  .map((item) => item.trim())
                  .filter(Boolean),
              })} />
            <input aria-label="Rating" type="number" min="1" max="5" step="0.1" value={productDraft.rating}
              onChange={(event) => setProductDraft({ ...productDraft, rating: Number(event.target.value) })} />
            <input aria-label="Review count" type="number" min="0" value={productDraft.reviewCount}
              onChange={(event) => setProductDraft({ ...productDraft, reviewCount: Number(event.target.value) })} />
            <input aria-label="Longevity hours" type="number" min="1" max="36" value={productDraft.longevityHours}
              onChange={(event) => setProductDraft({ ...productDraft, longevityHours: Number(event.target.value) })} />
            <input aria-label="Longevity score" type="number" min="1" max="10" value={productDraft.longevityScore}
              onChange={(event) => setProductDraft({ ...productDraft, longevityScore: Number(event.target.value) })} />
            <input aria-label="Sillage score" type="number" min="1" max="10" value={productDraft.sillageScore}
              onChange={(event) => setProductDraft({ ...productDraft, sillageScore: Number(event.target.value) })} />
            <label className={styles.checkboxField}><input type="checkbox" checked={productDraft.alcoholFree}
              onChange={(event) => setProductDraft({ ...productDraft, alcoholFree: event.target.checked })} /> Alcohol-free</label>
            <label className={styles.checkboxField}><input type="checkbox" checked={productDraft.featured}
              onChange={(event) => setProductDraft({ ...productDraft, featured: event.target.checked })} /> Featured</label>
            <label className={styles.checkboxField}><input type="checkbox" checked={productDraft.bestseller}
              onChange={(event) => setProductDraft({ ...productDraft, bestseller: event.target.checked })} /> Bestseller</label>
            <div className={styles.variantEditor}>
              <div className={styles.variantEditorHeader}>
                <strong>Variants</strong>
                <button type="button" className={styles.secondaryBtn}
                  onClick={() => setProductDraft({
                    ...productDraft,
                    variants: [
                      ...productDraft.variants,
                      {
                        id: `variant-${crypto.randomUUID().slice(0, 8)}`,
                        label: "50ml Signature Flacon",
                        volume: "50ml",
                        price: 100,
                        inStock: true,
                      },
                    ],
                  })}>Add Variant</button>
              </div>
              {productDraft.variants.map((variant, index) => (
                <div className={styles.variantEditorRow} key={variant.id}>
                  <input aria-label={`Variant ${index + 1} label`} placeholder="Label" value={variant.label}
                    onChange={(event) => setProductDraft({ ...productDraft, variants: productDraft.variants.map((item, i) => i === index ? { ...item, label: event.target.value } : item) })} />
                  <input aria-label={`Variant ${index + 1} volume`} placeholder="Volume" value={variant.volume}
                    onChange={(event) => setProductDraft({ ...productDraft, variants: productDraft.variants.map((item, i) => i === index ? { ...item, volume: event.target.value } : item) })} />
                  <input aria-label={`Variant ${index + 1} price`} type="number" min="0" placeholder="Price" value={variant.price}
                    onChange={(event) => setProductDraft({ ...productDraft, variants: productDraft.variants.map((item, i) => i === index ? { ...item, price: Number(event.target.value) } : item) })} />
                  <input aria-label={`Variant ${index + 1} compare price`} type="number" min="0" placeholder="Compare price" value={variant.compareAtPrice ?? ""}
                    onChange={(event) => setProductDraft({ ...productDraft, variants: productDraft.variants.map((item, i) => i === index ? { ...item, compareAtPrice: event.target.value ? Number(event.target.value) : undefined } : item) })} />
                  <label><input type="checkbox" checked={variant.inStock}
                    onChange={(event) => setProductDraft({ ...productDraft, variants: productDraft.variants.map((item, i) => i === index ? { ...item, inStock: event.target.checked } : item) })} /> In stock</label>
                  <button type="button" className={styles.deleteBtn}
                    onClick={() => setProductDraft({ ...productDraft, variants: productDraft.variants.filter((_, i) => i !== index) })}>Remove</button>
                </div>
              ))}
            </div>
            <button type="button" className={styles.primaryBtn} onClick={() => void createProduct()}>
              Add Product
            </button>
          </div>
          <div className={styles.productGrid}>
            {products.map((product) => (
              <article className={styles.productCard} key={product.id}>
                <div>
                  <p className={styles.kicker}>{product.category} · {product.pricingTier}</p>
                  <h3>{product.name}</h3>
                </div>
                <label className={styles.switchRow}>
                  <span>Featured</span>
                  <input
                    type="checkbox"
                    checked={product.featured}
                    onChange={(event) => void updateProduct(product.slug, { featured: event.target.checked })}
                  />
                </label>
                {product.variants.map((variant) => (
                  <label className={styles.variantRow} key={variant.id}>
                    <span>{variant.label}</span>
                    <div className={styles.variantControls}>
                      <input
                        aria-label={`Price for ${variant.label}`}
                        type="number"
                        min="0"
                        value={variant.price}
                        onBlur={(event) => {
                          void updateProduct(product.slug, {
                            variants: product.variants.map((item) =>
                              item.id === variant.id
                                ? { ...item, price: Number(event.target.value) }
                                : item
                            ),
                          });
                        }}
                        onChange={(event) => {
                          const price = Number(event.target.value);
                          setProducts((current) =>
                            current.map((item) =>
                              item.slug === product.slug
                                ? {
                                    ...item,
                                    variants: item.variants.map((entry) =>
                                      entry.id === variant.id ? { ...entry, price } : entry
                                    ),
                                  }
                                : item
                            )
                          );
                        }}
                      />
                      <select
                        value={variant.inStock ? "in" : "out"}
                        onChange={(event) => {
                          const inStock = event.target.value === "in";
                          void updateProduct(product.slug, {
                            variants: product.variants.map((item) =>
                              item.id === variant.id ? { ...item, inStock } : item
                            ),
                          });
                        }}
                      >
                        <option value="in">In stock</option>
                        <option value="out">Out of stock</option>
                      </select>
                    </div>
                  </label>
                ))}
                <button
                  type="button"
                  className={styles.deleteBtn}
                  onClick={() => void deleteProduct(product.slug)}
                >
                  Remove Product
                </button>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => setEditingProduct(JSON.parse(JSON.stringify(product)) as Product)}
                >
                  Edit Full Details
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === "customers" && (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div><p className={styles.kicker}>Client directory</p><h2>Customers & Roles</h2></div>
          </div>
          <div className={styles.cardList}>
            {customers.map((customer) => (
              <article className={styles.customerCard} key={customer.id}>
                <div className={styles.customerAvatar}>{customer.name.charAt(0)}</div>
                <div className={styles.customerInfo}><strong>{customer.name}</strong><span>{customer.email}</span></div>
                <select
                  value={customer.role}
                  onChange={(event) => void updateCustomer(customer.id, event.target.value as PublicUser["role"])}
                  className={styles.select}
                >
                  <option value="customer">Customer</option>
                  <option value="vip">VIP</option>
                  <option value="admin">Admin</option>
                </select>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === "promotions" && (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div><p className={styles.kicker}>Offers</p><h2>Promotions</h2></div>
          </div>
          <div className={styles.locationForm}>
            <input
              aria-label="Promotion code"
              placeholder="Code"
              value={promotionDraft.code}
              onChange={(event) =>
                setPromotionDraft({ ...promotionDraft, code: event.target.value.toUpperCase() })
              }
            />
            <input
              aria-label="Promotion label"
              placeholder="Offer description"
              value={promotionDraft.label}
              onChange={(event) =>
                setPromotionDraft({ ...promotionDraft, label: event.target.value })
              }
            />
            <input
              aria-label="Discount percent"
              type="number"
              min="1"
              max="90"
              value={promotionDraft.discountPercent}
              onChange={(event) =>
                setPromotionDraft({
                  ...promotionDraft,
                  discountPercent: Number(event.target.value),
                })
              }
            />
            <input
              aria-label="Minimum subtotal"
              type="number"
              min="0"
              value={promotionDraft.minSubtotal}
              onChange={(event) =>
                setPromotionDraft({
                  ...promotionDraft,
                  minSubtotal: Number(event.target.value),
                })
              }
            />
            <button type="button" className={styles.primaryBtn} onClick={() => void createPromotion()}>
              Add Promotion
            </button>
          </div>
          <div className={styles.cardList}>
            {promotions.map((promotion) => (
              <article className={styles.promoCard} key={promotion.code}>
                <div><span className={styles.code}>{promotion.code}</span><strong>{promotion.label}</strong></div>
                <div className={styles.promoActions}>
                  <span>{Math.round(promotion.discountRate * 100)}% discount</span>
                  <button
                    type="button"
                    className={promotion.enabled ? styles.enabledBtn : styles.disabledBtn}
                    onClick={() => void updatePromotion(promotion.code, !promotion.enabled)}
                  >
                    {promotion.enabled ? "Enabled" : "Disabled"}
                  </button>
                  <button
                    type="button"
                    className={styles.deleteBtn}
                    onClick={() => void deletePromotion(promotion.code)}
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === "content" && content && (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div><p className={styles.kicker}>Storefront</p><h2>Brand & Concierge Content</h2></div>
          </div>
          <div className={styles.formGrid}>
            {([
              ["announcement", "Announcement"],
              ["brandName", "Brand Name"],
              ["tagline", "Tagline"],
              ["supportEmail", "Support Email"],
              ["supportPhone", "Support Phone"],
              ["supportHours", "Support Hours"],
            ] as Array<[keyof AdminContent, string]>).map(([key, label]) => (
              <label className={styles.field} key={key}>
                <span>{label}</span>
                <input
                  value={String(content[key])}
                  onChange={(event) => setContent({ ...content, [key]: event.target.value })}
                />
              </label>
            ))}
          </div>
          <button type="button" className={styles.primaryBtn} onClick={() => void saveContent()}>
            Save Storefront Content
          </button>

          <div className={styles.contentSubsection}>
            <div className={styles.subsectionHeader}>
              <div><p className={styles.kicker}>Boutiques</p><h3>Locations</h3></div>
            </div>
            <div className={styles.locationForm}>
              {([
                ["city", "City"],
                ["name", "Atelier Name"],
                ["address", "Address"],
                ["hours", "Hours"],
                ["phone", "Phone"],
              ] as Array<[keyof typeof newLocation, string]>).map(([key, label]) => (
                <input
                  key={key}
                  aria-label={label}
                  placeholder={label}
                  value={newLocation[key]}
                  onChange={(event) =>
                    setNewLocation({ ...newLocation, [key]: event.target.value })
                  }
                />
              ))}
              <button type="button" className={styles.primaryBtn} onClick={() => void createLocation()}>
                Add Location
              </button>
            </div>
            <div className={styles.cardList}>
              {locations.map((location) => (
                <article className={styles.locationCard} key={location.id}>
                  <div>
                    <strong>{location.city} — {location.name}</strong>
                    <span>{location.address}</span>
                    <span>{location.hours} · {location.phone}</span>
                  </div>
                  <button
                    type="button"
                    className={styles.deleteBtn}
                    onClick={() => void deleteLocation(location.id)}
                  >
                    Remove
                  </button>
                </article>
              ))}
            </div>
          </div>

          <div className={styles.contentSubsection}>
            <div className={styles.subsectionHeader}>
              <div><p className={styles.kicker}>Checkout</p><h3>Payment Methods</h3></div>
            </div>
            <div className={styles.cardList}>
              {paymentMethods.map((method) => (
                <article className={styles.paymentCard} key={method.id}>
                  <div>
                    <strong>{method.label}</strong>
                    <span>{method.subtitle}</span>
                  </div>
                  <label className={styles.switchRow}>
                    <span>Enabled</span>
                    <input
                      type="checkbox"
                      checked={method.enabled}
                      onChange={(event) =>
                        void updatePaymentMethod(method, { enabled: event.target.checked })
                      }
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Fee</span>
                    <input
                      type="number"
                      min="0"
                      value={method.feeAmount}
                      onBlur={(event) =>
                        void updatePaymentMethod(method, {
                          feeAmount: Number(event.target.value),
                        })
                      }
                      onChange={(event) =>
                        setPaymentMethods((current) =>
                          current.map((item) =>
                            item.id === method.id
                              ? { ...item, feeAmount: Number(event.target.value) }
                              : item
                          )
                        )
                      }
                    />
                  </label>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {editingProduct && (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={() => setEditingProduct(null)}>
          <section
            className={styles.orderModal}
            role="dialog"
            aria-modal="true"
            aria-label={`Edit ${editingProduct.name}`}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div><p className={styles.kicker}>Product editor</p><h2>{editingProduct.name}</h2></div>
              <button type="button" className={styles.closeBtn} onClick={() => setEditingProduct(null)}>Close</button>
            </div>
            <div className={styles.productEditGrid}>
              {([
                ["name", "Name"],
                ["subtitle", "Subtitle"],
                ["concentration", "Concentration"],
                ["oilBase", "Oil base"],
                ["pairedSlug", "Paired slug"],
              ] as Array<[keyof Product, string]>).map(([key, label]) => (
                <label className={styles.field} key={key}>
                  <span>{label}</span>
                  <input
                    value={String(editingProduct[key] ?? "")}
                    onChange={(event) => setEditingProduct({ ...editingProduct, [key]: event.target.value })}
                  />
                </label>
              ))}
              <label className={styles.field}>
                <span>Category</span>
                <select value={editingProduct.category}
                  onChange={(event) => setEditingProduct({ ...editingProduct, category: event.target.value as Product["category"] })}>
                  <option value="fragrance">Fragrance</option><option value="oil">Oil</option><option value="deal">Deal</option>
                </select>
              </label>
              <label className={styles.field}>
                <span>Pricing tier</span>
                <select value={editingProduct.pricingTier}
                  onChange={(event) => setEditingProduct({ ...editingProduct, pricingTier: event.target.value as Product["pricingTier"] })}>
                  <option value="regular">Regular</option><option value="sale">Sale</option><option value="deal">Deal</option>
                </select>
              </label>
              <label className={styles.field}>
                <span>Scent family</span>
                <select value={editingProduct.scentFamily}
                  onChange={(event) => setEditingProduct({ ...editingProduct, scentFamily: event.target.value as Product["scentFamily"] })}>
                  {["Oud & Resin", "Botanical Citrus", "Velvet Floral", "Spiced Amber", "Green Moss & Vetiver"].map((family) =>
                    <option key={family} value={family}>{family}</option>)}
                </select>
              </label>
              <label className={styles.field}>
                <span>Deal tag</span>
                <input value={editingProduct.dealTag ?? ""}
                  onChange={(event) => setEditingProduct({ ...editingProduct, dealTag: event.target.value || undefined })} />
              </label>
            </div>
            <div className={styles.productEditGrid}>
              {([
                ["description", "Description"],
                ["craftStory", "Craft story"],
                ["layeringTip", "Layering tip"],
              ] as Array<[keyof Product, string]>).map(([key, label]) => (
                <label className={styles.field} key={key}>
                  <span>{label}</span>
                  <textarea value={String(editingProduct[key] ?? "")}
                    onChange={(event) => setEditingProduct({ ...editingProduct, [key]: event.target.value })} />
                </label>
              ))}
            </div>
            <div className={styles.productEditGrid}>
              <label className={styles.field}>
                <span>Top notes</span>
                <input value={editingProduct.notes.top.join(", ")}
                  onChange={(event) => setEditingProduct({
                    ...editingProduct,
                    notes: {
                      ...editingProduct.notes,
                      top: event.target.value.split(",").map((item) => item.trim()).filter(Boolean),
                    },
                  })} />
              </label>
              <label className={styles.field}>
                <span>Heart notes</span>
                <input value={editingProduct.notes.heart.join(", ")}
                  onChange={(event) => setEditingProduct({
                    ...editingProduct,
                    notes: {
                      ...editingProduct.notes,
                      heart: event.target.value.split(",").map((item) => item.trim()).filter(Boolean),
                    },
                  })} />
              </label>
              <label className={styles.field}>
                <span>Base notes</span>
                <input value={editingProduct.notes.base.join(", ")}
                  onChange={(event) => setEditingProduct({
                    ...editingProduct,
                    notes: {
                      ...editingProduct.notes,
                      base: event.target.value.split(",").map((item) => item.trim()).filter(Boolean),
                    },
                  })} />
              </label>
              <label className={styles.field}>
                <span>Seasonality</span>
                <input value={editingProduct.seasonality.join(", ")}
                  onChange={(event) => setEditingProduct({
                    ...editingProduct,
                    seasonality: event.target.value.split(",").map((item) => item.trim()).filter(Boolean),
                  })} />
              </label>
              <label className={styles.field}>
                <span>Occasions</span>
                <input value={editingProduct.occasions.join(", ")}
                  onChange={(event) => setEditingProduct({
                    ...editingProduct,
                    occasions: event.target.value.split(",").map((item) => item.trim()).filter(Boolean),
                  })} />
              </label>
              <label className={styles.field}><span>Image source</span><input value={editingProduct.image.src}
                onChange={(event) => setEditingProduct({ ...editingProduct, image: { ...editingProduct.image, src: event.target.value } })} /></label>
              <label className={styles.field}><span>Image alt</span><input value={editingProduct.image.alt}
                onChange={(event) => setEditingProduct({ ...editingProduct, image: { ...editingProduct.image, alt: event.target.value } })} /></label>
              <label className={styles.field}><span>Image credit</span><input value={editingProduct.image.credit ?? ""}
                onChange={(event) => setEditingProduct({ ...editingProduct, image: { ...editingProduct.image, credit: event.target.value || undefined } })} /></label>
            </div>
            <div className={styles.productEditGrid}>
              {([
                ["rating", "Rating"],
                ["reviewCount", "Review count"],
                ["longevityHours", "Longevity hours"],
                ["longevityScore", "Longevity score"],
                ["sillageScore", "Sillage score"],
              ] as Array<[keyof Product, string]>).map(([key, label]) => (
                <label className={styles.field} key={key}>
                  <span>{label}</span>
                  <input type="number" value={Number(editingProduct[key])}
                    onChange={(event) => setEditingProduct({ ...editingProduct, [key]: Number(event.target.value) })} />
                </label>
              ))}
              <label className={styles.checkboxField}><input type="checkbox" checked={editingProduct.alcoholFree}
                onChange={(event) => setEditingProduct({ ...editingProduct, alcoholFree: event.target.checked })} /> Alcohol-free</label>
              <label className={styles.checkboxField}><input type="checkbox" checked={editingProduct.featured}
                onChange={(event) => setEditingProduct({ ...editingProduct, featured: event.target.checked })} /> Featured</label>
              <label className={styles.checkboxField}><input type="checkbox" checked={editingProduct.bestseller}
                onChange={(event) => setEditingProduct({ ...editingProduct, bestseller: event.target.checked })} /> Bestseller</label>
            </div>
            <div className={styles.variantEditor}>
              <div className={styles.variantEditorHeader}>
                <strong>Variants</strong>
                <button type="button" className={styles.secondaryBtn}
                  onClick={() => setEditingProduct({
                    ...editingProduct,
                    variants: [...editingProduct.variants, {
                      id: `variant-${crypto.randomUUID().slice(0, 8)}`,
                      label: "50ml Signature Flacon",
                      volume: "50ml",
                      price: 100,
                      inStock: true,
                    }],
                  })}>Add Variant</button>
              </div>
              {editingProduct.variants.map((variant, index) => (
                <div className={styles.variantEditorRow} key={variant.id}>
                  {([
                    ["label", "Label"],
                    ["volume", "Volume"],
                  ] as Array<[keyof typeof variant, string]>).map(([key, label]) => (
                    <input key={key} aria-label={label} value={String(variant[key] ?? "")}
                      onChange={(event) => setEditingProduct({
                        ...editingProduct,
                        variants: editingProduct.variants.map((item, i) =>
                          i === index ? { ...item, [key]: event.target.value } : item),
                      })} />
                  ))}
                  <input aria-label="Variant price" type="number" min="0" value={variant.price}
                    onChange={(event) => setEditingProduct({
                      ...editingProduct,
                      variants: editingProduct.variants.map((item, i) =>
                        i === index ? { ...item, price: Number(event.target.value) } : item),
                    })} />
                  <input aria-label="Compare at price" type="number" min="0" value={variant.compareAtPrice ?? ""}
                    onChange={(event) => setEditingProduct({
                      ...editingProduct,
                      variants: editingProduct.variants.map((item, i) =>
                        i === index ? {
                          ...item,
                          compareAtPrice: event.target.value ? Number(event.target.value) : undefined,
                        } : item),
                    })} />
                  <label><input type="checkbox" checked={variant.inStock}
                    onChange={(event) => setEditingProduct({
                      ...editingProduct,
                      variants: editingProduct.variants.map((item, i) =>
                        i === index ? { ...item, inStock: event.target.checked } : item),
                    })} /> In stock</label>
                  <button type="button" className={styles.deleteBtn}
                    onClick={() => setEditingProduct({
                      ...editingProduct,
                      variants: editingProduct.variants.filter((_, i) => i !== index),
                    })}>Remove</button>
                </div>
              ))}
            </div>
            <div className={styles.modalActions}>
              <button type="button" className={styles.secondaryBtn} onClick={() => setEditingProduct(null)}>Cancel</button>
              <button type="button" className={styles.primaryBtn} onClick={() => void saveProductEdit()}>Save Full Details</button>
            </div>
          </section>
        </div>
      )}

      {selectedOrder && (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={() => setSelectedOrder(null)}>
          <section
            className={styles.orderModal}
            role="dialog"
            aria-modal="true"
            aria-label={`Order ${selectedOrder.orderNumber}`}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.kicker}>Order details</p>
                <h2>{selectedOrder.orderNumber}</h2>
                <span>{new Date(selectedOrder.createdAt).toLocaleString()}</span>
              </div>
              <button type="button" className={styles.closeBtn} onClick={() => setSelectedOrder(null)}>
                Close
              </button>
            </div>

            <div className={styles.detailGrid}>
              <div>
                <span>Customer</span>
                <strong>{selectedOrder.customerName ?? "Guest customer"}</strong>
                <p>{selectedOrder.customerEmail ?? "No email"}</p>
              </div>
              <div>
                <span>Status</span>
                <strong className={styles.status}>{selectedOrder.status}</strong>
              </div>
              <div>
                <span>Payment</span>
                <strong>{selectedOrder.paymentMethod}</strong>
                {selectedOrder.paymentReference && <p>Reference: {selectedOrder.paymentReference}</p>}
              </div>
            </div>

            <div className={styles.shippingDetail}>
              <p className={styles.kicker}>Shipping address</p>
              {selectedOrder.shippingAddress ? (
                <>
                  <strong>{selectedOrder.shippingAddress.fullName}</strong>
                  <span>{selectedOrder.shippingAddress.addressLine1}</span>
                  <span>
                    {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.postalCode}
                  </span>
                  <span>{selectedOrder.shippingAddress.country}</span>
                  <span>{selectedOrder.shippingAddress.phone}</span>
                </>
              ) : (
                <span>{selectedOrder.shippingCity}</span>
              )}
            </div>

            <div className={styles.orderItems}>
              {selectedOrder.items.map((item) => (
                <div className={styles.modalItem} key={`${selectedOrder.id}-${item.slug}`}>
                  <div>
                    <strong>{item.title}</strong>
                    <span>{item.size} · Qty {item.quantity}</span>
                  </div>
                  <strong>Rs {(item.unitPrice * item.quantity).toFixed(2)}</strong>
                </div>
              ))}
            </div>

            <div className={styles.totals}>
              <div><span>Subtotal</span><strong>Rs {selectedOrder.subtotal.toFixed(2)}</strong></div>
              {selectedOrder.discount != null && selectedOrder.discount > 0 && (
                <div><span>Discount {selectedOrder.promoCode ? `(${selectedOrder.promoCode})` : ""}</span><strong>-Rs {selectedOrder.discount.toFixed(2)}</strong></div>
              )}
              <div><span>Shipping</span><strong>Rs {selectedOrder.shipping.toFixed(2)}</strong></div>
              <div className={styles.grandTotal}><span>Total</span><strong>Rs {selectedOrder.total.toFixed(2)}</strong></div>
            </div>

            <div className={styles.modalActions}>
              <select
                className={styles.select}
                value={selectedOrder.status}
                onChange={(event) =>
                  void updateOrder(
                    selectedOrder.id,
                    event.target.value as OrderStatus
                  )
                }
              >
                {["pending", "processing", "shipped", "delivered", "cancelled"].map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
              <button
                type="button"
                className={styles.deleteBtn}
                onClick={() => void deleteOrder(selectedOrder.id)}
              >
                Delete Order
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
