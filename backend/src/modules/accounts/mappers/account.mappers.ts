import { Account } from "../../../database/models/account.entity";
import { PublicAccount } from "../schemas/account.schema";

export const toPublicAccount = (account: Account): PublicAccount => ({
  id: account.id,
  accountName: account.accountName,
  companyName: account.companyName,
  cnpj: account.cnpj,
  businessPortfolioId: account.businessPortfolioId,
  verified: account.verified,
  dateVerified: account.dateVerified,
  isActive: account.isActive,
  emailContact: account.emailContact ?? null,
  phoneContact: account.phoneContact ?? null,
  siteContact: account.siteContact ?? null,
  cep: account.cep ?? null,
  createdAt: account.createdAt.toISOString(),
  updatedAt: account.updateAt.toISOString(),
});