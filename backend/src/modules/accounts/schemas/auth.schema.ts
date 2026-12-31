import z from "zod";
import { UserRole } from "../../../database/models/user.entity";

export const loginSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido.").max(255),
  password: z.string().min(1, "A senha é obrigatória.").max(128),
});

export const publicUserSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  email: z.email(),
  role: z.enum(UserRole),
  accountId: z.number().nullable(),
  account: z
    .object({
      id: z.number(),
      accountName: z.string(),
    })
    .nullable(),
  createdAt: z.iso.datetime(),
});

export const authErrorSchema = z.object({ error: z.string() });

export const authTokenResponseSchema = z.object({
  token: z.string(),
  user: publicUserSchema,
});

export type LoginInput = z.infer<typeof loginSchema>;
export type PublicUser = z.infer<typeof publicUserSchema>;
