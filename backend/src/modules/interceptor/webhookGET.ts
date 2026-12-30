import { FastifyInstance, FastifyPluginAsync } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { AppMeta } from "../../database/models/appMeta.entity";
import { webhookParamsSchema, webhookVerificationQuerySchema } from "./webhook.schema";
import { MetaWebhookService } from "./webhook.service";
import z from "zod";

declare module "fastify" {
    interface FastifyRequest {
        rawBody?: Buffer;
    }
}

/**
 * @author Jonas 
 * Webhook de verificação 
 * @param fastify 
 */
const webhookGetRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
    const routes = fastify.withTypeProvider<ZodTypeProvider>();
    const webhookService = new MetaWebhookService(fastify.orm.getRepository(AppMeta));
    routes.get(
        "/webhooks/meta/:appUUID",
        {
            schema: {
                tags: ["Meta Webhooks"],
                operationId: "verifyMetaWebhook",
                summary: "Verificar endpoint de webhook da Meta",
                description:
                    "Executa o handshake de verificação da Meta. Quando o modo e o token de verificação forem válidos, retorna o valor de `hub.challenge` como texto puro.",
                params: webhookParamsSchema,
                querystring: webhookVerificationQuerySchema,
                response: {
                    200: z.string().describe("Challenge de verificação retornado como texto puro."),
                    403: z.object({ error: z.string() }).describe("Token ou modo de verificação inválido."),
                    404: z.object({ error: z.string() }).describe("Aplicativo Meta não encontrado ou inativo."),
                },
            },
        },
        async (request, reply) => {
            const app = await webhookService.findActiveAppByUuid(request.params.appUUID);
            if (!app) {
                return reply.code(404).send({ error: "Meta app not found" });
            }
            const mode = request.query["hub.mode"];
            const verifyToken = request.query["hub.verify_token"];
            const challenge = request.query["hub.challenge"];
            if (
                !webhookService.isValidVerificationRequest(mode, verifyToken, challenge, app.metaVerifyToken) ||
                !challenge
            ) {
                request.log.warn({ appUUID: app.uuid }, "Rejected Meta webhook verification request");
                return reply.code(403).send({ error: "Webhook verification failed" });
            }
            return reply
                .code(200)
                .type("text/plain")
                // Preserve the webhook handshake's raw text response (not JSON-encoded text).
                .serializer((payload: string) => payload)
                .send(challenge);
        },
    );
}

export default webhookGetRoutes;