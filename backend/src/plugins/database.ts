import  { FastifyInstance } from "fastify";
import fastifyPlugin from "fastify-plugin";
import { AppDataSource } from "../database/datasource";
import { DataSource } from "typeorm";

/** 
* @description Estende a tipagem do fastify para reconhecer fastify.orm no Typescript. pattern Decorator
*/
declare module 'fastify' {
    interface FastifyInstance {
        orm: DataSource;
    }
}

export default fastifyPlugin(async (fastify: FastifyInstance) => {
    try {
        //inicia a conexão com o banco
        await AppDataSource.initialize();
        fastify.log.info('Conexão com o banco estabelecida');

        //disponibiliza o Datasource globalmente no objeto de instancia do fastify
        fastify.decorate('orm', AppDataSource);

        fastify.addHook('onClose', async (instance) => {
            if(instance.orm.isInitialized){
                await instance.orm.destroy();
            }
        });
    } catch (error) {
        fastify.log.error(error, "Erro ao conectar no banco de dados");
        throw error;
    }
});