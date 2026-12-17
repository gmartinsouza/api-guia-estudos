// ensinando ao typeScript o que tem no crachá jwt 

import '@fastify/jwt'

declare module '@fastify/jwt' {
    interface FastifyJWT {
        payload: {id: string} // oq coloca no chachá na hora do login
        user: {id: string} //oq se le do cracha depois com request.user
    }
}

// 0 .d é pq é um arquivo só de declaração 
