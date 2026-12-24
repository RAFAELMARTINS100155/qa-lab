import { test } from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';

function login(email, password) {
    return fetch(`${BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });
}

test('GET /produtos retorna 200 e uma lista com itens', async () => {
    const resposta = await fetch(`${BASE_URL}/produtos`);
    const corpo = await resposta.json();

    assert.equal(resposta.status, 200);
    assert.ok(corpo.quantidade > 0, 'a lista de produtos veio vazia');
    assert.equal(corpo.produtos.length, corpo.quantidade);
});

test('POST /login com dados válidos retorna 200 e um token', async () => {
    const resposta = await login('fulano@qa.com', 'teste');
    const corpo = await resposta.json();

    assert.equal(resposta.status, 200);
    assert.match(corpo.authorization, /^Bearer /);
});

test('POST /login com senha errada retorna 401 e nenhum token', async () => {
    const resposta = await login('fulano@qa.com', 'senha-errada');
    const corpo = await resposta.json();

    assert.equal(resposta.status, 401);
    assert.equal(corpo.message, 'Email e/ou senha inválidos');
    assert.equal(corpo.authorization, undefined);
});