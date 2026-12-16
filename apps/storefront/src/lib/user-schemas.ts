import { z } from "zod";

export const UserRoleSchema = z.enum(["customer", "vip", "admin"]);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const SCENT_FAMILIES = [
  "Oud & Woods",
  "Amber & Resin",
  "Floral & Rose",
  "Citrus & Tea",
  "Spiced & Aromatic",
] as const;

export const ScentFamilySchema = z.enum(SCENT_FAMILIES);
export type ScentFamily = z.infer<typeof ScentFamilySchema>;

export const CONCENTRATIONS = [
  "Extrait",
  "Eau de Parfum",
  "Perfume Oil",
] as const;

export const ConcentrationSchema = z.enum(CONCENTRATIONS);
export type Concentration = z.infer<typeof ConcentrationSchema>;

export const AddressSchema = z.object({
  id: z.string(),
  label: z.string().min(1, "Label is required (e.g. Home, Atelier)"),
  recipientName: z.string().min(2, "Recipient name is required"),
  phone: z.string().min(6, "Valid phone number is required"),
  line1: z.string().min(3, "Street address is required"),
  line2: z.string().optional(),
  city: z.string().min(2, "City is required"),
  postalCode: z.string().min(2, "Postal code is required"),
  country: z.string().min(2, "Country is required"),
  isDefault: z.boolean().default(false),
});
export type Address = z.infer<typeof AddressSchema>;

export const CreateAddressSchema = AddressSchema.omit({ id: true });
export type CreateAddressInput = z.infer<typeof CreateAddressSchema>;

export const OrderStatusSchema = z.enum([
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
]);
export type OrderStatus = z.infer<typeof OrderStatusSchema>;

export const OrderItemSchema = z.object({
  slug: z.string(),
  title: z.string(),
  image: z.string(),
  size: z.string(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().nonnegative(),
});
export type OrderItem = z.infer<typeof OrderItemSchema>;

export const UserOrderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  userId: z.string(),
  status: OrderStatusSchema,
  items: z.array(OrderItemSchema),
  subtotal: z.number().nonnegative(),
  shipping: z.number().nonnegative(),
  total: z.number().nonnegative(),
  paymentMethod: z.string(),
  shippingCity: z.string(),
  createdAt: z.string(),
  customerName: z.string().optional(),
  customerEmail: z.string().optional(),
  shippingAddress: z
    .object({
      fullName: z.string(),
      email: z.string(),
      phone: z.string(),
      addressLine1: z.string(),
      city: z.string(),
      postalCode: z.string(),
      country: z.string(),
    })
    .optional(),
  promoCode: z.string().optional(),
  discount: z.number().nonnegative().optional(),
  paymentReference: z.string().optional(),
});
export type UserOrder = z.infer<typeof UserOrderSchema>;

export const PublicUserSchema = z.object({
  id: z.string(),
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  role: UserRoleSchema,
  preferredFamilies: z.array(ScentFamilySchema),
  concentrationPreference: ConcentrationSchema.optional(),
  signatureNotes: z.string().max(180).optional(),
  wishlistSlugs: z.array(z.string()),
  addresses: z.array(AddressSchema),
  createdAt: z.string(),
});
export type PublicUser = z.infer<typeof PublicUserSchema>;

export const LoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
export type LoginInput = z.infer<typeof LoginSchema>;

export const RegisterSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});
export type RegisterInput = z.infer<typeof RegisterSchema>;

export const UpdateProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  phone: z.string().trim().max(30).optional(),
  preferredFamilies: z.array(ScentFamilySchema),
  concentrationPreference: ConcentrationSchema.optional(),
  signatureNotes: z.string().trim().max(180).optional(),
});
export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;

export const ToggleWishlistSchema = z.object({
  slug: z.string().min(1),
});