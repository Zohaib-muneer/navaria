import { z } from "zod";

export const UpdateProfileSchema = z.object({
  name: z.string().trim().min(2),
  phone: z.string().trim().max(30).optional(),
  preferredFamilies: z.array(z.string()).default([]),
  concentrationPreference: z.string().optional(),
  signatureNotes: z.string().trim().max(180).optional(),
});
export type UpdateProfileDto = z.infer<typeof UpdateProfileSchema>;

export const CreateAddressSchema = z.object({
  label: z.string().trim().min(1),
  recipientName: z.string().trim().min(2),
  phone: z.string().trim().min(6),
  line1: z.string().trim().min(3),
  line2: z.string().trim().optional(),
  city: z.string().trim().min(2),
  postalCode: z.string().trim().min(2),
  country: z.string().trim().min(2),
  isDefault: z.boolean().default(false),
});
export type CreateAddressDto = z.infer<typeof CreateAddressSchema>;

export const AddressIdSchema = z.object({
  addressId: z.string().min(1),
});

export const ToggleWishlistSchema = z.object({
  slug: z.string().min(1),
});