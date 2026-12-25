import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';

function novoUsuario() {
    return {
        nome: 'Usuário de Teste',
        email: `teste-${randomUUID()}@qa.com`,
        password: 'teste',
        administrador: 'false',
    };
}

function cadastrarUsuario(usuario) {
    return fetch(`${BASE_URL}/usuarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(usuario),
    });
}

test('POST /usuarios com dados válidos retorna 201 e o id do usuário', async (t) => {
    // Preparação
    const usuario = novoUsuario();
    // Ação
    const resposta = await cadastrarUsuario(usuario);
    const corpo = await resposta.json();
    // Limpeza: roda no final, mesmo se o teste falhar
    t.after(async () => {
        if (corpo._id) {
            await fetch(`${BASE_URL}/usuarios/${corpo._id}`, { method: 'DELETE' });
        }
    });

    // Verificação
    assert.equal(resposta.status, 201);
    assert.equal(corpo.message, 'Cadastro realizado com sucesso');
    assert.ok(corpo._id, 'a resposta não trouxe o _id do usuário');
});

test('POST /usuarios com e-mail já cadastrado retorna 400', async (t) => {
    // Preparação: cadastra o usuário pela primeira vez
    const usuario = novoUsuario();
    const primeiraResposta = await cadastrarUsuario(usuario);
    const primeiroCorpo = await primeiraResposta.json();

    // Limpeza: apaga o usuário criado na preparação
    t.after(async () => {
        if (primeiroCorpo._id) {
            await fetch(`${BASE_URL}/usuarios/${primeiroCorpo._id}`, { method: 'DELETE' });
        }
    });
    assert.equal(primeiraResposta.status, 201);

    // Ação: tenta cadastrar o mesmo e-mail de novo
    const resposta = await cadastrarUsuario(usuario);
    const corpo = await resposta.json();

    // Verificação
    assert.equal(resposta.status, 400);
    assert.equal(corpo.message, 'Este email já está sendo usado');
    assert.equal(corpo._id, undefined);
});

test('DELETE /usuarios/{id} exclui o usuário, que deixa de ser encontrado', async (t) => {
    // Preparação: cadastra o usuário que será excluído
    const respostaCadastro = await cadastrarUsuario(novoUsuario());
    const { _id } = await respostaCadastro.json();

    // Limpeza: só tem efeito se a exclusão testada falhar
    t.after(async () => {
        if (_id) {
            await fetch(`${BASE_URL}/usuarios/${_id}`, { method: 'DELETE' });
        }
    });
    assert.equal(respostaCadastro.status, 201);

    // Garante que o usuário existe antes da exclusão
    const buscaAntes = await fetch(`${BASE_URL}/usuarios/${_id}`);
    assert.equal(buscaAntes.status, 200);

    // Ação
    const resposta = await fetch(`${BASE_URL}/usuarios/${_id}`, { method: 'DELETE' });
    const corpo = await resposta.json();

    // Verificação: a mensagem diferencia "excluiu" de "não havia o que excluir"
    assert.equal(resposta.status, 200);
    assert.equal(corpo.message, 'Registro excluído com sucesso');

    // Verificação: o usuário não existe mais
    const buscaDepois = await fetch(`${BASE_URL}/usuarios/${_id}`);
    const corpoDepois = await buscaDepois.json();
    assert.equal(buscaDepois.status, 400);
    assert.equal(corpoDepois.message, 'Usuário não encontrado');
});