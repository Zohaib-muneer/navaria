"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Boxes,
  Check,
  ChevronUp,
  CircleDollarSign,
  Clock,
  Download,
  LayoutDashboard,
  Package,
  Pencil,
  Plus,
  Search,
  Settings,
  Sparkles,
  Tag,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type { Product, StoreLocation } from "@/lib/schemas";
import type { PublicUser, UserOrder, OrderStatus } from "@/lib/user-schemas";
import type { Promotion, AdminContent } from "@/lib/admin-store";
import type { PaymentMethodConfig } from "@/data/payment-methods";
import styles from "./page.module.css";

function refreshPublicStorefrontConfig() {
  window.dispatchEvent(new Event("navaria:storefront-config-updated"));
}

function getApiErrorMessage(payload: unknown, fallback: string) {
  if (!payload || typeof payload !== "object") return fallback;

  const record = payload as Record<string, unknown>;
  const text = (value: unknown): string | undefined => {
    if (typeof value === "string" && value.trim()) return value;
    if (Array.isArray(value)) {
      const messages = value
        .map(text)
        .filter((message): message is string => Boolean(message));
      return messages.length ? messages.join("; ") : undefined;
    }
    return undefined;
  };
  const parts = [text(record.error), text(record.message), text(record.details)]
    .filter((part): part is string => Boolean(part))
    .filter((part, index, values) => values.indexOf(part) === index);
  return parts.length ? parts.join(": ") : fallback;
}

async function encodeProductImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Choose an image file.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Choose an image smaller than 5 MB.");
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to process this image.");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.8)
  );
  if (!blob) throw new Error("Unable to process this image.");
  if (blob.size > 700 * 1024) {
    throw new Error(
      "This image is too large after compression. Choose another image."
    );
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Unable to read this image."));
    reader.onerror = () => reject(new Error("Unable to read this image."));
    reader.readAsDataURL(blob);
  });
}

function makeProductPlaceholderImage(name: string) {
  const escapedName = name.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[character] ?? character
  );
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800"><rect width="800" height="800" fill="#f3efe7"/><path d="M330 270h140v70h55v250H275V340h55z" fill="#1b4332"/><path d="M350 230h100v40H350z" fill="#c5a059"/><text x="400" y="660" text-anchor="middle" fill="#1b4332" font-family="sans-serif" font-size="32">${escapedName.slice(0, 40)}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

type Tab =
  | "overview"
  | "orders"
  | "products"
  | "customers"
  | "promotions"
  | "content";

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

interface ToastState {
  type: "success" | "error";
  message: string;
}

