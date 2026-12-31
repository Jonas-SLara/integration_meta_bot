import argon2 from "argon2";
import { Repository } from "typeorm";
import { LoginInput, PublicUser } from "../schemas/auth.schema";
import { User } from "../../../database/models/user.entity";
import { toPublicUser } from "../mappers/user.mappers";
/** 
 * @Author Jonas
 * @description Regras de negócio para criação, autenticação e consulta de usuários. 
 * */
export class AuthService {
  constructor(private readonly users: Repository<User>) {}

  async login(input: LoginInput): Promise<PublicUser | null> {
    const email = input.email.toLowerCase();
    const user = await this.users
      .createQueryBuilder("user")
      .leftJoinAndSelect("user.account", "account")
      .addSelect("user.passwordHash")
      .where("LOWER(user.email) = :email", { email })
      .getOne();

    if (!user || !(await argon2.verify(user.passwordHash, input.password))) {
      return null;
    }

    return toPublicUser(user);
  }
}
