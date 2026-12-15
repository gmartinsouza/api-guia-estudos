import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'bun:test'
import { buildApp } from '../src/app'
import { criarUsuarioELogar,  limparBanco } from './helper'

const app = buildApp()

let ana: { authorization: string }
let beto: { authorization: string }

beforeAll(async () => {
    await app.ready()
})

afterAll(async () => {
    await app.close()
})

beforeEach(async () => {
    await limparBanco()
    ana = await criarUsuarioELogar(app, 'Ana', 'ana@email.com')
    beto = await criarUsuarioELogar(app, 'Beto', 'beto@email.com')
})

async function criarTarefa(dono: { authorization: string }, titulo: string) {
    const resposta = await app.inject({
        method: 'POST',
        url: '/tarefas',
        headers: dono,
        payload: { titulo },
    })
    return resposta.json()
}

describe('sem crachá', () => {
    test('sem token responde 401', async () => {
        const resposta = await app.inject({ method: 'GET', url: '/tarefas' })

        expect(resposta.statusCode).toBe(401)
    })

    test('com token falso responde 401', async () => {
        const resposta = await app.inject({
            method: 'GET',
            url: '/tarefas',
            headers: { authorization: 'Bearer token.falso.aqui' },
        })

        expect(resposta.statusCode).toBe(401)
    })
})

describe('tarefas de um usuário', () => {
    test('cria uma tarefa', async () => {
        const resposta = await app.inject({
            method: 'POST',
            url: '/tarefas',
            headers: ana,
            payload: { titulo: 'estudar' },
        })

        expect(resposta.statusCode).toBe(201)
        expect(resposta.json().titulo).toBe('estudar')
        expect(resposta.json().feito).toBe(false)
    })

    test('recusa título repetido do mesmo usuário', async () => {
        await criarTarefa(ana, 'estudar')

        const resposta = await app.inject({
            method: 'POST',
            url: '/tarefas',
            headers: ana,
            payload: { titulo: 'ESTUDAR' },
        })

        expect(resposta.statusCode).toBe(409)
    })

    test('recusa título vazio', async () => {
        const resposta = await app.inject({
            method: 'POST',
            url: '/tarefas',
            headers: ana,
            payload: { titulo: '   ' },
        })

        expect(resposta.statusCode).toBe(400)
    })

    test('conclui e aparece em /feitas', async () => {
        const estudar = await criarTarefa(ana, 'estudar')
        await criarTarefa(ana, 'academia')

        const concluir = await app.inject({
            method: 'POST',
            url: `/tarefas/${estudar.id}/concluir`,
            headers: ana,
        })
        const feitas = await app.inject({ method: 'GET', url: '/tarefas/feitas', headers: ana })

        expect(concluir.statusCode).toBe(200)
        expect(feitas.json().tarefas).toHaveLength(1)
        expect(feitas.json().tarefas[0].titulo).toBe('estudar')
    })

    test('não conclui duas vezes', async () => {
        const estudar = await criarTarefa(ana, 'estudar')
        await app.inject({ method: 'POST', url: `/tarefas/${estudar.id}/concluir`, headers: ana })

        const deNovo = await app.inject({
            method: 'POST',
            url: `/tarefas/${estudar.id}/concluir`,
            headers: ana,
        })

        expect(deNovo.statusCode).toBe(400)
    })

    test('apaga uma tarefa', async () => {
        const estudar = await criarTarefa(ana, 'estudar')

        const apagar = await app.inject({ method: 'DELETE', url: `/tarefas/${estudar.id}`, headers: ana })
        const buscar = await app.inject({ method: 'GET', url: `/tarefas/${estudar.id}`, headers: ana })

        expect(apagar.statusCode).toBe(204)
        expect(buscar.statusCode).toBe(404)
    })
})

describe('cada um vê só as suas tarefas', () => {
    test('o Beto não vê as tarefas da Ana na lista', async () => {
        await criarTarefa(ana, 'estudar')

        const resposta = await app.inject({ method: 'GET', url: '/tarefas', headers: beto })

        expect(resposta.json().tarefas).toHaveLength(0)
    })

    test('o Beto recebe 404 ao mexer numa tarefa da Ana', async () => {
        const daAna = await criarTarefa(ana, 'estudar')

        const buscar = await app.inject({ method: 'GET', url: `/tarefas/${daAna.id}`, headers: beto })
        const editar = await app.inject({
            method: 'PUT',
            url: `/tarefas/${daAna.id}`,
            headers: beto,
            payload: { titulo: 'hackeada' },
        })
        const apagar = await app.inject({ method: 'DELETE', url: `/tarefas/${daAna.id}`, headers: beto })

        expect(buscar.statusCode).toBe(404)
        expect(editar.statusCode).toBe(404)
        expect(apagar.statusCode).toBe(404)
    })

    test('a tarefa da Ana continua intacta depois do ataque', async () => {
        const daAna = await criarTarefa(ana, 'estudar')
        await app.inject({ method: 'PUT', url: `/tarefas/${daAna.id}`, headers: beto, payload: { titulo: 'hackeada' } })
        await app.inject({ method: 'DELETE', url: `/tarefas/${daAna.id}`, headers: beto })

        const resposta = await app.inject({ method: 'GET', url: `/tarefas/${daAna.id}`, headers: ana })

        expect(resposta.statusCode).toBe(200)
        expect(resposta.json().titulo).toBe('estudar')
    })

    test('usuários diferentes podem ter tarefas com o mesmo título', async () => {
        await criarTarefa(ana, 'estudar')

        const resposta = await app.inject({
            method: 'POST',
            url: '/tarefas',
            headers: beto,
            payload: { titulo: 'estudar' },
        })

        expect(resposta.statusCode).toBe(201)
    })
})