// // O GARÇOM 
// import type { FastifyReply, FastifyRequest } from "fastify";

// import * as tarefaService from '../services/tarefa.service'
// import  { CriarTarefaScheme } from "../schemas/tarefa.schema";

import type { FastifyReply, FastifyRequest } from 'fastify'
import * as tarefaService from '../services/tarefa.service'
import { criarTarefaSchema, editarTarefaSchema, idParamsSchema } from '../schemas/tarefa.schema'

export function listar() {
    return { tarefas: tarefaService.listar() }
}

export function contar() {
    return { total: tarefaService.contarTarefas() }
}

export function listarFeitas() {
    return { tarefas: tarefaService.listarFeitas() }
}

export function buscarPorId(request: FastifyRequest) {
    const { id } = idParamsSchema.parse(request.params)
    return tarefaService.buscarTarefaPorId(id)
}

// export function criar(request: FastifyRequest, reply: FastifyReply) {
//     const dados = criarTarefaSchema.parse(request.body)
//     const tarefa = tarefaService.criarTarefa(dados)
//     return reply.status(201).send(tarefa)
// }

export function criar(request: FastifyRequest, reply: FastifyReply){
    const dados = criarTarefaSchema.parse(request.body)
    const tarefaNova = tarefaService.criarTarefa(dados)
    return reply.status(201).send(tarefaNova)
}

export function editar(request: FastifyRequest){
    const {id} = idParamsSchema.parse(request.params)
    const dados = editarTarefaSchema.parse(request.body)
    return tarefaService.editarTarefa(id,dados)
    }

export function apagar(request: FastifyRequest, reply: FastifyReply) {
    const { id } = idParamsSchema.parse(request.params)
    tarefaService.apagarTarefa(id)
    return reply.status(204).send()
}

export function concluir(request: FastifyRequest) {
    const { id } = idParamsSchema.parse(request.params)
    return tarefaService.concluirTarefa(id)
}

export function reabrir(request: FastifyRequest) {
    const { id } = idParamsSchema.parse(request.params)
    return tarefaService.reabriTarefa(id)
}