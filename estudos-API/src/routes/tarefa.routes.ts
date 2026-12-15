import type {FastifyInstance} from 'fastify'
import * as tarefaController from "../controllers/tarefa.controller"

export async function tarefaRoutes(app: FastifyInstance) {
    app.get('/', tarefaController.listar)
    app.get('/count', tarefaController.contar)
    app.get('/feitas', tarefaController.listarFeitas)
    app.get('/:id', tarefaController.buscarPorId)
    app.post('/', tarefaController.criar)
    app.put('/:id', tarefaController.editar)
    app.delete('/:id', tarefaController.apagar)
    app.post('/:id/concluir', tarefaController.concluir)
    app.post('/:id/reabrir', tarefaController.reabrir)

}