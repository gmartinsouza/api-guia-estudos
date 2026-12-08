import {buildApp} from './app'

const app = buildApp()

await app.listen({port: 4000})
console.log("acabou a paz")