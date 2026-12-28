import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';

function novoUsuario(administrador) {
    return {
        nome: 'Usuário de Teste',
        email: `teste-${randomUUID()}@qa.com`,
        password: 'teste',
        administrador,
    };
}

function novoProduto() {
    return {
        nome: `Produto de Teste ${randomUUID()}`,
        preco: 100,
        descricao: 'Produto criado por teste automatizado',
        quantidade: 10,
    };
}

function cadastrarUsuario(usuario) {
    return fetch(`${BASE_URL}/usuarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(usuario),
    });
}

function excluirUsuario(id) {
    return fetch(`${BASE_URL}/usuarios/${id}`, { method: 'DELETE' });
}

async function fazerLogin({ email, password }) {
    const resposta = await fetch(`${BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });
    const corpo = await resposta.json();
    assert.equal(resposta.status, 200, 'o login da preparação falhou');
    return corpo.authorization;
}

// Sem token, a requisição vai sem o cabeçalho Authorization
function cadastrarProduto(produto, token) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
        headers.Authorization = token;
    }
    return fetch(`${BASE_URL}/produtos`, {
        method: 'POST',
        headers,
        body: JSON.stringify(produto),
    });
}

function excluirProduto(id, token) {
    return fetch(`${BASE_URL}/produtos/${id}`, {
        method: 'DELETE',
        headers: { Authorization: token },
    });
}

// Só administrador exclui produto: cria um temporário para apagar o que não deveria existir
async function excluirProdutoIndevido(id) {
    const administrador = novoUsuario('true');
    const resposta = await cadastrarUsuario(administrador);
    const { _id } = await resposta.json();
    try {
        await excluirProduto(id, await fazerLogin(administrador));
    } finally {
        await excluirUsuario(_id);
    }
}

async function buscarProdutosPorNome(nome) {
    const resposta = await fetch(`${BASE_URL}/produtos?${new URLSearchParams({ nome })}`);
    assert.equal(resposta.status, 200);
    return resposta.json();
}

test('POST /produtos com token de administrador retorna 201 e o id do produto', async (t) => {
    // Preparação
    const administrador = novoUsuario('true');
    const respostaUsuario = await cadastrarUsuario(administrador);
    const { _id: idUsuario } = await respostaUsuario.json();
    let token;
    let idProduto;

    // Limpeza: o produto sai antes, porque a exclusão exige o token de um usuário que ainda existe
    t.after(async () => {
        if (idProduto) {
            await excluirProduto(idProduto, token);
        }
        if (idUsuario) {
            await excluirUsuario(idUsuario);
        }
    });
    assert.equal(respostaUsuario.status, 201);
    token = await fazerLogin(administrador);
    const produto = novoProduto();

    // Ação
    const resposta = await cadastrarProduto(produto, token);
    const corpo = await resposta.json();
    idProduto = corpo._id;

    // Verificação
    assert.equal(resposta.status, 201);
    assert.equal(corpo.message, 'Cadastro realizado com sucesso');
    assert.ok(corpo._id, 'a resposta não trouxe o _id do produto');

    // Verificação: o produto foi gravado com os dados enviados
    const busca = await fetch(`${BASE_URL}/produtos/${corpo._id}`);
    assert.equal(busca.status, 200);
    assert.deepEqual(await busca.json(), { ...produto, _id: corpo._id });
});

