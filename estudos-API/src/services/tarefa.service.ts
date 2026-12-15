// A TEMIDA COZINHA !!! 

import {AppError} from '../errors/AppError'
import {prisma} from '../lib/prisma'


import type { CriarTarefaInput,EditarTarefaInput } from '../schemas/tarefa.schema'


async function BuscarTarefaOuFalhar(usuarioId: number, id: number){
    const tarefa = await prisma.tarefa.findFirst({where: {id, usuarioId}})
    if(!tarefa){
        throw new AppError("Tarefa não encontrada", 404)
    }
    return tarefa
}

//esse código vai ser utilizado em editar e criar tarefa
//substitui: 
// * criarTarefa tarefas.find((t) => t.titulo.toLowerCase() === dados.titulo.toLowerCase())
// * tarefas.find((t) => t.id !== id && t.titulo.toLowerCase() === dados.titulo?.toLowerCase())

 async function buscarTituloRepetido(usuarioId: number, titulo: string, ignorarId?: number){
    return prisma.tarefa.findFirst({
        where: {
            usuarioId,
            titulo: {equals: titulo, mode: 'insensitive'},// insensitive é um toLowerCase do Prisma 
            id: {not: ignorarId} // t.id !== id
        },
    })
}

export async function listar(usuarioId: number){
    return prisma.tarefa.findMany({where: {usuarioId}, orderBy: {id: 'asc'}})
}

export async function contarTarefas(usuarioId: number, ){
    return prisma.tarefa.count({where: {usuarioId}})
}

export async function listarFeitas(usuarioId: number){
    return prisma.tarefa.findMany({ where: { usuarioId, feito: true }, orderBy: { id: 'asc' } })
}

export async function buscarTarefaPorId(usuarioId: number ,id: number){
    return BuscarTarefaOuFalhar(usuarioId, id)
}

export async function criarTarefa(usuarioId: number, dados: CriarTarefaInput){
    if(await buscarTituloRepetido(usuarioId, dados.titulo)){
        throw new AppError("Tarefa já existente", 409)
    }
    return prisma.tarefa.create({data: {titulo: dados.titulo, usuarioId}})
}

export async function editarTarefa(usuarioId: number, id: number, dados: EditarTarefaInput){
    await BuscarTarefaOuFalhar(usuarioId, id)

    if(dados.titulo !== undefined && await buscarTituloRepetido(usuarioId, dados.titulo, id)){
        throw new AppError("Tarefa já existente", 409)
    }

    return prisma.tarefa.update({where: {id} , data:dados})
    
}

export async function apagarTarefa(usuarioId: number ,id: number){
    await BuscarTarefaOuFalhar(usuarioId,id)

    await prisma.tarefa.delete({where: {id}})
}

export async function concluirTarefa(usuarioId: number, id: number){
    const tarefa = await buscarTarefaPorId(usuarioId, id)

    if(tarefa.feito === true){
        throw new AppError("Essa tarefa já está feita", 400)
    }

    return prisma.tarefa.update({where: {id}, data: { feito: true}})
}

export async function reabriTarefa(usuarioId: number, id: number){
    const tarefa = await BuscarTarefaOuFalhar(usuarioId, id)

    if(tarefa.feito === false){
        throw new AppError("a tarefa ainda está em aberto",400)
    }

    return prisma.tarefa.update({where: {id}, data: {feito:false} })

}