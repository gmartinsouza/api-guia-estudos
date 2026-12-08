// HAHAHAHAHA EU SOU O GERENTE E EU MANDO NESSE SISTEMA 

import type { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import {ZodError} from 'zod'
import { AppError } from "../errors/AppError";

export function errorHandler(error: FastifyError, request: FastifyRequest, reply: FastifyReply){
    if(error instanceof AppError){
        return reply.status(error.statusCode).send({mensagem: error.message})
    }

    if(error instanceof ZodError){
        return reply.status(400).send({mensagem: error.issues[0]?.message})
        
    }
}