import type { FastifyInstance, FastifyPluginAsync } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { AuthService } from "../services/auth.service";
import { User } from "../../../database/models/user.entity";
import { authErrorSchema, authTokenResponseSchema, loginSchema, publicUserSchema } from "../schemas/auth.schema";
import { UserService } from "../services/user.service";

const authRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  const routes = fastify.withTypeProvider<ZodTypeProvider>();
  const authService = new AuthService(fastify.orm.getRepository(User));
  const userService = new UserService(fastify.orm.getRepository(User));

  routes.post(
    "/auth/login",
    {
      schema: {
        tags: ["Authentication"],
        summary: "Autenticar usuário",
        description: "Valida o e-mail e a senha e retorna um JWT para uso como Bearer token.",
        body: loginSchema,
        response: {
          200: authTokenResponseSchema,
          401: authErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const user = await authService.login(request.body);
      if (!user) {
        return reply.code(401).send({ error: "E-mail ou senha inválidos." });
      }

      const token = fastify.jwt.sign({ sub: user.id, accountId: user.accountId });
      return reply.code(200).send({ token, user });
    },
  );

  routes.get(
    "/auth/me",
    {
      onRequest: [fastify.authenticate],
      schema: {
        tags: ["Authentication"],
        summary: "Consultar usuário autenticado",
        description: "Retorna os dados principais do usuário associado ao JWT enviado como Bearer token.",
        security: [{ bearerAuth: [] }],
        response: {
          200: publicUserSchema,
          401: authErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const user = await userService.findPublicUserById(request.user.sub);

      if (!user) {
        return reply.code(401).send({ error: "Usuário do token não encontrado." });
      }

      return reply.code(200).send(user);
    },
  );
};

export default authRoutes;
