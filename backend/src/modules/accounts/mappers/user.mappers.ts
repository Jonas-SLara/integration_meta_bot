import { User } from "../../../database/models/user.entity";
import { PublicUser } from "../schemas/auth.schema";

export const toPublicUser = (user: User): PublicUser => {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        accountId: user.account?.id ?? null,
        account: user.account
            ? { id: user.account.id, accountName: user.account.accountName }
            : null,
        createdAt: user.createdAt.toISOString(),
    };
}