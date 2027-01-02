# qa-lab

[![Testes de API](https://github.com/RAFAELMARTINS100155/qa-lab/actions/workflows/testes.yml/badge.svg)](https://github.com/RAFAELMARTINS100155/qa-lab/actions/workflows/testes.yml)

Laboratório de testes automatizados de API e de tela. O alvo é a [ServeRest](https://github.com/ServeRest/ServeRest), uma API de estudo que simula uma loja virtual e roda no próprio computador.

Os testes cobrem usuários, login, produtos e carrinho, em três abordagens independentes:

| Abordagem | Ferramentas | Onde fica |
|---|---|---|
| JavaScript | `node:test` e `fetch`, nativos do Node.js | [`tests/`](tests/) |
| Coleção | Postman e Newman | [`api/`](api/) |
| Tela e API | Playwright e TypeScript | [`e2e/`](e2e/) |

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org/) 22 ou superior.

1. Clone o repositório e entre na pasta:

   ```bash
   git clone https://github.com/RAFAELMARTINS100155/qa-lab.git
   cd qa-lab
   ```

2. Instale o Playwright e o navegador que ele usa:

   ```bash
   npm ci
   npx playwright install chromium
   ```

3. Suba a ServeRest e deixe o terminal aberto:

   ```bash
   npx serverest@latest
   ```

4. Em outro terminal, na raiz do repositório, rode os testes:

   ```bash
   # Testes em JavaScript
   npm test

   # Coleção do Postman
   npx newman run api/qa-lab.postman_collection.json

   # Testes com Playwright
   npm run test:e2e

   # Só os cenários em Gherkin
   npm run test:bdd
   ```

O passo 2 só é necessário para os testes com Playwright. Ele instala as três dependências do projeto: `@playwright/test`, `playwright-bdd`, que transforma os cenários em Gherkin em testes do Playwright, e `@types/node`, que fornece os tipos do Node.js para o TypeScript. Os testes em JavaScript usam apenas o Node.js, e o `npx` baixa a ServeRest e o Newman.

Os testes de tela precisam de internet: eles abrem o site público [front.serverest.dev](https://front.serverest.dev) e desviam as chamadas dele para a API local.

## O que é testado

| Cenário | JavaScript | Postman | Playwright |
|---|:---:|:---:|:---:|
| Cadastrar usuário com sucesso | ✅ | ✅ | |
| Recusar cadastro com e-mail duplicado | ✅ | ✅ | |
| Cadastrar usuário comum pela tela | | | ✅ |
| Listar usuários | | ✅ | |
| Excluir usuário | ✅ | ✅ | |
| Alterar usuário | | | ✅ |
| Recusar alteração com e-mail de outro usuário | | | ✅ |
| Recusar busca de usuário inexistente | | | ✅ |
| Fazer login com dados válidos | ✅ | ✅ | |
| Recusar login com senha inválida | ✅ | ✅ | |
| Entrar pela tela como usuário comum e abrir a loja | | | ✅ |
| Entrar pela tela como administrador e abrir a área administrativa | | | ✅ |
| Mostrar erro na tela de login com senha errada | | | ✅ |
| Listar produtos | ✅ | ✅ | |
| Cadastrar produto como administrador | ✅ | | |
| Recusar cadastro de produto por usuário comum | ✅ | | |
| Recusar cadastro de produto sem token | ✅ | | |
| Recusar produto com nome já cadastrado | ✅ | | |
| Recusar produto com preço zero | ✅ | | |
| Recusar produto com quantidade negativa | ✅ | | |
| Cadastrar produto com quantidade zero | ✅ | | |
| Recusar produto com JSON malformado | ✅ | | |
| Recusar produto com corpo maior que 100 KB | ✅ | | |
| Recusar produto com mais de 1000 parâmetros de formulário | ✅ | | |
| Reservar o estoque ao colocar produto no carrinho | | | ✅ |
| Recusar carrinho com quantidade maior que o estoque | | | ✅ |
| Devolver o estoque ao cancelar a compra | | | ✅ |
| Liberar o carrinho sem devolver o estoque ao concluir a compra | | | ✅ |

## Estrutura

```text
qa-lab/
├── .github/workflows/testes.yml          # Executa os testes no GitHub Actions
├── api/
│   ├── README.md                         # Detalhes da coleção e problemas comuns
│   └── qa-lab.postman_collection.json    # Coleção do Postman
├── docs/
│   ├── bdd/
│   │   ├── resgate.feature               # Cenários do resgate parcial em Gherkin (estudo, não é executado)
│   │   └── resgate.md                    # Example Mapping do resgate parcial: regras, exemplos e perguntas
│   ├── azure-pipelines.yml               # Job playwright na sintaxe do Azure Pipelines (estudo, não é executado)
│   └── revisao-ia.md                     # Como a IA foi usada e revisada
├── e2e/
│   ├── bdd/
│   │   ├── carrinho.feature              # Cenários da reserva de estoque pelo carrinho em Gherkin
│   │   ├── carrinho.steps.ts             # Código de cada passo dos cenários
│   │   └── fixtures.ts                   # Loja de cada cenário, com limpeza
│   ├── pages/
│   │   ├── CadastroPage.ts               # Elementos e ações da tela de cadastro
│   │   └── LoginPage.ts                  # Elementos e ações da tela de login
│   ├── support/
│   │   ├── ambiente.ts                   # Endereços da API e da tela
│   │   ├── fixtures.ts                   # Massa com limpeza e tela ligada à API local
│   │   └── usuarios.ts                   # Dados e chamadas de usuários
│   ├── cadastro.web.spec.ts              # Cadastro pela tela
│   ├── login.web.spec.ts                 # Login pela tela
│   └── usuarios.api.spec.ts              # Alteração e busca de usuários pela API
├── sql/
│   ├── banco.sql                         # Banco de treino em SQLite, com erros plantados
│   └── consultas.sql                     # Consultas de conferência de dados
├── tests/
│   ├── produtos.test.js                  # Cadastro de produtos e suas recusas
│   ├── smoke.test.js                     # Verificação rápida de produtos e login
│   └── usuarios.test.js                  # Cadastro e exclusão de usuários
├── CLAUDE.md                             # Instruções do projeto para o Claude Code
├── package-lock.json                     # Versões exatas das dependências
├── package.json                          # Scripts e dependências
├── playwright.config.ts                  # Configuração do Playwright
└── tsconfig.json                         # Configuração do TypeScript para os testes com Playwright
```

## Integração contínua

O GitHub Actions roda dois jobs a cada push na `main` e em cada pull request, cada um com a própria ServeRest:

- `testes`: testes em JavaScript e coleção do Postman.
- `playwright`: testes de tela e de API com Playwright. O relatório HTML fica disponível por 7 dias em **Artifacts**, na página da execução.

Os dois jobs são obrigatórios: se um falhar, o merge na `main` fica bloqueado.

O [workflow](.github/workflows/testes.yml) usa versões fixas da ServeRest e do Newman, para que uma atualização delas não quebre os testes sem aviso.

## Como contribuir

A `main` só recebe mudanças por pull request.

1. Atualize a `main` e crie uma branch curta, com um único objetivo: `git switch -c test/excluir-usuario`.
2. Rode os testes antes do commit: `npm test`.
3. Escreva o commit no formato `tipo: o que muda`. Tipos usados aqui: `test`, `docs`, `ci`, `chore` e `style`.
4. Abra o pull request dizendo o que mudou, por que mudou e como você testou.
5. Faça o merge com **Squash and merge**, somente com os testes aprovados no GitHub Actions.