import { z } from "zod";

export const GUESTBOOK_BUCKET = "os-guestbook";
const fields = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(30),
  message: z.string().trim().min(1).max(1000),
});
export const passwordSchema = z.string().min(4).max(128);
export const entryInput = fields.extend({ password: passwordSchema, imageData: z.string().max(340000).startsWith("data:image/webp;base64,").optional() });
export const entrySchema = fields.extend({ createdAt: z.string().datetime(), image: z.object({ path: z.string().regex(/^images\/[a-f0-9]{64}\.webp$/), width: z.number().int().positive(), height: z.number().int().positive() }).optional() });
export const storedEntrySchema = entrySchema.extend({ passwordHash: z.string().optional() });
export const mutationInput = z.object({ id: z.string().uuid(), password: passwordSchema });
export const editInput = mutationInput.extend({ message: fields.shape.message });
export type GuestbookEntry = z.infer<typeof entrySchema>;
