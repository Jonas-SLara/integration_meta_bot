import fastifyJwt from "@fastify/jwt";
import fp from "fastify-plugin";
import { z } from "zod";
import type {FastifyInstance, FastifyReply, FastifyRequest,} from "fastify";
import { env } from "../config/env.js";


/**
 * @author Jonas
 * @description Registra o JWT e disponibiliza fastify.authenticate
 * para as rotas que exigirem autenticação.
 */
async function authenticatePlugin(fastify: FastifyInstance,): Promise<void> {
  await fastify.register(fastifyJwt, {
    secret: env.app.jwtSecret,
    sign: {
      algorithm: "HS256",
      expiresIn: env.app.jwtExpiration,
      iss: "whatsapp-api",
      aud: "whatsapp-api-client",
    },

    verify: {
      algorithms: ["HS256"],
      allowedIss: "whatsapp-api",
      allowedAud: "whatsapp-api-client",
    },
  });

  fastify.decorate(
    "authenticate",
    async function (request: FastifyRequest, reply: FastifyReply): Promise<void> {
      try {
        await request.jwtVerify();
      } catch {
        await reply
          .code(401)
          .header("WWW-Authenticate", "Bearer")
          .send({
            error: "Token ausente, inválido ou expirado.",
          });
        return;
      }
    },
  );
}

export default fp(authenticatePlugin, {
  name: "authenticate",
});