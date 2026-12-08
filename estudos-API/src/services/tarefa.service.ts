// A TEMIDA COZINHA !!! 

import {AppError} from '../errors/AppError'

import type { CriarTarefaInput, IdParamsInput, EditarTarefaInput } from '../schemas/tarefa.schema'

const tarefas =[
    {id: 1, titulo: "comer morango", feito: true},
    {id: 2, titulo: "comer banana", feito: false}
]

let proxId = tarefas.length + 1

function BuscarTarefaOuFalhar(id: number){
    const tarefa = tarefas.find((t) => t.id === Number(id))
    if(!tarefa){
        throw new AppError("Tarefa não encontrada", 404)
    }
    return tarefa
}

export function listar(){
    return tarefas
}

export function contarTarefas(){
    return tarefas.length
}

export function listarFeitas(){
    const tarefasFeitas = tarefas.filter((t) => t.feito === true)
    return tarefasFeitas
}

export function buscarTarefaPorId(id: number){
    return BuscarTarefaOuFalhar(id)
}

export function criarTarefa(dados: CriarTarefaInput){
    const tarefaNova = {id: proxId, titulo: dados.titulo, feito: false}
    if(tarefas.find((t) => t.titulo.toLowerCase() === dados.titulo.toLowerCase() )){
        throw new AppError("já existe uma tarefa com esse nome", 409)
    }
    proxId++
    tarefas.push(tarefaNova)
    return tarefaNova
}

export function editarTarefa(id: number, dados: EditarTarefaInput){
    const tarefa = BuscarTarefaOuFalhar(id)
    if(tarefas.find((t) => t.id !== id && t.titulo.toLowerCase() === dados.titulo?.toLowerCase() )){
        throw new AppError("já existe uma tarefa com esse nome", 409)
    }
    
    if(dados.titulo !== undefined){
        tarefa.titulo = dados.titulo
    } 

    if(dados.feito !== undefined){
        tarefa.feito = dados.feito
    }

    return tarefa
}

export function apagarTarefa(id: number){
    const tarefa = BuscarTarefaOuFalhar(id)

    const posicao = tarefas.indexOf(tarefa)
    tarefas.splice(posicao, 1)
}

export function concluirTarefa(id: number){
    const tarefa = BuscarTarefaOuFalhar(id)

    if(tarefa.feito === true){
        throw new AppError("Essa tarefa já foi feita", 400)
    }

    tarefa.feito = true
    return tarefa
}

export function reabriTarefa(id: number){
    const tarefa = BuscarTarefaOuFalhar(id)

    if(tarefa.feito === false){
        throw new AppError("a tarefa ainda está em aberto", 400)
    }

    tarefa.feito = false 
    return tarefa
}