
## Type provider no fastify

Para configurar um Type Provider no Fastify (TypeScript), você chama .withTypeProvider<SeuProvider>() na instância do servidor para que o Fastify infira automaticamente os tipos de body, querystring, params, headers e response a partir dos seus schemas.

Os principais providers suportados são TypeBox, JSON Schema to TS e Zod.

```bash
npm i fastify-type-provider-zod
```

```ts
import fastify from 'fastify'
import {
  ZodTypeProvider,
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod'
import { z } from 'zod/v4'

const app = fastify().withTypeProvider<ZodTypeProvider>()

app.setValidatorCompiler(validatorCompiler)
app.setSerializerCompiler(serializerCompiler)
```

## arquivos .d.ts

Os arquivos .d.ts são usados pelo TypeScript durante a análise e a compilação. Eles não são executados pelo Node.js como código da aplicação.

Um .d.ts separado é especialmente útil quando você quer:
- Descrever os tipos de uma biblioteca JavaScript.
- Ampliar tipos de um pacote, como Fastify.
- Compartilhar declarações que não precisam de implementação no arquivo.
- Distribuir declarações de tipos junto com uma biblioteca.

- decorate() cria a propriedade durante a execução.
- declare module informa ao TypeScript como ela deve ser tipada.