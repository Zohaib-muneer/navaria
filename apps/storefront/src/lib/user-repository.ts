import { hashPassword, verifyPassword } from "./auth";
import type {
  Address,
  CreateAddressInput,
  PublicUser,
  RegisterInput,
  UpdateProfileInput,
  UserOrder,
} from "./user-schemas";

interface StoredUser extends PublicUser {
  passwordHash: string;
}

export interface ProductCatalogItem {
  slug: string;
  title: string;
  subtitle: string;
  price: number;
  image: string;
}

export const CATALOG_SUMMARIES: ProductCatalogItem[] = [
  {
    slug: "bois-de-navaria-extrait",
    title: "Bois de Navaria Extrait",
    subtitle: "Smoked Atlas Cedar, Dark Oud & Resin",
    price: 265,
    image: "/images/products/bois-de-navaria-extrait.jpg",
  },
  {
    slug: "taif-damask-rose",
    title: "Taif Damask Rose",
    subtitle: "High-Altitude Rose, Saffron & Velvet Musk",
    price: 220,
    image: "/images/products/taif-damask-rose.jpg",
  },
  {
    slug: "ambre-velours",
    title: "Ambre Velours",
    subtitle: "Labdanum, Benzoin & Warm Vanilla",
    price: 210,
    image: "/images/products/ambre-velours.jpg",
  },
  {
    slug: "black-amber-cardamom",
    title: "Black Amber & Cardamom",
    subtitle: "Green Cardamom, Black Amber & Vetiver",
    price: 230,
    image: "/images/products/black-amber-cardamom.jpg",
  },
  {
    slug: "sultan-oud-moss",
    title: "Sultan Oud & Moss",
    subtitle: "Aged Assam Oud, Oakmoss & Incense",
    price: 280,
    image: "/images/products/sultan-oud-moss.jpg",
  },
  {
    slug: "neroli-white-tea-oil",
    title: "Neroli & White Tea Oil",
    subtitle: "Tunisian Neroli, White Tea & Bergamot",
    price: 165,
    image: "/images/products/neroli-white-tea-oil.jpg",
  },
  {
    slug: "jardin-verbena-fig",
    title: "Jardin Verbena & Fig",
    subtitle: "Crushed Verbena, Green Fig & Cedar",
    price: 190,
    image: "/images/products/jardin-verbena-fig.jpg",
  },
  {
    slug: "discovery-coffret",
    title: "The Discovery Coffret",
    subtitle: "Six 5ml Atelier Extrait Vials",
    price: 95,
    image: "/images/products/discovery-coffret.jpg",
  },
  {
    slug: "royal-layering-duo",
    title: "Royal Layering Duo",
    subtitle: "Oil Base & Extrait Signature Set",
    price: 340,
    image: "/images/products/royal-layering-duo.jpg",
  },
  {
    slug: "sunlit-citrus-ritual",
    title: "Sunlit Citrus Ritual",
    subtitle: "Calabrian Bergamot, Yuzu & White Amber",
    price: 185,
    image: "/images/products/sunlit-citrus-ritual.jpg",
  },
];

interface UserMemoryStore {
  users: StoredUser[];
  orders: UserOrder[];
  seeded: boolean;
}

const globalForUsers = globalThis as unknown as {
  __navariaUserMemory?: UserMemoryStore;
};

function getStore(): UserMemoryStore {
  if (!globalForUsers.__navariaUserMemory) {
    globalForUsers.__navariaUserMemory = {
      users: [],
      orders: [],
      seeded: false,
    };
  }
  return globalForUsers.__navariaUserMemory;
}

