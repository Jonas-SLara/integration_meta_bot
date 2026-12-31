import { Repository } from "typeorm";
import { User } from "../../../database/models/user.entity";
import { EmailAlreadyRegisteredError } from "../../../types/errors";
import argon2 from "argon2";
import { RegisterInput } from "../schemas/user.schema";
import { PublicUser } from "../schemas/auth.schema";
import { toPublicUser } from "../mappers/user.mappers";

export class UserService {

    constructor(private readonly users: Repository<User>) { }

    async register(input: RegisterInput): Promise<PublicUser> {
        const email = input.email.toLowerCase();
        const existingUser = await this.users
            .createQueryBuilder("user")
            .where("LOWER(user.email) = :email", { email })
            .getOne();

        if (existingUser) {
            throw new EmailAlreadyRegisteredError();
        }

        const user = this.users.create({
            name: input.name,
            email,
            passwordHash: await argon2.hash(input.password),
            account: null,
        });

        try {
            return toPublicUser(await this.users.save(user));
        } catch (error) {
            throw error;
        }
    }
    
    async findPublicUserById(id: string): Promise<PublicUser | null> {
        const user = await this.users.findOne({
          where: { id },
          relations: { account: true },
        });
    
        return user ? toPublicUser(user) : null;
    }
    
}
