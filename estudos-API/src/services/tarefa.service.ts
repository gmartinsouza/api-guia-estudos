// A TEMIDA COZINHA !!! 

import {AppError} from '../errors/AppError'
import {prisma} from '../lib/prisma'


import type { CriarTarefaInput,EditarTarefaInput } from '../schemas/tarefa.schema'

// const tarefas =[
//     {id: 1, titulo: "comer morango", feito: true},
//     {id: 2, titulo: "comer banana", feito: false}
// ]

// let proxId = tarefas.length + 1

async function BuscarTarefaOuFalhar(id: number){
    const tarefa = await prisma.tarefa.findUnique({where: {id}})
    if(!tarefa){
        throw new AppError("Tarefa não encontrada", 404)
    }
    return tarefa
}

//esse código vai ser utilizado em editar e criar tarefa
//substitui: 
// * criarTarefa tarefas.find((t) => t.titulo.toLowerCase() === dados.titulo.toLowerCase())
// * tarefas.find((t) => t.id !== id && t.titulo.toLowerCase() === dados.titulo?.toLowerCase())

 async function buscarTituloRepetido(titulo: string, ignorarId?: number){
    return prisma.tarefa.findFirst({
        where: {
            titulo: {equals: titulo, mode: 'insensitive'},// insensitive é um toLowerCase do Prisma 
            id: {not: ignorarId} // t.id !== id
        },
    })
}

export async function listar(){
    return prisma.tarefa.findMany({orderBy: {id: 'asc'}})
}

export async function contarTarefas(){
    return prisma.tarefa.count()
}

export async function listarFeitas(){
    return prisma.tarefa.findMany({where: {feito: true}, orderBy: {id: 'asc'}})
}

export async function buscarTarefaPorId(id: number){
    return BuscarTarefaOuFalhar(id)
}

export async function criarTarefa(dados: CriarTarefaInput){
    if(await buscarTituloRepetido(dados.titulo)){
        throw new AppError("Tarefa já existente", 409)
    }
    return prisma.tarefa.create({data: {titulo: dados.titulo}})
}

export async function editarTarefa(id: number, dados: EditarTarefaInput){
    await BuscarTarefaOuFalhar(id)

    if(dados.titulo !== undefined && await buscarTituloRepetido(dados.titulo, id)){
        throw new AppError("Tarefa já existente", 409)
    }

    return prisma.tarefa.update({where: {id} , data:dados})
    
}

export async function apagarTarefa(id: number){
    await BuscarTarefaOuFalhar(id)

    await prisma.tarefa.delete({where: {id}})
}

export async function concluirTarefa(id: number){
    const tarefa = await buscarTarefaPorId(id)

    if(tarefa.feito === true){
        throw new AppError("Essa tarefa já está feita", 400)
    }

    return prisma.tarefa.update({where: {id}, data: { feito: true}})
}

export async function reabriTarefa(id: number){
    const tarefa = await BuscarTarefaOuFalhar(id)

    if(tarefa.feito === false){
        throw new AppError("a tarefa ainda está em aberto",400)
    }

    return prisma.tarefa.update({where: {id}, data: {feito:false} })

}