async function ensureSeeded(): Promise<UserMemoryStore> {
  const store = getStore();
  if (store.seeded) return store;

  const [customerPass, adminPass] = await Promise.all([
    hashPassword("Navaria123!"),
    hashPassword("Admin123!"),
  ]);

  store.users = [
    {
      id: "usr_vip_01",
      name: "Zainab Farooq",
      email: "zainab@example.com",
      phone: "+92 300 5550192",
      role: "vip",
      preferredFamilies: ["Floral & Rose", "Amber & Resin"],
      concentrationPreference: "Extrait",
      signatureNotes: "Taif rose layered over warm labdanum and dry cedar.",
      wishlistSlugs: [
        "bois-de-navaria-extrait",
        "taif-damask-rose",
        "ambre-velours",
      ],
      addresses: [
        {
          id: "addr_01",
          label: "Home",
          recipientName: "Zainab Farooq",
          phone: "+92 300 5550192",
          line1: "House 14, Street 7, F-7/2",
          line2: "Near Kohsar Market",
          city: "Islamabad",
          postalCode: "44000",
          country: "Pakistan",
          isDefault: true,
        },
      ],
      createdAt: "2026-01-12T10:15:00.000Z",
      passwordHash: customerPass,
    },
    {
      id: "usr_admin_01",
      name: "Amina Al-Mansoor",
      email: "admin@navaria.com",
      phone: "+971 50 555 0144",
      role: "admin",
      preferredFamilies: ["Oud & Woods", "Spiced & Aromatic"],
      concentrationPreference: "Extrait",
      signatureNotes: "Aged Assam oud with green cardamom and moss.",
      wishlistSlugs: ["sultan-oud-moss"],
      addresses: [],
      createdAt: "2025-11-01T08:00:00.000Z",
      passwordHash: adminPass,
    },
  ];

  store.orders = [
    {
      id: "ord_1042",
      orderNumber: "NV-2026-1042",
      userId: "usr_vip_01",
      status: "delivered",
      items: [
        {
          slug: "bois-de-navaria-extrait",
          title: "Bois de Navaria Extrait",
          image: "/images/products/bois-de-navaria-extrait.jpg",
          size: "50ml",
          quantity: 1,
          unitPrice: 265,
        },
        {
          slug: "discovery-coffret",
          title: "The Discovery Coffret",
          image: "/images/products/discovery-coffret.jpg",
          size: "6 x 5ml",
          quantity: 1,
          unitPrice: 95,
        },
      ],
      subtotal: 360,
      shipping: 0,
      total: 360,
      paymentMethod: "Card •••• 4242",
      shippingCity: "Islamabad, Pakistan",
      createdAt: "2026-11-18T14:30:00.000Z",
    },
    {
      id: "ord_1089",
      orderNumber: "NV-2026-1089",
      userId: "usr_vip_01",
      status: "shipped",
      items: [
        {
          slug: "taif-damask-rose",
          title: "Taif Damask Rose",
          image: "/images/products/taif-damask-rose.jpg",
          size: "50ml",
          quantity: 1,
          unitPrice: 220,
        },
      ],
      subtotal: 220,
      shipping: 0,
      total: 220,
      paymentMethod: "Apple Pay",
      shippingCity: "Islamabad, Pakistan",
      createdAt: "2026-12-09T09:45:00.000Z",
    },
  ];

  store.seeded = true;
  return store;
}

function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    preferredFamilies: [...user.preferredFamilies],
    concentrationPreference: user.concentrationPreference,
    signatureNotes: user.signatureNotes,
    wishlistSlugs: [...user.wishlistSlugs],
    addresses: user.addresses.map((address) => ({ ...address })),
    createdAt: user.createdAt,
  };
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<PublicUser | null> {
  const store = await ensureSeeded();
  const normalized = email.trim().toLowerCase();
  const found = store.users.find((u) => u.email.toLowerCase() === normalized);
  if (!found) return null;

  const valid = await verifyPassword(password, found.passwordHash);
  if (!valid) return null;

  return toPublicUser(found);
}

export async function registerUser(
  input: RegisterInput
): Promise<PublicUser> {
  const store = await ensureSeeded();
  const normalized = input.email.trim().toLowerCase();
  const exists = store.users.some((u) => u.email.toLowerCase() === normalized);
  if (exists) {
    throw new Error("An account with this email already exists.");
  }

  const passwordHash = await hashPassword(input.password);
  const newUser: StoredUser = {
    id: `usr_${crypto.randomUUID().slice(0, 8)}`,
    name: input.name.trim(),
    email: normalized,
    role: "customer",
    preferredFamilies: [],
    wishlistSlugs: [],
    addresses: [],
    createdAt: new Date().toISOString(),
    passwordHash,
  };

  store.users.push(newUser);
  return toPublicUser(newUser);
}

export async function getUserById(userId: string): Promise<PublicUser | null> {
  const store = await ensureSeeded();
  const found = store.users.find((u) => u.id === userId);
  return found ? toPublicUser(found) : null;
}

export async function updateUserProfile(
  userId: string,
  input: UpdateProfileInput
): Promise<PublicUser | null> {
  const store = await ensureSeeded();
  const found = store.users.find((u) => u.id === userId);
  if (!found) return null;

  found.name = input.name;
  found.phone = input.phone || undefined;
  found.preferredFamilies = [...input.preferredFamilies];
  found.concentrationPreference = input.concentrationPreference;
  found.signatureNotes = input.signatureNotes || undefined;

  return toPublicUser(found);
}

