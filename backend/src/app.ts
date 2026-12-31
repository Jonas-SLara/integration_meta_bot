import fastify from "fastify";
import database from "./plugins/database.js";
import healthCheckDbRoute from "./healthCheck.js";
import { ZodTypeProvider, serializerCompiler, validatorCompiler } from "fastify-type-provider-zod";
import messageRoutes from "./modules/chat/messages.routes.js";
import webhookGetRoutes from "./modules/interceptor/webhookGET.js";
import webhookPostRoutes from "./modules/interceptor/webhookPOST.js";
import registerOpenApi from "./plugins/openApi.js";
import authenticate from "./plugins/authenticate.js";
import authRoutes from "./modules/accounts/routes/auth.routes.js";
import accountRoutes from "./modules/accounts/routes/account.routes.js";

const options = {
    logger: true
}

/**
 * @author Jonas
 * @returns instance of fastify for server
 */
export async function buildApp() {

    //type provider
    const app = fastify({...options})
        .withTypeProvider<ZodTypeProvider>()

    app.setValidatorCompiler(validatorCompiler)
    app.setSerializerCompiler(serializerCompiler)

    // Swagger precisa ser registrado antes das rotas para capturar seus schemas.
    registerOpenApi(app)

    //Registro do Postgres
    app.register(database)

    // JWT e decorator app.authenticate.
    app.register(authenticate);


    //Registro de rotas
    app.register(healthCheckDbRoute, {
        prefix: '/api'
    })

    await app.register(webhookGetRoutes, {
        prefix: "/api",
    })

    await app.register(webhookPostRoutes, {
        prefix: "/api",
    })

    await app.register(messageRoutes, {
        prefix: "/api",
    })

    await app.register(authRoutes, {
        prefix: "/api",
    })

    await app.register(accountRoutes, {
        prefix: "/api",
    })


    return app;
}
