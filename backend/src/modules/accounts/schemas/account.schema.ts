import z from "zod";

const nullableOptionalString = (max: number) =>
	z.string().trim().max(max).nullable().optional();

export const createAccountSchema = z.object({
	accountName: z.string().trim().min(1).max(100),
	companyName: z.string().trim().min(1).max(100),
	cnpj: z.string().trim().min(1).max(18),
	businessPortfolioId: z.string().trim().min(1).max(100),
	emailContact: nullableOptionalString(255),
	phoneContact: nullableOptionalString(18),
	siteContact: nullableOptionalString(255),
	cep: nullableOptionalString(14),
});

export const accountIdParamsSchema = z.object({
	id: z.coerce.number().int().positive(),
});

export const publicAccountSchema = z.object({
	id: z.number().int().positive(),
	accountName: z.string(),
	companyName: z.string(),
	cnpj: z.string(),
	businessPortfolioId: z.string(),
	verified: z.boolean(),
	dateVerified: z.iso.date().nullable(),
	isActive: z.boolean(),
	emailContact: z.string().nullable(),
	phoneContact: z.string().nullable(),
	siteContact: z.string().nullable(),
	cep: z.string().nullable(),
	createdAt: z.iso.datetime(),
	updatedAt: z.iso.datetime(),
});

export const accountErrorSchema = z.object({ error: z.string() });

export type CreateAccountInput = z.infer<typeof createAccountSchema>;
export type PublicAccount = z.infer<typeof publicAccountSchema>;
