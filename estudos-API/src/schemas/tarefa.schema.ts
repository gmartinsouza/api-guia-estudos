import {z} from 'zod'

export const criarTarefaSchema = z.object({
    titulo: z.string({error: "o titulo e obrigatorio"}).trim().min(1, "o titulo e obrigatorio")
})
// z.object -> os dados tem que ser um objeto com estes campos
// titulo -> campo chamado de titulo
//z.string({error: ""}) ----- z.trim -> tira os espacos em branco 
//min(1, "") -> precisa ter ao menos um caractere

export const idParamsSchema = z.object({
    id: z.coerce.number({error: "o id deve ser um número"}).int().positive('o id deve ser positivo')
})
// z.coerce.number -> converte o a string id para number
//.int() precisa ser inteiro
// .positive -> precisa ser positivo


export const editarTarefaSchema = z.object({
    titulo: z.string({error: "o titulo devia ser um texto"}).trim().min(1, "o titulo não pode ser vazio")
    .optional(),
    feito: z.boolean({error: "precisa ser um bool"}).optional()
})

export type CriarTarefaInput = z.infer<typeof criarTarefaSchema>
export type IdParamsInput = z.infer<typeof idParamsSchema>
export type EditarTarefaInput = z.infer<typeof editarTarefaSchema>
// z.infer -> criar um tipo typeScript a partir desse molde
// é o mesmo que escrever na mão:  type CriarTarefaInput = { titulo: string }