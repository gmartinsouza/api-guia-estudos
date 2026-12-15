// // O GARÇOM 

import type { FastifyReply, FastifyRequest } from 'fastify'
import * as tarefaService from '../services/tarefa.service'
import { criarTarefaSchema, editarTarefaSchema, idParamsSchema } from '../schemas/tarefa.schema'

export async function listar(request: FastifyRequest) {
    return { tarefas: await tarefaService.listar(request.user.id) }
}

export async function contar(request: FastifyRequest) {
    return { total: await tarefaService.contarTarefas(request.user.id) }
}

export async function listarFeitas(request: FastifyRequest) {
    return { tarefas: await tarefaService.listarFeitas(request.user.id) }
}

export async function buscarPorId(request: FastifyRequest) {
    const { id } = idParamsSchema.parse(request.params)
    return await tarefaService.buscarTarefaPorId(request.user.id, id)
}

// export function criar(request: FastifyRequest, reply: FastifyReply) {
//     const dados = criarTarefaSchema.parse(request.body)
//     const tarefa = tarefaService.criarTarefa(dados)
//     return reply.status(201).send(tarefa)
// }

export async function criar(request: FastifyRequest, reply: FastifyReply){
    const dados = criarTarefaSchema.parse(request.body)
    const tarefaNova = await tarefaService.criarTarefa(request.user.id, dados)
    return reply.status(201).send(tarefaNova)
}

export async function editar(request: FastifyRequest){
    const {id} = idParamsSchema.parse(request.params)
    const dados = editarTarefaSchema.parse(request.body)
    return await tarefaService.editarTarefa(request.user.id, id,dados)
    }

export async function apagar(request: FastifyRequest, reply: FastifyReply) {
    const { id } = idParamsSchema.parse(request.params)
    await tarefaService.apagarTarefa(request.user.id, id)
    return reply.status(204).send()
}

export async function concluir(request: FastifyRequest) {
    const { id } = idParamsSchema.parse(request.params)
    return tarefaService.concluirTarefa(request.user.id, id)
}

export async function reabrir(request: FastifyRequest) {
    const { id } = idParamsSchema.parse(request.params)
    return tarefaService.reabriTarefa(request.user.id, id)
}