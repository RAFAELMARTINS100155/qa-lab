# qa-lab

Testes de API da ServeRest, com `node:test` e `fetch`, sem dependências.

## Comandos

- Subir a API (terminal separado, fica aberta): `npx serverest@latest`
- Rodar tudo: `npm test`
- Rodar um arquivo: `node --test tests/usuarios.test.js`

## Padrões de teste

- Um arquivo por recurso: `tests/<recurso>.test.js`. Use `tests/usuarios.test.js` como modelo.
- Nome do teste em português, com método, rota, condição e resultado: `POST /usuarios com e-mail já cadastrado retorna 400`.
- Separe com comentários: Preparação, Ação, Verificação.
- Cada teste cria a própria massa, com dado único (`randomUUID`), e não depende da ordem nem de outro teste.
- Quem cria, apaga: registre a limpeza com `t.after`, antes das verificações.
- Verifique status, mensagem e efeito. Em caso de recusa, prove que nada foi criado ou alterado.

## Limites

- Não instale dependências.
- Não altere um teste existente para ele passar. Se falhar, mostre o motivo e pergunte.
- Se a API responder diferente do esperado, não ajuste a verificação: relate como possível defeito.
- Nunca grave senha ou token real. Só a massa pública de treino da ServeRest.
- Não faça commit nem push sem eu pedir.
