import { Repository } from "typeorm";
import { Account } from "../../../database/models/account.entity";
import { BusinessPortfolioAlreadyRegisteredError } from "../../../types/errors";
import { CreateAccountInput, PublicAccount } from "../schemas/account.schema";
import { toPublicAccount } from "../mappers/account.mappers";

export class AccountService {
	constructor(private readonly accounts: Repository<Account>) {}

	async create(input: CreateAccountInput): Promise<PublicAccount> {
		const account = this.accounts.create({
			...input,
			emailContact: input.emailContact ?? null,
			phoneContact: input.phoneContact ?? null,
			siteContact: input.siteContact ?? null,
			cep: input.cep ?? null,
		});

		try {
			return toPublicAccount(await this.accounts.save(account));
		} catch (error) {
			if (
				typeof error === "object" &&
				error !== null &&
				"code" in error &&
				error.code === "23505"
			) {
				throw new BusinessPortfolioAlreadyRegisteredError();
			}
			throw error;
		}
	}

	async list(): Promise<PublicAccount[]> {
		const accounts = await this.accounts.find({ order: { id: "ASC" } });
		return accounts.map(toPublicAccount);
	}

	async findById(id: number): Promise<PublicAccount | null> {
		const account = await this.accounts.findOneBy({ id });
		return account ? toPublicAccount(account) : null;
	}

	async setActive(id: number, isActive: boolean): Promise<PublicAccount | null> {
		const account = await this.accounts.findOneBy({ id });
		if (!account) return null;

		account.isActive = isActive;
		return toPublicAccount(await this.accounts.save(account));
	}
}
