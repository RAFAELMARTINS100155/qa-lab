# qa-lab

[![Testes de API](https://github.com/RAFAELMARTINS100155/qa-lab/actions/workflows/testes.yml/badge.svg)](https://github.com/RAFAELMARTINS100155/qa-lab/actions/workflows/testes.yml)

Laboratório de testes automatizados de API. O alvo é a [ServeRest](https://github.com/ServeRest/ServeRest), uma API de estudo que simula uma loja virtual e roda no próprio computador.

Os testes cobrem usuários, login e produtos, em duas abordagens independentes:

| Abordagem | Ferramentas | Onde fica |
|---|---|---|
| JavaScript | `node:test` e `fetch`, sem dependências | [`tests/`](tests/) |
| Coleção | Postman e Newman | [`api/`](api/) |

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org/) 22 ou superior.

1. Clone o repositório e entre na pasta:

   ```bash
   git clone https://github.com/RAFAELMARTINS100155/qa-lab.git
   cd qa-lab
   ```

2. Suba a ServeRest e deixe o terminal aberto:

   ```bash
   npx serverest@latest
   ```

3. Em outro terminal, na raiz do repositório, rode os testes:

   ```bash
   # Testes em JavaScript
   npm test

   # Coleção do Postman
   npx newman run api/qa-lab.postman_collection.json
   ```

Não é preciso rodar `npm install`: o projeto não tem dependências, e o `npx` baixa a ServeRest e o Newman.

## O que é testado

| Cenário | JavaScript | Postman |
|---|:---:|:---:|
| Cadastrar usuário com sucesso | ✅ | ✅ |
| Recusar cadastro com e-mail duplicado | ✅ | ✅ |
| Listar usuários | | ✅ |
| Excluir usuário | ✅ | ✅ |
| Fazer login com dados válidos | ✅ | ✅ |
| Recusar login com senha inválida | ✅ | ✅ |
| Listar produtos | ✅ | ✅ |
| Cadastrar produto como administrador | ✅ | |
| Recusar cadastro de produto por usuário comum | ✅ | |
| Recusar cadastro de produto sem token | ✅ | |
| Recusar produto com nome já cadastrado | ✅ | |
| Recusar produto com preço zero | ✅ | |
| Recusar produto com quantidade negativa | ✅ | |
| Cadastrar produto com quantidade zero | ✅ | |
| Recusar produto com JSON malformado | ✅ | |
| Recusar produto com corpo maior que 100 KB | ✅ | |
| Recusar produto com mais de 1000 parâmetros de formulário | ✅ | |

## Estrutura

```text
qa-lab/
├── .github/workflows/testes.yml          # Executa os testes no GitHub Actions
├── api/
│   ├── README.md                         # Detalhes da coleção e problemas comuns
│   └── qa-lab.postman_collection.json    # Coleção do Postman
├── docs/
│   └── revisao-ia.md                     # Como a IA foi usada e revisada
├── tests/
│   ├── produtos.test.js                  # Cadastro de produtos e suas recusas
│   ├── smoke.test.js                     # Verificação rápida de produtos e login
│   └── usuarios.test.js                  # Cadastro e exclusão de usuários
├── CLAUDE.md                             # Instruções do projeto para o Claude Code
└── package.json
```

## Integração contínua

O GitHub Actions sobe a ServeRest e roda as duas suítes a cada push na `main` e em cada pull request. Se um teste falhar, a execução falha.

O [workflow](.github/workflows/testes.yml) usa versões fixas da ServeRest e do Newman, para que uma atualização delas não quebre os testes sem aviso.

## Como contribuir

A `main` só recebe mudanças por pull request.

1. Atualize a `main` e crie uma branch curta, com um único objetivo: `git switch -c test/excluir-usuario`.
2. Rode os testes antes do commit: `npm test`.
3. Escreva o commit no formato `tipo: o que muda`. Tipos usados aqui: `test`, `docs`, `ci`, `chore` e `style`.
4. Abra o pull request dizendo o que mudou, por que mudou e como você testou.
5. Faça o merge com **Squash and merge**, somente com os testes aprovados no GitHub Actions.