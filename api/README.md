# Testes de API com Postman e Newman

Coleção de testes da [ServeRest](https://github.com/ServeRest/ServeRest), uma API de estudo que roda no próprio computador.

## Como rodar

Pré-requisito: Node.js instalado.

1. Suba a API e deixe o terminal aberto:

   ```bash
   npx serverest@latest
   ```

2. Em outro terminal (cmd do Windows), entre na raiz do repositório:

   ```bat
   cd /d "%USERPROFILE%\qa-lab"
   ```

   Se você clonou o projeto em outro lugar, ajuste o caminho.

3. Rode os testes:

   ```bash
   npx newman run api/qa-lab.postman_collection.json
   ```

O resultado esperado é `failed 0`. Se um teste falhar, o Newman termina com erro, o que permite bloquear um pipeline.

## O que é testado

| Requisição | O que valida |
|---|---|
| Cadastrar usuário com sucesso | Status 201, mensagem e ID retornado |
| Cadastrar usuário com e-mail duplicado | Status 400 para e-mail duplicado |
| Lista usuários cadastrado | Quantidade correta e usuário criado na lista |
| Excluir usuário | Status 200 e mensagem de exclusão |
| Realizar login | Status 200, mensagem e token Bearer |
| Login com senha inválida | Status 401, mensagem e nenhum token devolvido |
| Listar produtos cadastrados | Quantidade correta e campos obrigatórios |

As requisições dependem da ordem: a primeira cria o usuário que as seguintes usam. O e-mail é único a cada execução.

## Como atualizar a coleção

1. Altere e salve a coleção no Postman.
2. Vá em **More > Export collection > Store in a Git repo**.
3. Salve por cima de `api/qa-lab.postman_collection.json`.
4. Rode o Newman antes do commit.

Não exporte senhas nem tokens reais. As credenciais daqui são fictícias.

## Por que a coleção fica em `api/`

O aplicativo do Postman cria e usa a pasta `postman/` quando está conectado ao repositório. O arquivo exportado sumiu dessa pasta durante o uso, por causa ainda não confirmada. Por isso, ele fica separado em `api/`.

## Problemas comuns

- **`ENOENT: no such file or directory`**: o terminal está fora da raiz do repositório ou o arquivo foi removido. Para recuperar a última versão do commit:

  ```bash
  git restore api/qa-lab.postman_collection.json
  ```

- **`ECONNREFUSED`**: a ServeRest não está rodando.