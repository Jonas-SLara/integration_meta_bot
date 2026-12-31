import "@fastify/jwt";
import "fastify";

import type {FastifyReply, FastifyRequest} from "fastify";

declare module "@fastify/jwt" {
  interface FastifyJWT {
    // Dados que a aplicação coloca no JWT. id do usuario
    payload: {
      sub: string;
      accountId: number | null;
    };

    // Dados esperados depois da verificação.
    user: {
      sub: string;
      accountId: number | null;
      iat: number;
      exp: number;
    };
  }
}

declare module "fastify" {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}