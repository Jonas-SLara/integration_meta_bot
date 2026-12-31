import fastify, { FastifyInstance, FastifyPluginAsync } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { registerSchema } from "../schemas/user.schema";
import { authErrorSchema, publicUserSchema } from "../schemas/auth.schema";
import { EmailAlreadyRegisteredError } from "../../../types/errors";
import { UserService } from "../services/user.service";
import { User } from "../../../database/models/user.entity";

export const UserRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
    const routes = fastify.withTypeProvider<ZodTypeProvider>();
    const userService = new UserService(fastify.orm.getRepository(User));

      routes.post(
        "/auth/register",
        {
        schema: {
            tags: ["Authentication"],
            summary: "Criar usuário",
            description:
            "Cria um usuário sem vinculá-lo a uma conta. A senha é armazenada usando Argon2.",
            body: registerSchema,
            response: {
            201: publicUserSchema,
            409: authErrorSchema,
            },
        },
        },
        async (request, reply) => {
        try {
            const user = await userService.register(request.body);
            return reply.code(201).send(user);
        } catch (error) {
            if (error instanceof EmailAlreadyRegisteredError) {
            return reply.code(409).send({ error: error.message });
            }
            throw error;
        }
        },
    );
}