test('POST /produtos com token de usuário comum retorna 403', async (t) => {
    // Preparação
    const usuario = novoUsuario('false');
    const respostaUsuario = await cadastrarUsuario(usuario);
    const { _id: idUsuario } = await respostaUsuario.json();

    // Limpeza: apaga o usuário criado na preparação
    t.after(async () => {
        if (idUsuario) {
            await excluirUsuario(idUsuario);
        }
    });
    assert.equal(respostaUsuario.status, 201);
    const token = await fazerLogin(usuario);
    const produto = novoProduto();

    // Ação
    const resposta = await cadastrarProduto(produto, token);
    const corpo = await resposta.json();

    // Limpeza: só tem efeito se a API criar o produto indevidamente
    t.after(async () => {
        if (corpo._id) {
            await excluirProdutoIndevido(corpo._id);
        }
    });

    // Verificação
    assert.equal(resposta.status, 403);
    assert.equal(corpo.message, 'Rota exclusiva para administradores');
    assert.equal(corpo._id, undefined);

    // Verificação: nenhum produto foi criado
    const busca = await buscarProdutosPorNome(produto.nome);
    assert.equal(busca.quantidade, 0);
});

test('POST /produtos sem token retorna 401', async (t) => {
    // Preparação
    const produto = novoProduto();

    // Ação
    const resposta = await cadastrarProduto(produto);
    const corpo = await resposta.json();

    // Limpeza: só tem efeito se a API criar o produto indevidamente
    t.after(async () => {
        if (corpo._id) {
            await excluirProdutoIndevido(corpo._id);
        }
    });

    // Verificação
    assert.equal(resposta.status, 401);
    assert.equal(
        corpo.message,
        'Token de acesso ausente, inválido, expirado ou usuário do token não existe mais',
    );
    assert.equal(corpo._id, undefined);

    // Verificação: nenhum produto foi criado
    const busca = await buscarProdutosPorNome(produto.nome);
    assert.equal(busca.quantidade, 0);
});

test('POST /produtos com corpo maior que 100 KB retorna 413', async (t) => {
    // Preparação: o token de administrador garante que só o tamanho cause a recusa
    const administrador = novoUsuario('true');
    const respostaUsuario = await cadastrarUsuario(administrador);
    const { _id: idUsuario } = await respostaUsuario.json();
    let token;
    let idProduto;

    // Limpeza: o produto só existe se a API aceitar o corpo indevidamente
    t.after(async () => {
        if (idProduto) {
            await excluirProduto(idProduto, token);
        }
        if (idUsuario) {
            await excluirUsuario(idUsuario);
        }
    });
    assert.equal(respostaUsuario.status, 201);
    token = await fazerLogin(administrador);

    // Completa a descrição até o corpo passar do limite por 1 byte
    const limiteEmBytes = 100 * 1024;
    const produto = novoProduto();
    const tamanhoInicial = Buffer.byteLength(JSON.stringify(produto));
    produto.descricao += 'a'.repeat(limiteEmBytes + 1 - tamanhoInicial);
    assert.equal(Buffer.byteLength(JSON.stringify(produto)), limiteEmBytes + 1);

    // Ação
    const resposta = await cadastrarProduto(produto, token);
    const corpo = await resposta.json();
    idProduto = corpo._id;

    // Verificação
    assert.equal(resposta.status, 413);
    assert.deepEqual(corpo, { message: 'Payload too large' });

    // Verificação: nenhum produto foi criado
    const busca = await buscarProdutosPorNome(produto.nome);
    assert.equal(busca.quantidade, 0);
});

test('POST /produtos com mais de 1000 parâmetros de formulário retorna 413', async (t) => {
    // Preparação: o token de administrador garante que só a quantidade cause a recusa
    const administrador = novoUsuario('true');
    const respostaUsuario = await cadastrarUsuario(administrador);
    const { _id: idUsuario } = await respostaUsuario.json();
    let token;
    let idProduto;

    // Limpeza: o produto só existe se a API aceitar o corpo indevidamente
    t.after(async () => {
        if (idProduto) {
            await excluirProduto(idProduto, token);
        }
        if (idUsuario) {
            await excluirUsuario(idUsuario);
        }
    });
    assert.equal(respostaUsuario.status, 201);
    token = await fazerLogin(administrador);

    // Completa o formulário até 1001 parâmetros; o corpo fica bem abaixo de 100 KB
    const produto = novoProduto();
    const formulario = new URLSearchParams(produto);
    for (let i = formulario.size; i < 1001; i++) {
        formulario.append(`extra${i}`, '1');
    }
    assert.equal(formulario.size, 1001);

    // Ação: o fetch envia URLSearchParams como application/x-www-form-urlencoded
    const resposta = await fetch(`${BASE_URL}/produtos`, {
        method: 'POST',
        headers: { Authorization: token },
        body: formulario,
    });
    const corpo = await resposta.json();
    idProduto = corpo._id;

    // Verificação
    assert.equal(resposta.status, 413);
    assert.deepEqual(corpo, { message: 'Payload too large' });

    // Verificação: nenhum produto foi criado
    const busca = await buscarProdutosPorNome(produto.nome);
    assert.equal(busca.quantidade, 0);
});

