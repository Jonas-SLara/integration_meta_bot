import type { FastifyInstance } from "fastify";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import { jsonSchemaTransform } from "fastify-type-provider-zod";

/**
 * @description Registra a especificação OpenAPI e a interface interativa do Swagger. 
*/
function registerOpenApi(app: FastifyInstance): void {
	app.register(swagger, {
		openapi: {
			info: {
				title: "Integration Meta Bot API",
				description: "Documentação dos endpoints da API e dos webhooks da Meta.",
				version: "1.0.0",
			},
			tags: [
				{
					name: "Meta Webhooks",
					description: "Recepção e verificação de webhooks enviados pela Meta.",
				},
			],
		},
		transform: jsonSchemaTransform,
	});

	app.register(swaggerUi, {
		routePrefix: "/docs",
		uiConfig: {
			docExpansion: "list",
			deepLinking: false,
		},
	});
}

export default registerOpenApi;
