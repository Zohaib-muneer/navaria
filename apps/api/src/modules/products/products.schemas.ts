import { z } from "zod";

export const AdjustMlStockSchema = z.object({
  deltaMl: z.number().int().refine((n) => n !== 0, "deltaMl cannot be 0"),
  reason: z.enum(["RESTOCK", "DAMAGE_LOSS", "MANUAL_ADJUSTMENT"]),
  note: z.string().trim().max(240).optional(),
});
export type AdjustMlStockDto = z.infer<typeof AdjustMlStockSchema>;