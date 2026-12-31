import { FastifyInstance, FastifyPluginAsync } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { Account } from "../../../database/models/account.entity";
import { User, UserRole } from "../../../database/models/user.entity";
import {
    BusinessPortfolioAlreadyRegisteredError,
} from "../../../types/errors";
import { AccountService } from "../services/account.service";
import {
    accountErrorSchema,
    accountIdParamsSchema,
    createAccountSchema,
    publicAccountSchema,
} from "../schemas/account.schema";

const accountRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
    const routes = fastify.withTypeProvider<ZodTypeProvider>();
    const accountService = new AccountService(fastify.orm.getRepository(Account));
    const users = fastify.orm.getRepository(User);

    const requireRoot = async (request: Parameters<typeof fastify.authenticate>[0], reply: Parameters<typeof fastify.authenticate>[1]) => {
        const user = await users.findOne({
            where: { id: request.user.sub },
            select: { id: true, role: true },
        });

        if (!user) {
            return reply.code(401).send({ error: "Usuário autenticado não encontrado." });
        }
        if (user.role !== UserRole.ROOT) {
            return reply.code(403).send({ error: "A operação exige a role ROOT." });
        }
    };
    const rootOnly = [fastify.authenticate, requireRoot];
    const security = [{ bearerAuth: [] }];

    routes.post(
        "/accounts",
        {
            onRequest: rootOnly,
            schema: {
                tags: ["Accounts"],
                summary: "Criar conta",
                description: "Cria uma conta. A operação é restrita a usuários ROOT.",
                security,
                body: createAccountSchema,
                response: {
                    201: publicAccountSchema,
                    401: accountErrorSchema,
                    403: accountErrorSchema,
                    409: accountErrorSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const account = await accountService.create(request.body);
                return reply.code(201).send(account);
            } catch (error) {
                if (error instanceof BusinessPortfolioAlreadyRegisteredError) {
                    return reply.code(409).send({ error: error.message });
                }
                throw error;
            }
        },
    );

    routes.get(
        "/accounts",
        {
            onRequest: rootOnly,
            schema: {
                tags: ["Accounts"],
                summary: "Listar contas",
                security,
                response: {
                    200: publicAccountSchema.array(),
                    401: accountErrorSchema,
                    403: accountErrorSchema,
                },
            },
        },
        async (_request, reply) => reply.code(200).send(await accountService.list()),
    );

    routes.get(
        "/accounts/:id",
        {
            onRequest: rootOnly,
            schema: {
                tags: ["Accounts"],
                summary: "Obter conta por ID",
                security,
                params: accountIdParamsSchema,
                response: {
                    200: publicAccountSchema,
                    401: accountErrorSchema,
                    403: accountErrorSchema,
                    404: accountErrorSchema,
                },
            },
        },
        async (request, reply) => {
            const account = await accountService.findById(request.params.id);
            if (!account) return reply.code(404).send({ error: "Conta não encontrada." });
            return reply.code(200).send(account);
        },
    );

    routes.patch(
        `/accounts/:id/activate`,
        {
            onRequest: rootOnly,
            schema: {
                tags: ["Accounts"],
                summary: "Ativar conta",
                security,
                params: accountIdParamsSchema,
                response: {
                    200: publicAccountSchema,
                    401: accountErrorSchema,
                    403: accountErrorSchema,
                    404: accountErrorSchema,
                },
            },
        },
        async (request, reply) => {
            const account = await accountService.setActive(request.params.id, true);
            if (!account) return reply.code(404).send({ error: "Conta não encontrada." });
            return reply.code(200).send(account);
        },
    );

    routes.patch(
        `/accounts/:id/deactivate`,
        {
            onRequest: rootOnly,
            schema: {
                tags: ["Accounts"],
                summary: "Desativar conta",
                security,
                params: accountIdParamsSchema,
                response: {
                    200: publicAccountSchema,
                    401: accountErrorSchema,
                    403: accountErrorSchema,
                    404: accountErrorSchema,
                },
            },
        },
        async (request, reply) => {
            const account = await accountService.setActive(request.params.id, false);
            if (!account) return reply.code(404).send({ error: "Conta não encontrada." });
            return reply.code(200).send(account);
        },
    );
};

export default accountRoutes;