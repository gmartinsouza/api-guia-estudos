import Fastify from "fastify";
import jwt from '@fastify/jwt'


import { errorHandler } from "./middleware/errorHandler";
import { tarefaRoutes } from "./routes/tarefa.routes"; 
import {authRoutes} from "./routes/auth.routes"

export function buildApp(){
    const app = Fastify({logger: true})
    // const app = Fastify({logger: process.env.NODE_ENV !== "test"})

    if(!process.env.JWT_SECRET){
        throw new Error("jwt secret não foi declarado no .env.JWT_SECRET")
    }

    app.register(jwt, {secret: process.env.JWT_SECRET})
    // liga o plugin do de jwt com a chave secreta
    /**
     * agora o Fastify tem poderes jwt
     * reply.jwtSing() -> cria crachás
     * request.jwtVerify() -> confere os crachás 
     */

    app.setErrorHandler(errorHandler)


    app.register(authRoutes, {prefix: "/auth"})
    app.register(tarefaRoutes, {prefix: "/tarefas"})

    return app

}