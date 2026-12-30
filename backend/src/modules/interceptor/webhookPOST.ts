import { Transform } from "node:stream";
import { FastifyInstance, FastifyPluginAsync } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { AppMeta } from "../../database/models/appMeta.entity";
import { metaWebhookPayloadSchema, webhookParamsSchema } from "./webhook.schema";
import { MetaWebhookService } from "./webhook.service";
import z from "zod";

declare module "fastify" {
  interface FastifyRequest {
    rawBody?: Buffer;
  }
}

/** Captures and validates Meta WhatsApp POST event notifications. */
const webhookPostRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  const routes = fastify.withTypeProvider<ZodTypeProvider>();
  const webhookService = new MetaWebhookService(fastify.orm.getRepository(AppMeta));

  // Meta signs the original body bytes, so preserve them before JSON parsing.
  routes.addHook("preParsing", async (request, _reply, payload) => {
    const chunks: Buffer[] = [];
    let receivedEncodedLength = 0;
    const rawBodyCapture = new Transform({
      transform(chunk, encoding, callback) {
        const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding);
        chunks.push(buffer);
        receivedEncodedLength += buffer.length;
        callback(null, buffer);
      },
      flush(callback) {
        request.rawBody = Buffer.concat(chunks);
        callback();
      },
    });
    Object.defineProperty(rawBodyCapture, "receivedEncodedLength", {
      get: () => receivedEncodedLength,
    });

    payload.pipe(rawBodyCapture);
    return rawBodyCapture;
  });

  routes.post(
    "/webhooks/meta/:appUUID",
    {
      schema: {
        tags: ["Meta Webhooks"],
        operationId: "receiveMetaWebhook",
        summary: "Receber evento de webhook da Meta",
        description:
          "Recebe notificações da Meta, valida a assinatura HMAC SHA-256 enviada no cabeçalho `x-hub-signature-256` e responde com confirmação.",
        params: webhookParamsSchema,
        body: metaWebhookPayloadSchema,
        response: {
          200: z.object({ received: z.literal(true) }).describe("Evento recebido e aceito."),
          401: z.object({ error: z.string() }).describe("Assinatura do webhook inválida."),
          404: z.object({ error: z.string() }).describe("Aplicativo Meta não encontrado ou inativo."),
        },
      },
    },
    async (request, reply) => {
      const app = await webhookService.findActiveAppByUuid(request.params.appUUID);
      
      if (!app) {
        return reply.code(404).send({ error: "Meta app not found" });
      }

      const signatureHeader = request.headers["x-hub-signature-256"];
      const signature = typeof signatureHeader === "string" ? signatureHeader : undefined;

      if (!webhookService.isValidMetaSignature(request.rawBody, signature, app.appSecret)) {
        request.log.warn({ appUUID: app.uuid }, "Rejected Meta webhook with invalid signature");
        return reply.code(401).send({ error: "Invalid webhook signature" });
      }

      request.log.info(
        { appUUID: app.uuid, event: request.body },
        "Meta WhatsApp webhook received",
      );

      return reply.code(200).send({ received: true });
    },
  );
};

export default webhookPostRoutes;
