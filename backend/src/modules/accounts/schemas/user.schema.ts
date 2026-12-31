import z from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(1, "O nome é obrigatório.").max(255),
  email: z.string().trim().email("Informe um e-mail válido.").max(255),
  password: z
    .string()
    .min(8, "A senha deve ter pelo menos 8 caracteres.")
    .max(128, "A senha deve ter no máximo 128 caracteres."),
});


export type RegisterInput = z.infer<typeof registerSchema>;