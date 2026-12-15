import {z} from 'zod'

export const registrarSchema = z.object({
    nome: z.string({error: "o nome é obrigatório"}).trim().min(1, "o nome é obrigatório"),
    email: z.email({error: "o email é inválido"}).trim().toLowerCase(),
    senha: z.string({error: "a senha é obrigatória"}).min(6, "a senha precisa ter ao menos 6 caracteres homi")
})

export const loginSchema = z.object({
    email: z.email({error: "email invalido"}).trim().toLowerCase(),
    senha: z.string({error: "a senha é inválida"}).min(1, "a senha é obrigatória rapaz")
})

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
export type RegistrarInput = z.infer<typeof registrarSchema>
export type LoginInput = z.infer<typeof loginSchema>

// z.infer -> criar um tipo typeScript a partir desse molde
// é o mesmo que escrever na mão:  type CriarTarefaInput = { titulo: string }