test('POST /produtos com nome já cadastrado retorna 400', async (t) => {
    // Preparação
    const administrador = novoUsuario('true');
    const respostaUsuario = await cadastrarUsuario(administrador);
    const { _id: idUsuario } = await respostaUsuario.json();
    let token;
    const idsProdutos = [];

    // Limpeza: o segundo produto só existe se a API aceitar o nome repetido
    t.after(async () => {
        for (const id of idsProdutos) {
            await excluirProduto(id, token);
        }
        if (idUsuario) {
            await excluirUsuario(idUsuario);
        }
    });
    assert.equal(respostaUsuario.status, 201);
    token = await fazerLogin(administrador);

    // Cadastra o produto pela primeira vez
    const produto = novoProduto();
    const primeiraResposta = await cadastrarProduto(produto, token);
    const primeiroCorpo = await primeiraResposta.json();
    if (primeiroCorpo._id) {
        idsProdutos.push(primeiroCorpo._id);
    }
    assert.equal(primeiraResposta.status, 201);

    // Ação: repete só o nome; os outros dados mudam para revelar uma alteração indevida
    const repetido = { ...produto, preco: 200, descricao: 'Outra descrição', quantidade: 5 };
    const resposta = await cadastrarProduto(repetido, token);
    const corpo = await resposta.json();
    if (corpo._id) {
        idsProdutos.push(corpo._id);
    }

    // Verificação
    assert.equal(resposta.status, 400);
    assert.deepEqual(corpo, { message: 'Já existe produto com esse nome' });

    // Verificação: só existe o primeiro produto, sem alteração
    const busca = await buscarProdutosPorNome(produto.nome);
    assert.equal(busca.quantidade, 1);
    assert.deepEqual(busca.produtos, [{ ...produto, _id: primeiroCorpo._id }]);
});

test('POST /produtos com preço zero retorna 400', async (t) => {
    // Preparação
    const administrador = novoUsuario('true');
    const respostaUsuario = await cadastrarUsuario(administrador);
    const { _id: idUsuario } = await respostaUsuario.json();
    let token;
    let idProduto;

    // Limpeza: o produto só existe se a API aceitar os dados indevidamente
    t.after(async () => {
        if (idProduto) {
            await excluirProduto(idProduto, token);
        }
        if (idUsuario) {
            await excluirUsuario(idUsuario);
        }
    });
    assert.equal(respostaUsuario.status, 201);
    token = await fazerLogin(administrador);

    // Valor-limite: zero é o maior preço recusado
    const produto = { ...novoProduto(), preco: 0 };

    // Ação
    const resposta = await cadastrarProduto(produto, token);
    const corpo = await resposta.json();
    idProduto = corpo._id;

    // Verificação
    assert.equal(resposta.status, 400);
    assert.deepEqual(corpo, { preco: 'preco deve ser um número positivo' });

    // Verificação: nenhum produto foi criado
    const busca = await buscarProdutosPorNome(produto.nome);
    assert.equal(busca.quantidade, 0);
});

