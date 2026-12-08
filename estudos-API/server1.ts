import { number, z, ZodError } from 'zod';
// Zod error vai ser utilizado para criar um error handler 

import Fastify, { type FastifyError } from "fastify";
import { id } from 'zod/locales';
//importa o Fastify

const app = Fastify({ logger: true});
//traz o Fastify para dentro desse arquivo
//logger true significa que vai escrever tudo no terminal

const tarefas = [
    {id: 1, titulo:"estudar api", feito: true},
    {id: 2, titulo:"ir para a academia", feito: false}
]

const criarTarefaSchema = z.object({
    titulo: z.string({error: "o titulo e obrigatorio"}).trim().min(1, "o titulo e obrigatorio")
})
// z.object -> os dados tem que ser um objeto com estes campos
// titulo -> campo chamado de titulo
//z.string({error: ""}) ----- z.trim -> tira os espacos em branco 
//min(1, "") -> precisa ter ao menos um caractere

const idParamsSchema = z.object({
    id: z.coerce.number({error: "o id deve ser um número"}).int().positive('o id deve ser positivo')
})
// z.coerce.number -> converte o a string id para number
//.int() precisa ser inteiro
// .positive -> precisa ser positivo


const editarTarefaSchema = z.object({
    titulo: z.string({error: "o titulo devia ser um texto"}).trim().min(1, "o titulo não pode ser vazio")
    .optional(),
    feito: z.boolean({error: "precisa ser um bool"}).optional()
})





// quando qualquer coisa der erro o fastify vai chamar essa função
app.setErrorHandler((error: FastifyError, request,reply) =>{
    // erro da validação Zod -> 400 com a mensagem molde
    if(error instanceof ZodError){
        return reply.status(400).send({mensagem: error.issues[0]?.message})
    }

    //para qualquer outro erro printamos no console
    console.error(error);
    return reply.status(error.statusCode ?? 500).send({mensagem: error.message})

})

let proximoId = tarefas.length + 1;




app.get('/tarefas', (request,reply) =>{
    return {tarefas: tarefas};
})

app.get('/tarefas/count', () =>{
    return {total: tarefas.length};
})

app.get('/tarefas/feitas', async(request, reply) =>{
    const tarefasFeitas = tarefas.filter((t) => t.feito === true); 
    //filter sempre devolve uma lista 

    if(!tarefasFeitas){
        return reply.code(404).send({mensagem: "nenhuma tarefa feita foi encontrada"});
    }
    return {tarefas: tarefasFeitas};
})




// buscar uma tarefa pelo id com Zod 
app.get('/tarefa/:id', async(request,reply) =>{
    const {id} = idParamsSchema.parse(request.params);

    const tarefa = tarefas.find((t) => t.id === Number(id));

    if(!tarefa){
        return reply.status(404).send({mensagem: "tarefa não encontrada"});
    }

    return tarefa;

})

// POST com o Zod
app.post('/tarefa',  async(request,reply) =>{
  const {titulo} = criarTarefaSchema.parse(request.body);

  const tarefaNova = {id: proximoId, titulo: titulo, feito: false};

  proximoId++;
  tarefas.push(tarefaNova)

  return reply.status(200).send({mensagem: tarefaNova})

})

// PUT com Zod 
app.put('/tarefa/:id', async(request,reply) =>{
    const {id} = idParamsSchema.parse(request.params);
    const {titulo, feito} = editarTarefaSchema.parse(request.body)

    const tarefa = tarefas.find((t) => t.id === Number(id));

    if(!tarefa){
        return reply.status(404).send({mensagem: "tarefa não encontrada"})
    }

    if(titulo !== undefined){
        tarefa.titulo = titulo;
    }

    if(feito !== undefined){
        tarefa.feito = false;
    }

    return tarefa;
})

app.delete('/tarefa/:id', async(request,reply) =>{
    const {id} = idParamsSchema.parse(request.params)

    const posicao = tarefas.findIndex((t) => t.id === Number(id))

    if(posicao === -1){
        return reply.status(404).send({mensagem: "tarefa não encontrada"})
    }

    tarefas.splice(posicao , 1);

    return reply.status(204).send({mensagem: "tarefa apagada"})
})


app.post('/tarefa/:id/concluir', async(Request,reply) =>{
    const {id} = idParamsSchema.parse(Request.params)

    const tarefa = tarefas.find((t) => t.id === Number(id))

    if(!tarefa){
        return reply.status(404).send({mensagem: "Tarefa não encontrada"})
    }

    if(tarefa.feito === true){
        return reply.status(400).send({mensagem: "Tarefa já está feita"}) 
    }

    tarefa.feito = true
    return reply.status(200).send({mensagem: "tarefa atualizada para feita"})
})


