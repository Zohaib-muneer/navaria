import { z } from "zod";

export const SommelierQuerySchema = z.object({
  prompt: z.string().trim().min(2, "Tell the Sommelier what scents you seek"),
  limit: z.number().int().min(1).max(8).default(3),
});
export type SommelierQueryDto = z.infer<typeof SommelierQuerySchema>;