test('POST /produtos com quantidade negativa retorna 400', async (t) => {
    // Preparação
    const administrador = novoUsuario('true');
    const respostaUsuario = await cadastrarUsuario(administrador);
    const { _id: idUsuario } = await respostaUsuario.json();
    let token;
    let idProduto;

    // Limpeza: o produto só existe se a API aceitar os dados indevidamente
    t.after(async () => {
        if (idProduto) {
            await excluirProduto(idProduto, token);
        }
        if (idUsuario) {
            await excluirUsuario(idUsuario);
        }
    });
    assert.equal(respostaUsuario.status, 201);
    token = await fazerLogin(administrador);

    // Valor-limite: -1 é a maior quantidade recusada
    const produto = { ...novoProduto(), quantidade: -1 };

    // Ação
    const resposta = await cadastrarProduto(produto, token);
    const corpo = await resposta.json();
    idProduto = corpo._id;

    // Verificação
    assert.equal(resposta.status, 400);
    assert.deepEqual(corpo, { quantidade: 'quantidade deve ser maior ou igual a 0' });

    // Verificação: nenhum produto foi criado
    const busca = await buscarProdutosPorNome(produto.nome);
    assert.equal(busca.quantidade, 0);
});

test('POST /produtos com quantidade zero retorna 201 e o id do produto', async (t) => {
    // Preparação
    const administrador = novoUsuario('true');
    const respostaUsuario = await cadastrarUsuario(administrador);
    const { _id: idUsuario } = await respostaUsuario.json();
    let token;
    let idProduto;

    // Limpeza: o produto sai antes, porque a exclusão exige o token de um usuário que ainda existe
    t.after(async () => {
        if (idProduto) {
            await excluirProduto(idProduto, token);
        }
        if (idUsuario) {
            await excluirUsuario(idUsuario);
        }
    });
    assert.equal(respostaUsuario.status, 201);
    token = await fazerLogin(administrador);

    // Valor-limite: zero é a menor quantidade aceita
    const produto = { ...novoProduto(), quantidade: 0 };

    // Ação
    const resposta = await cadastrarProduto(produto, token);
    const corpo = await resposta.json();
    idProduto = corpo._id;

    // Verificação
    assert.equal(resposta.status, 201);
    assert.equal(corpo.message, 'Cadastro realizado com sucesso');
    assert.ok(corpo._id, 'a resposta não trouxe o _id do produto');

    // Verificação: o produto foi gravado com quantidade zero
    const busca = await buscarProdutosPorNome(produto.nome);
    assert.deepEqual(busca.produtos, [{ ...produto, _id: corpo._id }]);
});

test('POST /produtos com JSON malformado retorna 400', async (t) => {
    // Preparação
    const administrador = novoUsuario('true');
    const respostaUsuario = await cadastrarUsuario(administrador);
    const { _id: idUsuario } = await respostaUsuario.json();
    let token;
    let idProduto;

    // Limpeza: o produto só existe se a API aceitar o corpo indevidamente
    t.after(async () => {
        if (idProduto) {
            await excluirProduto(idProduto, token);
        }
        if (idUsuario) {
            await excluirUsuario(idUsuario);
        }
    });
    assert.equal(respostaUsuario.status, 201);
    token = await fazerLogin(administrador);

    // Remove a chave final: os dados são válidos, só a sintaxe está errada
    const produto = novoProduto();
    const jsonMalformado = JSON.stringify(produto).slice(0, -1);

    // Ação
    const resposta = await fetch(`${BASE_URL}/produtos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: token },
        body: jsonMalformado,
    });
    const corpo = await resposta.json();
    idProduto = corpo._id;

    // Verificação
    assert.equal(resposta.status, 400);
    assert.deepEqual(corpo, {
        message:
            'Adicione aspas em todos os valores. Para mais informações acesse a issue https://github.com/ServeRest/ServeRest/issues/225',
    });

    // Verificação: nenhum produto foi criado
    const busca = await buscarProdutosPorNome(produto.nome);
    assert.equal(busca.quantidade, 0);
});