const TABS: Array<{ id: Tab; label: string; icon: typeof LayoutDashboard }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: Package },
  { id: "products", label: "Products", icon: Boxes },
  { id: "customers", label: "Customers", icon: Users },
  { id: "promotions", label: "Promotions", icon: Tag },
  { id: "content", label: "Content", icon: Settings },
];

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const SCENT_FAMILIES: Product["scentFamily"][] = [
  "Oud & Resin",
  "Botanical Citrus",
  "Velvet Floral",
  "Spiced Amber",
  "Green Moss & Vetiver",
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
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodConfig[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState<ToastState | null>(null);

  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    "all" | OrderStatus
  >("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<UserOrder | null>(null);

  const [productSearch, setProductSearch] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState<
    "all" | Product["category"]
  >("all");
  const [composerOpen, setComposerOpen] = useState(true);

  const [customerSearch, setCustomerSearch] = useState("");
  const [customerRoleFilter, setCustomerRoleFilter] = useState<
    "all" | PublicUser["role"]
  >("all");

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

  function notify(type: "success" | "error", message: string) {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, 4200);
  }

  useEffect(() => {
    void loadAll();
  }, []);

  async function loadAll() {
    setLoading(true);
    const [
      overviewRes,
      ordersRes,
      productsRes,
      customersRes,
      promotionsRes,
      contentRes,
    ] = await Promise.all([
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
    setBusyAction(`order-${orderId}`);
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    setBusyAction(null);
    if (res.ok) {
      if (selectedOrder?.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status });
      }
      notify("success", `Order status updated to ${status}.`);
      await loadAll();
    } else {
      notify("error", "Unable to update order status.");
    }
  }

  async function deleteOrder(orderId: string) {
    setBusyAction(`delete-order-${orderId}`);
    const res = await fetch("/api/admin/orders", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    setBusyAction(null);
    if (res.ok) {
      setSelectedOrder(null);
      notify("success", "Order removed.");
      await loadAll();
    } else {
      notify("error", "Unable to delete order.");
    }
  }

  async function updateProduct(
    slug: string,
    updates: Partial<Product>
  ): Promise<boolean> {
    setBusyAction(`update-product-${slug}`);
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, updates }),
    });
    setBusyAction(null);
    if (!res.ok) {
      const result: unknown = await res.json().catch(() => null);
      const msg = `${getApiErrorMessage(result, "Unable to update product.")} (HTTP ${res.status})`;
      setFormError(msg);
      notify("error", msg);
      return false;
    }
    setFormError("");
    notify("success", "Catalog changes saved.");
    await loadAll();
    return true;
  }

  async function saveProductEdit() {
    if (!editingProduct) return;
    if (await updateProduct(editingProduct.slug, editingProduct)) {
      setEditingProduct(null);
    }
  }

  function updateDraftList(field: "top" | "heart" | "base", value: string) {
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
    const name = productDraft.name.trim() || "New Product";
    const slug =
      productDraft.slug.trim() ||
      `${
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || "new-product"
      }-${crypto.randomUUID().slice(0, 8)}`;
    const boundedNumber = (
      value: number,
      fallback: number,
      minimum: number,
      maximum = Number.POSITIVE_INFINITY
    ) =>
      Number.isFinite(value) && value >= minimum && value <= maximum
        ? value
        : fallback;

    const draft = {
      ...productDraft,
      name,
      slug,
      subtitle: productDraft.subtitle.trim() || name,
      description:
        productDraft.description.trim() || `${name} details will be added soon.`,
      rating: boundedNumber(productDraft.rating, 5, 1, 5),
      reviewCount: boundedNumber(productDraft.reviewCount, 0, 0),
      longevityHours: boundedNumber(productDraft.longevityHours, 10, 1, 36),
      longevityScore: boundedNumber(productDraft.longevityScore, 8, 1, 10),
      sillageScore: boundedNumber(productDraft.sillageScore, 8, 1, 10),
      notes: {
        top: productDraft.notes.top.length
          ? productDraft.notes.top
          : ["Fresh botanicals"],
        heart: productDraft.notes.heart.length
          ? productDraft.notes.heart
          : ["Botanical heart"],
        base: productDraft.notes.base.length
          ? productDraft.notes.base
          : ["Soft woods"],
      },
      image: productDraft.image.src
        ? {
            ...productDraft.image,
            alt: productDraft.image.alt.trim() || `${name} product image`,
          }
        : {
            src: makeProductPlaceholderImage(name),
            alt: `${name} product image placeholder`,
          },
      variants:
        productDraft.variants.length > 0
          ? productDraft.variants.map((variant, index) => ({
              ...variant,
              label: variant.label.trim() || `Variant ${index + 1}`,
              volume: /^\d+/.test(variant.volume) ? variant.volume : "50ml",
              price: boundedNumber(variant.price, 100, 0.01),
              compareAtPrice:
                variant.compareAtPrice && variant.compareAtPrice > 0
                  ? variant.compareAtPrice
                  : undefined,
            }))
          : [
              {
                id: `variant-${crypto.randomUUID().slice(0, 8)}`,
                label: "50ml Signature Flacon",
                volume: "50ml",
                price: 100,
                inStock: true,
              },
            ],
    };

    try {
      setBusyAction("create-product");
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      if (!res.ok) {
        const result: unknown = await res.json().catch(() => null);
        throw new Error(
          `${getApiErrorMessage(result, "Unable to save product.")} (HTTP ${res.status})`
        );
      }
      setFormError("");
      setProductDraft(emptyProduct);
      notify("success", `${name} added to the Navaria collection.`);
      await loadAll();
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Unable to save product.";
      setFormError(msg);
      notify("error", msg);
    } finally {
      setBusyAction(null);
    }
  }

  async function setDraftImage(file: File | undefined) {
    if (!file) return;
    try {
      const src = await encodeProductImage(file);
      setProductDraft((current) => ({
        ...current,
        image: { src, alt: current.name.trim() || file.name },
      }));
      setFormError("");
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Unable to process image."
      );
    }
  }

  async function setEditingImage(file: File | undefined) {
    if (!file || !editingProduct) return;
    try {
      const src = await encodeProductImage(file);
      setEditingProduct({
        ...editingProduct,
        image: { ...editingProduct.image, src },
      });
      setFormError("");
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Unable to process image."
      );
    }
  }

  async function deleteProduct(slug: string) {
    const res = await fetch("/api/admin/products", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    });
    if (res.ok) {
      notify("success", "Product archived from storefront.");
      await loadAll();
    }
  }

  async function updateCustomer(userId: string, role: PublicUser["role"]) {
    const res = await fetch("/api/admin/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role }),
    });
    if (res.ok) {
      notify("success", `Customer tier updated to ${role.toUpperCase()}.`);
      await loadAll();
    }
  }

  async function updatePromotion(code: string, enabled: boolean) {
    const res = await fetch("/api/admin/promotions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, enabled }),
    });
    if (res.ok) {
      notify("success", `Offer ${code} ${enabled ? "enabled" : "paused"}.`);
      await loadAll();
    }
  }

  async function createPromotion() {
    if (!promotionDraft.code.trim()) return;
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
      notify("success", `Promotion ${promotionDraft.code} created.`);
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
    if (res.ok) {
      notify("success", `Promotion ${code} removed.`);
      await loadAll();
    }
  }

  async function saveContent() {
    if (!content) return;
    setBusyAction("save-content");
    const response = await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(content),
    });
    setBusyAction(null);
    if (!response.ok) {
      const result = await response.json();
      setFormError(result.error ?? "Unable to save storefront content.");
      return;
    }
    setFormError("");
    notify("success", "Brand & concierge content published.");
    refreshPublicStorefrontConfig();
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
      notify("success", "Boutique location added.");
      refreshPublicStorefrontConfig();
      await loadAll();
    }
  }

  async function deleteLocation(locationId: string) {
    const res = await fetch("/api/admin/content", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "location", locationId }),
    });
    if (res.ok) {
      notify("success", "Boutique location removed.");
      refreshPublicStorefrontConfig();
      await loadAll();
    }
  }

  async function saveLocation(location: StoreLocation) {
    const response = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "location", location }),
    });
    if (!response.ok) {
      const result = await response.json();
      setFormError(result.error ?? "Unable to save location.");
      return;
    }
    setFormError("");
    notify("success", `${location.city} boutique updated.`);
    refreshPublicStorefrontConfig();
    await loadAll();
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
    if (res.ok) {
      notify("success", `${method.label} payment settings saved.`);
      await loadAll();
    }
  }

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      if (orderStatusFilter !== "all" && order.status !== orderStatusFilter) {
        return false;
      }
      const date = order.createdAt.slice(0, 10);
      if (dateFrom && date < dateFrom) return false;
      if (dateTo && date > dateTo) return false;
      if (!q) return true;
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        order.shippingCity.toLowerCase().includes(q) ||
        (order.customerName?.toLowerCase().includes(q) ?? false) ||
        (order.customerEmail?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [orders, orderStatusFilter, dateFrom, dateTo, orderSearch]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((product) => {
      if (
        productCategoryFilter !== "all" &&
        product.category !== productCategoryFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.slug.toLowerCase().includes(q) ||
        product.scentFamily.toLowerCase().includes(q)
      );
    });
  }, [products, productSearch, productCategoryFilter]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    return customers.filter((customer) => {
      if (
        customerRoleFilter !== "all" &&
        customer.role !== customerRoleFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        customer.name.toLowerCase().includes(q) ||
        customer.email.toLowerCase().includes(q)
      );
    });
  }, [customers, customerSearch, customerRoleFilter]);

  function exportOrders() {
    const csv = [
      ["Order", "Customer", "Status", "Total", "Date"].join(","),
      ...filteredOrders.map((order) =>
        [
          order.orderNumber,
          order.shippingCity,
          order.status,
          order.total,
          order.createdAt,
        ]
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

  if (loading) {
    return (
      <div className={styles.loading}>
        <Sparkles size={20} />
        <span>Curating atelier operations...</span>
      </div>
    );
  }

  return (
    <div className={styles.console}>
      <header className={styles.atelierHeader}>
        <div>
          <p className={styles.kicker}>Navaria Haute Parfumerie</p>
          <h1 className={styles.atelierTitle}>Atelier Operations Console</h1>
        </div>
        <div className={styles.headerMeta}>
          <span className={styles.pillMeta}>
            <Boxes size={14} /> {products.length} Creations
          </span>
          <span className={styles.pillMeta}>
            <Clock size={14} /> {overview?.metrics.pendingOrders ?? 0} Pending
          </span>
        </div>
      </header>

      {toast && (
        <div
          role="status"
          className={`${styles.toast} ${
            toast.type === "error" ? styles.toastError : styles.toastSuccess
          }`}
        >
          {toast.type === "success" ? <Check size={16} /> : <X size={16} />}
          <span>{toast.message}</span>
          <button
            type="button"
            className={styles.toastClose}
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <nav className={styles.tabs} aria-label="Admin sections">
        {TABS.map((item) => {
          const Icon = item.icon;
          const badge =
            item.id === "orders"
              ? overview?.metrics.pendingOrders
              : item.id === "products"
              ? products.length
              : item.id === "customers"
              ? customers.length
              : undefined;
          return (
            <button
              key={item.id}
              type="button"
              className={`${styles.tab} ${
                tab === item.id ? styles.tabActive : ""
              }`}
              onClick={() => setTab(item.id)}
            >
              <Icon size={16} strokeWidth={1.8} />
              <span>{item.label}</span>
              {badge !== undefined && badge > 0 && (
                <span className={styles.tabBadge}>{badge}</span>
              )}
            </button>
          );
        })}
      </nav>

      {tab === "overview" && overview && (
        <section>
          <div className={styles.metrics}>
            <article className={styles.metric}>
              <div className={styles.metricTop}>
                <span>Net Revenue</span>
                <CircleDollarSign size={18} />
              </div>
              <strong>Rs {overview.metrics.revenue.toFixed(2)}</strong>
              <small>Completed &amp; active orders</small>
            </article>

            <button
              type="button"
              className={`${styles.metric} ${styles.metricInteractive}`}
              onClick={() => setTab("orders")}
            >
              <div className={styles.metricTop}>
                <span>Total Orders</span>
                <Package size={18} />
              </div>
              <strong>{overview.metrics.orders}</strong>
              <small>
                {overview.metrics.pendingOrders} awaiting fulfillment →
              </small>
            </button>

            <button
              type="button"
              className={`${styles.metric} ${styles.metricInteractive}`}
              onClick={() => setTab("customers")}
            >
              <div className={styles.metricTop}>
                <span>Clientele</span>
                <Users size={18} />
              </div>
              <strong>{overview.metrics.customers}</strong>
              <small>Registered &amp; VIP profiles →</small>
            </button>

            <button
              type="button"
              className={`${styles.metric} ${styles.metricInteractive}`}
              onClick={() => setTab("products")}
            >
              <div className={styles.metricTop}>
                <span>Low Stock Alerts</span>
                <Boxes size={18} />
              </div>
              <strong>{overview.metrics.lowStock}</strong>
              <small>{overview.metrics.variants} bottle variants active →</small>
            </button>
          </div>

          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <p className={styles.kicker}>Live Activity</p>
                <h2>Recent Orders</h2>
              </div>
              <div className={styles.headerActions}>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => setTab("orders")}
                >
                  View All
                </button>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={exportOrders}
                >
                  <Download size={14} />
                  Export CSV
                </button>
              </div>
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Destination</th>
                    <th>Status</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className={styles.tableRowClick}
                      onClick={() => setSelectedOrder(order)}
                    >
                      <td className={styles.orderCell}>{order.orderNumber}</td>
                      <td>{order.shippingCity}</td>
                      <td>
                        <span
                          className={`${styles.status} ${
                            styles[`status_${order.status}`] ?? ""
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td>
                        <strong>Rs {order.total.toFixed(2)}</strong>
                      </td>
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
            <div>
              <p className={styles.kicker}>Fulfillment</p>
              <h2>Orders</h2>
            </div>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={exportOrders}
            >
              <Download size={14} />
              Export CSV
            </button>
          </div>

          <div className={styles.filterPills}>
            {(["all", ...ORDER_STATUSES] as const).map((status) => (
              <button
                key={status}
                type="button"
                className={`${styles.filterPill} ${
                  orderStatusFilter === status ? styles.filterPillActive : ""
                }`}
                onClick={() => setOrderStatusFilter(status)}
              >
                {status === "all" ? "All Orders" : status}
              </button>
            ))}
          </div>

          <div className={styles.orderFilters}>
            <label className={styles.searchWrap}>
              <span>Search</span>
              <div className={styles.searchBox}>
                <Search size={15} />
                <input
                  type="search"
                  placeholder="Order #, city, customer..."
                  value={orderSearch}
                  onChange={(event) => setOrderSearch(event.target.value)}
                />
              </div>
            </label>
            <label>
              <span>From date</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(event) => setDateFrom(event.target.value)}
              />
            </label>
            <label>
              <span>To date</span>
              <input
                type="date"
                value={dateTo}
                onChange={(event) => setDateTo(event.target.value)}
              />
            </label>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => {
                setOrderSearch("");
                setOrderStatusFilter("all");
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
                <div>
                  <span>Destination</span>
                  <strong>{order.shippingCity}</strong>
                </div>
                <div>
                  <span>Payment</span>
                  <strong>{order.paymentMethod}</strong>
                </div>
                <div>
                  <span>Total</span>
                  <strong>Rs {order.total.toFixed(2)}</strong>
                </div>
                <select
                  aria-label={`Status for ${order.orderNumber}`}
                  value={order.status}
                  disabled={busyAction === `order-${order.id}`}
                  onChange={(event) =>
                    void updateOrder(
                      order.id,
                      event.target.value as OrderStatus
                    )
                  }
                  className={styles.select}
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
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
            <div>
              <p className={styles.kicker}>Catalog</p>
              <h2>Products &amp; Inventory</h2>
            </div>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={() => setComposerOpen((prev) => !prev)}
            >
              {composerOpen ? <ChevronUp size={15} /> : <Plus size={15} />}
              <span>{composerOpen ? "Hide Composer" : "New Creation"}</span>
            </button>
          </div>

          {formError && (
            <p role="alert" className={styles.errorBanner}>
              {formError}
            </p>
          )}

          {composerOpen && (
            <div className={styles.composerShell}>
              <div className={styles.composerSection}>
                <h3 className={styles.sectionHeading}>
                  1. Identity &amp; Classification
                </h3>
                <div className={styles.composerGrid}>
                  <label className={styles.field}>
                    <span>Product name</span>
                    <input
                      aria-label="Product name"
                      placeholder="e.g. Velvet Oud Noir"
                      value={productDraft.name}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          name: event.target.value,
                        })
                      }
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Product slug (optional)</span>
                    <input
                      aria-label="Product slug"
                      placeholder="auto-generated-from-name"
                      value={productDraft.slug}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          slug: event.target.value,
                        })
                      }
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Subtitle</span>
                    <input
                      aria-label="Product subtitle"
                      placeholder="Smoked Cedar, Saffron & Amber"
                      value={productDraft.subtitle}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          subtitle: event.target.value,
                        })
                      }
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Category</span>
                    <select
                      aria-label="Product category"
                      value={productDraft.category}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          category: event.target.value as Product["category"],
                        })
                      }
                    >
                      <option value="fragrance">Fragrance</option>
                      <option value="oil">Pure Oil</option>
                      <option value="deal">Deal</option>
                    </select>
                  </label>
                  <label className={styles.field}>
                    <span>Pricing tier</span>
                    <select
                      aria-label="Pricing tier"
                      value={productDraft.pricingTier}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          pricingTier: event.target
                            .value as Product["pricingTier"],
                        })
                      }
                    >
                      <option value="regular">Regular</option>
                      <option value="sale">Sale</option>
                      <option value="deal">Deal</option>
                    </select>
                  </label>
                  <label className={styles.field}>
                    <span>Deal tag</span>
                    <input
                      aria-label="Deal tag"
                      placeholder="Limited Edition"
                      value={productDraft.dealTag ?? ""}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          dealTag: event.target.value || undefined,
                        })
                      }
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Scent family</span>
                    <select
                      aria-label="Scent family"
                      value={productDraft.scentFamily}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          scentFamily: event.target
                            .value as Product["scentFamily"],
                        })
                      }
                    >
                      {SCENT_FAMILIES.map((family) => (
                        <option key={family} value={family}>
                          {family}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className={styles.field}>
                    <span>Concentration</span>
                    <input
                      aria-label="Concentration"
                      value={productDraft.concentration}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          concentration: event.target.value,
                        })
                      }
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Oil base</span>
                    <input
                      aria-label="Oil base"
                      placeholder="Sandalwood carrier (if oil)"
                      value={productDraft.oilBase ?? ""}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          oilBase: event.target.value || undefined,
                        })
                      }
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Paired product slug</span>
                    <input
                      aria-label="Paired product slug"
                      placeholder="neroli-white-tea-oil"
                      value={productDraft.pairedSlug ?? ""}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          pairedSlug: event.target.value || undefined,
                        })
                      }
                    />
                  </label>
                </div>
              </div>

              <div className={styles.composerSection}>
                <h3 className={styles.sectionHeading}>
                  2. Olfactory Pyramid &amp; Craft Story
                </h3>
                <div className={styles.composerGridThree}>
                  <label className={styles.field}>
                    <span>Top notes (comma separated)</span>
                    <input
                      aria-label="Top notes"
                      placeholder="Bergamot, Saffron"
                      value={productDraft.notes.top.join(", ")}
                      onChange={(event) =>
                        updateDraftList("top", event.target.value)
                      }
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Heart notes (comma separated)</span>
                    <input
                      aria-label="Heart notes"
                      placeholder="Taif Rose, Incense"
                      value={productDraft.notes.heart.join(", ")}
                      onChange={(event) =>
                        updateDraftList("heart", event.target.value)
                      }
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Base notes (comma separated)</span>
                    <input
                      aria-label="Base notes"
                      placeholder="Dark Oud, Labdanum"
                      value={productDraft.notes.base.join(", ")}
                      onChange={(event) =>
                        updateDraftList("base", event.target.value)
                      }
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Description</span>
                    <textarea
                      aria-label="Description"
                      value={productDraft.description}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          description: event.target.value,
                        })
                      }
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Craft story</span>
                    <textarea
                      aria-label="Craft story"
                      value={productDraft.craftStory}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          craftStory: event.target.value,
                        })
                      }
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Layering tip</span>
                    <textarea
                      aria-label="Layering tip"
                      value={productDraft.layeringTip}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          layeringTip: event.target.value,
                        })
                      }
                    />
                  </label>
                </div>
              </div>

              <div className={styles.composerSection}>
                <h3 className={styles.sectionHeading}>
                  3. Performance &amp; Imagery
                </h3>
                <div className={styles.composerGrid}>
                  <label className={styles.field}>
                    <span>Seasonality (comma separated)</span>
                    <input
                      aria-label="Seasonality"
                      placeholder="Autumn, Winter"
                      value={productDraft.seasonality.join(", ")}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          seasonality: event.target.value
                            .split(",")
                            .map((item) => item.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Occasions (comma separated)</span>
                    <input
                      aria-label="Occasions"
                      placeholder="Evening, Signature"
                      value={productDraft.occasions.join(", ")}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          occasions: event.target.value
                            .split(",")
                            .map((item) => item.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Rating</span>
                    <input
                      aria-label="Rating"
                      type="number"
                      min="1"
                      max="5"
                      step="0.1"
                      value={productDraft.rating}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          rating: Number(event.target.value),
                        })
                      }
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Review count</span>
                    <input
                      aria-label="Review count"
                      type="number"
                      min="0"
                      value={productDraft.reviewCount}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          reviewCount: Number(event.target.value),
                        })
                      }
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Longevity hours</span>
                    <input
                      aria-label="Longevity hours"
                      type="number"
                      min="1"
                      max="36"
                      value={productDraft.longevityHours}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          longevityHours: Number(event.target.value),
                        })
                      }
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Longevity score (1–10)</span>
                    <input
                      aria-label="Longevity score"
                      type="number"
                      min="1"
                      max="10"
                      value={productDraft.longevityScore}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          longevityScore: Number(event.target.value),
                        })
                      }
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Sillage score (1–10)</span>
                    <input
                      aria-label="Sillage score"
                      type="number"
                      min="1"
                      max="10"
                      value={productDraft.sillageScore}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          sillageScore: Number(event.target.value),
                        })
                      }
                    />
                  </label>

                  <div className={styles.imageUploadCard}>
                    <label className={styles.field}>
                      <span>Product image</span>
                      <input
                        aria-label="Product image upload"
                        type="file"
                        accept="image/*"
                        onChange={(event) =>
                          void setDraftImage(event.target.files?.[0])
                        }
                      />
                    </label>
                    {productDraft.image.src && (
                      <Image
                        src={productDraft.image.src}
                        alt={productDraft.image.alt}
                        width={84}
                        height={84}
                        unoptimized
                        className={styles.uploadPreview}
                      />
                    )}
                  </div>
                </div>

                <div className={styles.flagRow}>
                  <label className={styles.checkboxField}>
                    <input
                      type="checkbox"
                      checked={productDraft.alcoholFree}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          alcoholFree: event.target.checked,
                        })
                      }
                    />
                    Alcohol-free
                  </label>
                  <label className={styles.checkboxField}>
                    <input
                      type="checkbox"
                      checked={productDraft.featured}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          featured: event.target.checked,
                        })
                      }
                    />
                    Featured on Home
                  </label>
                  <label className={styles.checkboxField}>
                    <input
                      type="checkbox"
                      checked={productDraft.bestseller}
                      onChange={(event) =>
                        setProductDraft({
                          ...productDraft,
                          bestseller: event.target.checked,
                        })
                      }
                    />
                    Bestseller Badge
                  </label>
                </div>
              </div>

              <div className={styles.variantEditor}>
                <div className={styles.variantEditorHeader}>
                  <div>
                    <strong>4. Flacon Sizes &amp; Pricing</strong>
                    <p className={styles.helperText}>
                      Leave empty to auto-create a default 50ml Signature Flacon
                      at Rs 100.
                    </p>
                  </div>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() =>
                      setProductDraft({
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
                      })
                    }
                  >
                    <Plus size={14} /> Add Variant
                  </button>
                </div>

                {productDraft.variants.map((variant, index) => (
                  <div className={styles.variantEditorRow} key={variant.id}>
                    <label className={styles.field}>
                      <span>Variant {index + 1} label</span>
                      <input
                        aria-label={`Variant ${index + 1} label`}
                        value={variant.label}
                        onChange={(event) =>
                          setProductDraft({
                            ...productDraft,
                            variants: productDraft.variants.map((item, i) =>
                              i === index
                                ? { ...item, label: event.target.value }
                                : item
                            ),
                          })
                        }
                      />
                    </label>
                    <label className={styles.field}>
                      <span>Volume</span>
                      <input
                        aria-label={`Variant ${index + 1} volume`}
                        value={variant.volume}
                        onChange={(event) =>
                          setProductDraft({
                            ...productDraft,
                            variants: productDraft.variants.map((item, i) =>
                              i === index
                                ? { ...item, volume: event.target.value }
                                : item
                            ),
                          })
                        }
                      />
                    </label>
                    <label className={styles.field}>
                      <span>Price</span>
                      <input
                        aria-label={`Variant ${index + 1} price`}
                        type="number"
                        min="0"
                        value={variant.price}
                        onChange={(event) =>
                          setProductDraft({
                            ...productDraft,
                            variants: productDraft.variants.map((item, i) =>
                              i === index
                                ? { ...item, price: Number(event.target.value) }
                                : item
                            ),
                          })
                        }
                      />
                    </label>
                    <label className={styles.field}>
                      <span>Compare price</span>
                      <input
                        aria-label={`Variant ${index + 1} compare price`}
                        type="number"
                        min="0"
                        value={variant.compareAtPrice ?? ""}
                        onChange={(event) =>
                          setProductDraft({
                            ...productDraft,
                            variants: productDraft.variants.map((item, i) =>
                              i === index
                                ? {
                                    ...item,
                                    compareAtPrice: event.target.value
                                      ? Number(event.target.value)
                                      : undefined,
                                  }
                                : item
                            ),
                          })
                        }
                      />
                    </label>
                    <label className={styles.inlineCheck}>
                      <input
                        type="checkbox"
                        checked={variant.inStock}
                        onChange={(event) =>
                          setProductDraft({
                            ...productDraft,
                            variants: productDraft.variants.map((item, i) =>
                              i === index
                                ? { ...item, inStock: event.target.checked }
                                : item
                            ),
                          })
                        }
                      />
                      In stock
                    </label>
                    <button
                      type="button"
                      className={styles.deleteBtn}
                      onClick={() =>
                        setProductDraft({
                          ...productDraft,
                          variants: productDraft.variants.filter(
                            (_, i) => i !== index
                          ),
                        })
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <div className={styles.composerFooter}>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => setProductDraft(emptyProduct)}
                >
                  Reset Draft
                </button>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  disabled={busyAction === "create-product"}
                  onClick={() => void createProduct()}
                >
                  <Plus size={15} />
                  {busyAction === "create-product"
                    ? "Publishing..."
                    : "Add Product"}
                </button>
              </div>
            </div>
          )}

          <div className={styles.catalogToolbar}>
            <div className={styles.searchBox}>
              <Search size={15} />
              <input
                type="search"
                placeholder="Filter catalog by name, slug, or scent family..."
                value={productSearch}
                onChange={(event) => setProductSearch(event.target.value)}
              />
            </div>
            <div className={styles.filterPills}>
              {(["all", "fragrance", "oil", "deal"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`${styles.filterPill} ${
                    productCategoryFilter === cat ? styles.filterPillActive : ""
                  }`}
                  onClick={() => setProductCategoryFilter(cat)}
                >
                  {cat === "all" ? "All" : cat}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.productGrid}>
            {filteredProducts.map((product) => (
              <article className={styles.productCard} key={product.id}>
                <div className={styles.productCardTop}>
                  {product.image?.src ? (
                    <Image
                      src={product.image.src}
                      alt={product.image.alt || product.name}
                      width={72}
                      height={84}
                      unoptimized
                      className={styles.productThumb}
                    />
                  ) : (
                    <div className={styles.productThumbFallback} />
                  )}
                  <div className={styles.productMeta}>
                    <p className={styles.kicker}>
                      {product.category} · {product.pricingTier}
                    </p>
                    <h3>{product.name}</h3>
                    <span className={styles.productSubMeta}>
                      {product.scentFamily} · {product.concentration}
                    </span>
                  </div>
                </div>

                <label className={styles.switchRow}>
                  <span>Featured on Storefront</span>
                  <input
                    type="checkbox"
                    checked={product.featured}
                    onChange={(event) =>
                      void updateProduct(product.slug, {
                        featured: event.target.checked,
                      })
                    }
                  />
                </label>

                <div className={styles.variantList}>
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
                                        entry.id === variant.id
                                          ? { ...entry, price }
                                          : entry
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
                                item.id === variant.id
                                  ? { ...item, inStock }
                                  : item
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
                </div>

                <div className={styles.productCardActions}>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() =>
                      setEditingProduct(
                        JSON.parse(JSON.stringify(product)) as Product
                      )
                    }
                  >
                    <Pencil size={13} />
                    Edit Full Details
                  </button>
                  <button
                    type="button"
                    className={styles.deleteBtn}
                    onClick={() => void deleteProduct(product.slug)}
                  >
                    <Trash2 size={13} />
                    Remove Product
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === "customers" && (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <p className={styles.kicker}>Client Directory</p>
              <h2>Customers &amp; Roles</h2>
            </div>
          </div>

          <div className={styles.catalogToolbar}>
            <div className={styles.searchBox}>
              <Search size={15} />
              <input
                type="search"
                placeholder="Search clientele by name or email..."
                value={customerSearch}
                onChange={(event) => setCustomerSearch(event.target.value)}
              />
            </div>
            <div className={styles.filterPills}>
              {(["all", "customer", "vip", "admin"] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  className={`${styles.filterPill} ${
                    customerRoleFilter === role ? styles.filterPillActive : ""
                  }`}
                  onClick={() => setCustomerRoleFilter(role)}
                >
                  {role === "all" ? "All Tiers" : role}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.cardList}>
            {filteredCustomers.map((customer) => (
              <article className={styles.customerCard} key={customer.id}>
                <div className={styles.customerAvatar}>
                  {customer.name.charAt(0)}
                </div>
                <div className={styles.customerInfo}>
                  <strong>{customer.name}</strong>
                  <span>{customer.email}</span>
                </div>
                <select
                  aria-label={`Role for ${customer.name}`}
                  value={customer.role}
                  onChange={(event) =>
                    void updateCustomer(
                      customer.id,
                      event.target.value as PublicUser["role"]
                    )
                  }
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
            <div>
              <p className={styles.kicker}>Atelier Privileges</p>
              <h2>Promotions</h2>
            </div>
          </div>
          <div className={styles.locationForm}>
            <input
              aria-label="Promotion code"
              placeholder="Code (e.g. ATELIER15)"
              value={promotionDraft.code}
              onChange={(event) =>
                setPromotionDraft({
                  ...promotionDraft,
                  code: event.target.value.toUpperCase(),
                })
              }
            />
            <input
              aria-label="Promotion label"
              placeholder="Offer description"
              value={promotionDraft.label}
              onChange={(event) =>
                setPromotionDraft({
                  ...promotionDraft,
                  label: event.target.value,
                })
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
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={() => void createPromotion()}
            >
              Add Promotion
            </button>
          </div>
          <div className={styles.cardList}>
            {promotions.map((promotion) => (
              <article className={styles.promoCard} key={promotion.code}>
                <div>
                  <span className={styles.code}>{promotion.code}</span>
                  <strong>{promotion.label}</strong>
                </div>
                <div className={styles.promoActions}>
                  <span>
                    {Math.round(promotion.discountRate * 100)}% discount
                  </span>
                  <button
                    type="button"
                    className={
                      promotion.enabled
                        ? styles.enabledBtn
                        : styles.disabledBtn
                    }
                    onClick={() =>
                      void updatePromotion(promotion.code, !promotion.enabled)
                    }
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
            <div>
              <p className={styles.kicker}>Storefront</p>
              <h2>Brand &amp; Concierge Content</h2>
            </div>
          </div>
          {formError && (
            <p role="alert" className={styles.errorBanner}>
              {formError}
            </p>
          )}
          <div className={styles.formGrid}>
            {(
              [
                ["announcement", "Announcement"],
                ["brandName", "Brand Name"],
                ["tagline", "Tagline"],
                ["supportEmail", "Support Email"],
                ["supportPhone", "Support Phone"],
                ["supportHours", "Support Hours"],
              ] as Array<[keyof AdminContent, string]>
            ).map(([key, label]) => (
              <label className={styles.field} key={key}>
                <span>{label}</span>
                <input
                  placeholder={label}
                  value={String(content[key])}
                  onChange={(event) =>
                    setContent({ ...content, [key]: event.target.value })
                  }
                />
              </label>
            ))}
          </div>
          <button
            type="button"
            className={styles.primaryBtn}
            disabled={busyAction === "save-content"}
            onClick={() => void saveContent()}
          >
            {busyAction === "save-content"
              ? "Publishing..."
              : "Save Storefront Content"}
          </button>

          <div className={styles.contentSubsection}>
            <div className={styles.subsectionHeader}>
              <div>
                <p className={styles.kicker}>Boutiques</p>
                <h3>Locations</h3>
              </div>
            </div>
            <div className={styles.locationForm}>
              {(
                [
                  ["city", "City"],
                  ["name", "Atelier Name"],
                  ["address", "Address"],
                  ["hours", "Hours"],
                  ["phone", "Phone"],
                ] as Array<[keyof typeof newLocation, string]>
              ).map(([key, label]) => (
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
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => void createLocation()}
              >
                Add Location
              </button>
            </div>
            <div className={styles.cardList}>
              {locations.map((location) => (
                <article className={styles.locationCard} key={location.id}>
                  <div className={styles.locationEditGrid}>
                    <input
                      aria-label={`${location.city} city`}
                      placeholder="City"
                      value={location.city}
                      onChange={(event) =>
                        setLocations((current) =>
                          current.map((item) =>
                            item.id === location.id
                              ? { ...item, city: event.target.value }
                              : item
                          )
                        )
                      }
                    />
                    <input
                      aria-label={`${location.city} atelier name`}
                      placeholder="Atelier Name"
                      value={location.name}
                      onChange={(event) =>
                        setLocations((current) =>
                          current.map((item) =>
                            item.id === location.id
                              ? { ...item, name: event.target.value }
                              : item
                          )
                        )
                      }
                    />
                    <input
                      aria-label={`${location.city} address`}
                      placeholder="Address"
                      value={location.address}
                      onChange={(event) =>
                        setLocations((current) =>
                          current.map((item) =>
                            item.id === location.id
                              ? { ...item, address: event.target.value }
                              : item
                          )
                        )
                      }
                    />
                    <input
                      aria-label={`${location.city} hours`}
                      placeholder="Hours"
                      value={location.hours}
                      onChange={(event) =>
                        setLocations((current) =>
                          current.map((item) =>
                            item.id === location.id
                              ? { ...item, hours: event.target.value }
                              : item
                          )
                        )
                      }
                    />
                    <input
                      aria-label={`${location.city} phone`}
                      placeholder="Phone"
                      value={location.phone}
                      onChange={(event) =>
                        setLocations((current) =>
                          current.map((item) =>
                            item.id === location.id
                              ? { ...item, phone: event.target.value }
                              : item
                          )
                        )
                      }
                    />
                  </div>
                  <div className={styles.locationActions}>
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() => void saveLocation(location)}
                    >
                      Save Changes
                    </button>
                    <button
                      type="button"
                      className={styles.deleteBtn}
                      onClick={() => void deleteLocation(location.id)}
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className={styles.contentSubsection}>
            <div className={styles.subsectionHeader}>
              <div>
                <p className={styles.kicker}>Checkout</p>
                <h3>Payment Methods</h3>
              </div>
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
                        void updatePaymentMethod(method, {
                          enabled: event.target.checked,
                        })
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
        <div
          className={styles.modalBackdrop}
          role="presentation"
          onMouseDown={() => setEditingProduct(null)}
        >
          <section
            className={`${styles.orderModal} ${styles.productModal}`}
            role="dialog"
            aria-modal="true"
            aria-label={`Edit ${editingProduct.name}`}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.kicker}>Product Editor</p>
                <h2>{editingProduct.name}</h2>
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setEditingProduct(null)}
              >
                Close
              </button>
            </div>

            <div className={styles.productEditGrid}>
              {(
                [
                  ["name", "Name"],
                  ["subtitle", "Subtitle"],
                  ["concentration", "Concentration"],
                  ["oilBase", "Oil base"],
                  ["pairedSlug", "Paired slug"],
                ] as Array<[keyof Product, string]>
              ).map(([key, label]) => (
                <label className={styles.field} key={key}>
                  <span>{label}</span>
                  <input
                    value={String(editingProduct[key] ?? "")}
                    onChange={(event) =>
                      setEditingProduct({
                        ...editingProduct,
                        [key]: event.target.value,
                      })
                    }
                  />
                </label>
              ))}
              <label className={styles.field}>
                <span>Category</span>
                <select
                  value={editingProduct.category}
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      category: event.target.value as Product["category"],
                    })
                  }
                >
                  <option value="fragrance">Fragrance</option>
                  <option value="oil">Oil</option>
                  <option value="deal">Deal</option>
                </select>
              </label>
              <label className={styles.field}>
                <span>Pricing tier</span>
                <select
                  value={editingProduct.pricingTier}
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      pricingTier: event.target.value as Product["pricingTier"],
                    })
                  }
                >
                  <option value="regular">Regular</option>
                  <option value="sale">Sale</option>
                  <option value="deal">Deal</option>
                </select>
              </label>
              <label className={styles.field}>
                <span>Scent family</span>
                <select
                  value={editingProduct.scentFamily}
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      scentFamily: event.target.value as Product["scentFamily"],
                    })
                  }
                >
                  {SCENT_FAMILIES.map((family) => (
                    <option key={family} value={family}>
                      {family}
                    </option>
                  ))}
                </select>
              </label>
              <label className={styles.field}>
                <span>Deal tag</span>
                <input
                  value={editingProduct.dealTag ?? ""}
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      dealTag: event.target.value || undefined,
                    })
                  }
                />
              </label>
            </div>

            <div className={styles.productEditGrid}>
              {(
                [
                  ["description", "Description"],
                  ["craftStory", "Craft story"],
                  ["layeringTip", "Layering tip"],
                ] as Array<[keyof Product, string]>
              ).map(([key, label]) => (
                <label className={styles.field} key={key}>
                  <span>{label}</span>
                  <textarea
                    value={String(editingProduct[key] ?? "")}
                    onChange={(event) =>
                      setEditingProduct({
                        ...editingProduct,
                        [key]: event.target.value,
                      })
                    }
                  />
                </label>
              ))}
            </div>

            <div className={styles.productEditGrid}>
              <label className={styles.field}>
                <span>Top notes</span>
                <input
                  value={editingProduct.notes.top.join(", ")}
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      notes: {
                        ...editingProduct.notes,
                        top: event.target.value
                          .split(",")
                          .map((item) => item.trim())
                          .filter(Boolean),
                      },
                    })
                  }
                />
              </label>
              <label className={styles.field}>
                <span>Heart notes</span>
                <input
                  value={editingProduct.notes.heart.join(", ")}
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      notes: {
                        ...editingProduct.notes,
                        heart: event.target.value
                          .split(",")
                          .map((item) => item.trim())
                          .filter(Boolean),
                      },
                    })
                  }
                />
              </label>
              <label className={styles.field}>
                <span>Base notes</span>
                <input
                  value={editingProduct.notes.base.join(", ")}
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      notes: {
                        ...editingProduct.notes,
                        base: event.target.value
                          .split(",")
                          .map((item) => item.trim())
                          .filter(Boolean),
                      },
                    })
                  }
                />
              </label>
              <label className={styles.field}>
                <span>Seasonality</span>
                <input
                  value={editingProduct.seasonality.join(", ")}
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      seasonality: event.target.value
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </label>
              <label className={styles.field}>
                <span>Occasions</span>
                <input
                  value={editingProduct.occasions.join(", ")}
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      occasions: event.target.value
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </label>
              <label className={styles.field}>
                <span>Product image</span>
                <input
                  aria-label="Upload product image"
                  type="file"
                  accept="image/*"
                  onChange={(event) =>
                    void setEditingImage(event.target.files?.[0])
                  }
                />
                <input
                  aria-label="Image description"
                  placeholder="Image description"
                  value={editingProduct.image.alt}
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      image: {
                        ...editingProduct.image,
                        alt: event.target.value,
                      },
                    })
                  }
                />
                {editingProduct.image.src && (
                  <Image
                    src={editingProduct.image.src}
                    alt={editingProduct.image.alt}
                    width={96}
                    height={96}
                    unoptimized
                    className={styles.uploadPreview}
                  />
                )}
              </label>
            </div>

            <div className={styles.productEditGrid}>
              {(
                [
                  ["rating", "Rating"],
                  ["reviewCount", "Review count"],
                  ["longevityHours", "Longevity hours"],
                  ["longevityScore", "Longevity score"],
                  ["sillageScore", "Sillage score"],
                ] as Array<[keyof Product, string]>
              ).map(([key, label]) => (
                <label className={styles.field} key={key}>
                  <span>{label}</span>
                  <input
                    type="number"
                    value={Number(editingProduct[key])}
                    onChange={(event) =>
                      setEditingProduct({
                        ...editingProduct,
                        [key]: Number(event.target.value),
                      })
                    }
                  />
                </label>
              ))}
              <label className={styles.checkboxField}>
                <input
                  type="checkbox"
                  checked={editingProduct.alcoholFree}
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      alcoholFree: event.target.checked,
                    })
                  }
                />
                Alcohol-free
              </label>
              <label className={styles.checkboxField}>
                <input
                  type="checkbox"
                  checked={editingProduct.featured}
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      featured: event.target.checked,
                    })
                  }
                />
                Featured
              </label>
              <label className={styles.checkboxField}>
                <input
                  type="checkbox"
                  checked={editingProduct.bestseller}
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      bestseller: event.target.checked,
                    })
                  }
                />
                Bestseller
              </label>
            </div>

            <div className={styles.variantEditor}>
              <div className={styles.variantEditorHeader}>
                <strong>Variants</strong>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() =>
                    setEditingProduct({
                      ...editingProduct,
                      variants: [
                        ...editingProduct.variants,
                        {
                          id: `variant-${crypto.randomUUID().slice(0, 8)}`,
                          label: "50ml Signature Flacon",
                          volume: "50ml",
                          price: 100,
                          inStock: true,
                        },
                      ],
                    })
                  }
                >
                  <Plus size={14} /> Add Variant
                </button>
              </div>
              {editingProduct.variants.map((variant, index) => (
                <div className={styles.variantEditorRow} key={variant.id}>
                  {(
                    [
                      ["label", "Label"],
                      ["volume", "Volume"],
                    ] as Array<[keyof typeof variant, string]>
                  ).map(([key, label]) => (
                    <input
                      key={key}
                      aria-label={label}
                      value={String(variant[key] ?? "")}
                      onChange={(event) =>
                        setEditingProduct({
                          ...editingProduct,
                          variants: editingProduct.variants.map((item, i) =>
                            i === index
                              ? { ...item, [key]: event.target.value }
                              : item
                          ),
                        })
                      }
                    />
                  ))}
                  <input
                    aria-label="Variant price"
                    type="number"
                    min="0"
                    value={variant.price}
                    onChange={(event) =>
                      setEditingProduct({
                        ...editingProduct,
                        variants: editingProduct.variants.map((item, i) =>
                          i === index
                            ? { ...item, price: Number(event.target.value) }
                            : item
                        ),
                      })
                    }
                  />
                  <input
                    aria-label="Compare at price"
                    type="number"
                    min="0"
                    value={variant.compareAtPrice ?? ""}
                    onChange={(event) =>
                      setEditingProduct({
                        ...editingProduct,
                        variants: editingProduct.variants.map((item, i) =>
                          i === index
                            ? {
                                ...item,
                                compareAtPrice: event.target.value
                                  ? Number(event.target.value)
                                  : undefined,
                              }
                            : item
                        ),
                      })
                    }
                  />
                  <label className={styles.inlineCheck}>
                    <input
                      type="checkbox"
                      checked={variant.inStock}
                      onChange={(event) =>
                        setEditingProduct({
                          ...editingProduct,
                          variants: editingProduct.variants.map((item, i) =>
                            i === index
                              ? { ...item, inStock: event.target.checked }
                              : item
                          ),
                        })
                      }
                    />
                    In stock
                  </label>
                  <button
                    type="button"
                    className={styles.deleteBtn}
                    onClick={() =>
                      setEditingProduct({
                        ...editingProduct,
                        variants: editingProduct.variants.filter(
                          (_, i) => i !== index
                        ),
                      })
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => setEditingProduct(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => void saveProductEdit()}
              >
                Save Full Details
              </button>
            </div>
          </section>
        </div>
      )}

      {selectedOrder && (
        <div
          className={styles.modalBackdrop}
          role="presentation"
          onMouseDown={() => setSelectedOrder(null)}
        >
          <section
            className={styles.orderModal}
            role="dialog"
            aria-modal="true"
            aria-label={`Order ${selectedOrder.orderNumber}`}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.kicker}>Order Details</p>
                <h2>{selectedOrder.orderNumber}</h2>
                <span>
                  {new Date(selectedOrder.createdAt).toLocaleString()}
                </span>
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setSelectedOrder(null)}
              >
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
                <strong
                  className={`${styles.status} ${
                    styles[`status_${selectedOrder.status}`] ?? ""
                  }`}
                >
                  {selectedOrder.status}
                </strong>
              </div>
              <div>
                <span>Payment</span>
                <strong>{selectedOrder.paymentMethod}</strong>
                {selectedOrder.paymentReference && (
                  <p>Reference: {selectedOrder.paymentReference}</p>
                )}
              </div>
            </div>

            <div className={styles.shippingDetail}>
              <p className={styles.kicker}>Shipping Address</p>
              {selectedOrder.shippingAddress ? (
                <>
                  <strong>{selectedOrder.shippingAddress.fullName}</strong>
                  <span>{selectedOrder.shippingAddress.addressLine1}</span>
                  <span>
                    {selectedOrder.shippingAddress.city},{" "}
                    {selectedOrder.shippingAddress.postalCode}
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
                <div
                  className={styles.modalItem}
                  key={`${selectedOrder.id}-${item.slug}`}
                >
                  <div>
                    <strong>{item.title}</strong>
                    <span>
                      {item.size} · Qty {item.quantity}
                    </span>
                  </div>
                  <strong>
                    Rs {(item.unitPrice * item.quantity).toFixed(2)}
                  </strong>
                </div>
              ))}
            </div>

            <div className={styles.totals}>
              <div>
                <span>Subtotal</span>
                <strong>Rs {selectedOrder.subtotal.toFixed(2)}</strong>
              </div>
              {selectedOrder.discount != null && selectedOrder.discount > 0 && (
                <div>
                  <span>
                    Discount{" "}
                    {selectedOrder.promoCode
                      ? `(${selectedOrder.promoCode})`
                      : ""}
                  </span>
                  <strong>-Rs {selectedOrder.discount.toFixed(2)}</strong>
                </div>
              )}
              <div>
                <span>Shipping</span>
                <strong>Rs {selectedOrder.shipping.toFixed(2)}</strong>
              </div>
              <div className={styles.grandTotal}>
                <span>Total</span>
                <strong>Rs {selectedOrder.total.toFixed(2)}</strong>
              </div>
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
                {ORDER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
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