# qa-lab

Testes da ServeRest: API com `node:test` e `fetch` (`tests/`), tela e API com Playwright (`e2e/`). As únicas dependências são `@playwright/test`, `playwright-bdd` (executa os cenários em Gherkin de `e2e/bdd/`) e `@types/node` (tipos do Node.js para o TypeScript de `e2e/`).

## Comandos

- Subir a API (terminal separado, fica aberta): `npx serverest@latest`
- Instalar o Playwright (só para `e2e/`): `npm ci` e `npx playwright install chromium`
- Rodar os testes de `tests/`: `npm test`
- Rodar os testes de `e2e/`: `npm run test:e2e`
- Rodar só os cenários em Gherkin de `e2e/bdd/`: `npm run test:bdd`
- Rodar um arquivo: `node --test tests/usuarios.test.js` ou `npx playwright test e2e/login.web.spec.ts`

## Padrões de teste

- Um arquivo por recurso: `tests/<recurso>.test.js`. Use `tests/usuarios.test.js` como modelo.
- Nome do teste em português, com método, rota, condição e resultado: `POST /usuarios com e-mail já cadastrado retorna 400`.
- Separe com comentários: Preparação, Ação, Verificação.
- Cada teste cria a própria massa, com dado único (`randomUUID`), e não depende da ordem nem de outro teste.
- Quem cria, apaga: registre a limpeza com `t.after`, antes das verificações.
- Verifique status, mensagem e efeito. Em caso de recusa, prove que nada foi criado ou alterado.
- Antes de escrever, confira a resposta real da API numa sondagem que apague o que criar.
- Para criar ou excluir produto, use token de administrador. Na limpeza, apague o produto antes do usuário dono do token.
- Ao testar uma recusa, deixe todo o resto válido, para só haver um motivo para ela.

## Fluxo

- Branch, commit e PR: siga "Como contribuir" no `README.md`.
- Ao criar ou remover teste, atualize "O que é testado" e "Estrutura" no `README.md`.

## Limites

- Não instale dependências.
- Não altere um teste existente para ele passar. Se falhar, mostre o motivo e pergunte.
- Se a API responder diferente do esperado, não ajuste a verificação: relate como possível defeito.
- Nunca grave senha ou token real. Só a massa pública de treino da ServeRest.
- Não faça commit nem push sem eu pedir.
