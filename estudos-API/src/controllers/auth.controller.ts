import type { FastifyReply, FastifyRequest } from "fastify";
import * as authService from '../services/auth.service'
import { loginSchema, registrarSchema } from "../schemas/tarefa.schema";



export async function registrar(request: FastifyRequest, reply: FastifyReply){
    const dados = registrarSchema.parse(request.body)
    const usuario = await await authService.registrar(dados)
    return reply.status(200).send(usuario)
}

export async function login(request: FastifyRequest, reply: FastifyReply){
    const dados = await loginSchema.parse(request.body)
    const usuario = await authService.login(dados)
    const token = await reply.jwtSign({id: usuario.id}, {expiresIn: '1d'})

    return {token, usuario}
}