app.post('/tarefa/:id/reabrir', async(request,reply) =>{
    const {id} = idParamsSchema.parse(request.body)

    const tarefa = tarefas.find((t) => t.id === Number(id))

    if(!tarefa){
        return reply.status(400).send({mensagem: "Tarefa já está feita"})
    }

    if(tarefa.feito === false){
        return reply.status(400).send({mensagem: "Tarefa ainda está em aberto"})
    }

    tarefa.feito = false
    return tarefa
})


//buscar uma tarefa pelo id
// app.get('/tarefas/:id', async(request, reply) =>{
//     const {id} = request.params as {id: string}

//     const tarefa = tarefas.find((t) => t.id === Number(id));
//     //precisa converter para tipo number a string id 

//     if(!tarefa){
//         return reply.status(404).send({mensagem: "tarefa não encontrada"})
//     }

//     return tarefa
// })





// // POST sem o Zod
// app.post('/tarefas', async(request,reply) => {
//     const {titulo} = request.body as {titulo?: string};
//     // adiciona a interrogação pq o título não pode vir
    
//     // agora vamos enviar dados para a API 
//     let proximoId = tarefas.length + 1;

//     if(!titulo || titulo.trim()){
//         return reply.code(400).send({mensagem: "o titulo veio vazio e é obrigatório"});
//     }

//     const tarefaNova = {id: proximoId, titulo: titulo, feito: false}

//     proximoId++;
//     tarefas.push(tarefaNova);

//     return reply.code(201).send({mensagem: "tarefa adicionada"});

// })

// // POST com o Zod parcial
// app.post('/tarefas', (request, reply) => {
//     const resultado = criarTarefaSchema.safeParse(request.body)

//     if (!resultado.success) {
//         return reply.status(400).send({ mensagem: resultado.error.issues[0]?.message })
//     }

//     const { titulo } = resultado.data

//     const tarefaNova = { id: proximoId, titulo: titulo, feito: false }
//     proximoId++
//     tarefas.push(tarefaNova)

//     return reply.status(201).send(tarefaNova)
// })

// tarefa de editar e apagar (PUT e DELETE){






// // PUT -> atualizar
// app.put('/tarefas:id', async(request, reply) =>{
//     const {id} = request.params as {id: string};

//     const{titulo, feito} = request.body as {titulo?: string, feito?: boolean};

//     const tarefa = tarefas.find((t) => t.id === Number(id));

//     if(!tarefa){
//         return reply.code(404).send({mensagem: "tarefa não encontrada"});
//     }

//     if(titulo !== undefined){
//         if(!titulo.trim()){
//             return reply.code(400).send({mensagem: "o titulo não pode ser vazio"});
//         }

//         tarefa.titulo = titulo.trim();
//     }

//    if(feito !== undefined){
//     tarefa.feito = feito;
//    }

//    return tarefa;

// })


// // DELETE -> apagar uma tarefa!!
// app.delete('/tarefas/:id', async(request,reply) =>{
//     const {id} = request.params as {id: string};

//     const posicao = tarefas.findIndex((t) => t.id = Number(id));

//     if(posicao === -1){
//         return reply.status(404).send({mensagem: "id não encontrado"});
//     }

//     tarefas.splice(posicao, 1); // ver melhor como o splice funciona

//     return reply.status(204).send({mensagem: `tarefa de id ${id} foi removida`})

// })

// POST -> alterar uma tarefa como feita a partir do Id

// app.post('/tarefas/:id/concluir', async(request, reply) =>{
//     const {id} = request.params as {id: string};

//     const tarefa = tarefas.find((t) => t.id === Number(id));

//     if(!tarefa){
//         return reply.status(404).send({mensagem: "id não encontrado"});
//     }

//     if(tarefa.feito === true){
//         return reply.status(400).send({mensagem: "tarefa já concluida"});
//     }

//     tarefa.feito = true;
// })

// app.post('/tarefas/:id/reabrir', async(request,reply) =>{
//     const {id} = request.params as {id: string};
//     const tarefa = tarefas.find((t) => t.id === Number(id));

//     if(!tarefa){
//         return reply.status(404).send({mensagem: "tarefa não encontrado"});
//     }

//     if(tarefa.feito === false){
//         return reply.status(400).send({mensagem: "tarefa não foi concluida"});
//     }

//     tarefa.feito = false;
//     return tarefa;
// })



await app.listen({port: 4000});
//ligando o servidor na porta 4000


console.log("Servidor Rodando");