export async function toggleWishlistSlug(
  userId: string,
  slug: string
): Promise<string[] | null> {
  const store = await ensureSeeded();
  const found = store.users.find((u) => u.id === userId);
  if (!found) return null;

  const exists = found.wishlistSlugs.includes(slug);
  found.wishlistSlugs = exists
    ? found.wishlistSlugs.filter((s) => s !== slug)
    : [slug, ...found.wishlistSlugs];

  return [...found.wishlistSlugs];
}

export async function addUserAddress(
  userId: string,
  input: CreateAddressInput
): Promise<Address[] | null> {
  const store = await ensureSeeded();
  const found = store.users.find((u) => u.id === userId);
  if (!found) return null;

  const shouldBeDefault = input.isDefault || found.addresses.length === 0;
  if (shouldBeDefault) {
    found.addresses = found.addresses.map((a) => ({ ...a, isDefault: false }));
  }

  const created: Address = {
    ...input,
    id: `addr_${crypto.randomUUID().slice(0, 8)}`,
    isDefault: shouldBeDefault,
  };

  found.addresses = [created, ...found.addresses];
  return found.addresses.map((a) => ({ ...a }));
}

export async function deleteUserAddress(
  userId: string,
  addressId: string
): Promise<Address[] | null> {
  const store = await ensureSeeded();
  const found = store.users.find((u) => u.id === userId);
  if (!found) return null;

  found.addresses = found.addresses.filter((a) => a.id !== addressId);
  if (
    found.addresses.length > 0 &&
    !found.addresses.some((a) => a.isDefault)
  ) {
    found.addresses[0].isDefault = true;
  }
  return found.addresses.map((a) => ({ ...a }));
}

export async function setDefaultUserAddress(
  userId: string,
  addressId: string
): Promise<Address[] | null> {
  const store = await ensureSeeded();
  const found = store.users.find((u) => u.id === userId);
  if (!found) return null;

  found.addresses = found.addresses.map((a) => ({
    ...a,
    isDefault: a.id === addressId,
  }));
  return found.addresses.map((a) => ({ ...a }));
}

export async function getUserOrders(userId: string): Promise<UserOrder[]> {
  const store = await ensureSeeded();
  return store.orders
    .filter((o) => o.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getAllUsers(): Promise<PublicUser[]> {
  const store = await ensureSeeded();
  return store.users.map(toPublicUser);
}

export async function updateUserRole(
  userId: string,
  role: PublicUser["role"]
): Promise<PublicUser | null> {
  const store = await ensureSeeded();
  const found = store.users.find((user) => user.id === userId);
  if (!found) return null;
  found.role = role;
  return toPublicUser(found);
}

export async function getAllOrders(): Promise<UserOrder[]> {
  const store = await ensureSeeded();
  return [...store.orders].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export async function updateOrderStatus(
  orderId: string,
  status: UserOrder["status"]
): Promise<UserOrder | null> {
  const store = await ensureSeeded();
  const found = store.orders.find((order) => order.id === orderId);
  if (!found) return null;
  found.status = status;
  return { ...found, items: found.items.map((item) => ({ ...item })) };
}

export async function createStoredOrder(input: {
  userId: string;
  orderNumber: string;
  status: UserOrder["status"];
  items: UserOrder["items"];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: string;
  shippingCity: string;
  createdAt: string;
  customerName?: string;
  customerEmail?: string;
  shippingAddress?: {
    fullName: string;
    email: string;
    phone: string;
    addressLine1: string;
    city: string;
    postalCode: string;
    country: string;
  };
  promoCode?: string;
  discount?: number;
  paymentReference?: string;
}): Promise<UserOrder> {
  const store = await ensureSeeded();
  const order: UserOrder = {
    id: `ord_${crypto.randomUUID().slice(0, 8)}`,
    ...input,
  };
  store.orders.unshift(order);
  return {
    ...order,
    items: order.items.map((item) => ({ ...item })),
  };
}

export async function deleteStoredOrder(orderId: string): Promise<boolean> {
  const store = await ensureSeeded();
  const index = store.orders.findIndex((order) => order.id === orderId);
  if (index < 0) return false;
  store.orders.splice(index, 1);
  return true;
}