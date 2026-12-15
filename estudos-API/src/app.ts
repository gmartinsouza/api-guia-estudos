import Fastify from "fastify";
import { errorHandler } from "./middleware/errorHandler";
import { tarefaRoutes } from "./routes/tarefa.routes"; 

export function buildApp(){
    const app = Fastify({logger: true})
    app.setErrorHandler(errorHandler)
    
    app.register(tarefaRoutes, {prefix: "/tarefas"})

    return app

}