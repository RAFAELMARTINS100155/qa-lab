import { test, expect } from './support/fixtures';
import { alterarUsuario, buscarUsuario, novoUsuario } from './support/usuarios';

test('PUT /usuarios/{id} com dados válidos retorna 200 e altera o usuário', async ({ request, criarUsuario }) => {
    // Preparação
    const { _id } = await criarUsuario();
    const novosDados = novoUsuario();

    // Ação
    const resposta = await alterarUsuario(request, _id, novosDados);

    // Verificação
    expect(resposta.status()).toBe(200);
    expect(await resposta.json()).toEqual({ message: 'Registro alterado com sucesso' });

    // Verificação: a alteração foi gravada
    const busca = await buscarUsuario(request, _id);
    expect(await busca.json()).toEqual({ ...novosDados, _id });
});

test('PUT /usuarios/{id} com e-mail de outro usuário retorna 400', async ({ request, criarUsuario }) => {
    // Preparação
    const outro = await criarUsuario();
    const usuario = await criarUsuario();

    // Ação: só o e-mail é inválido, o resto do corpo é aceito
    const resposta = await alterarUsuario(request, usuario._id, novoUsuario({ email: outro.email }));

    // Verificação
    expect(resposta.status()).toBe(400);
    expect(await resposta.json()).toEqual({ message: 'Este email já está sendo usado' });

    // Verificação: o usuário continua como estava
    const busca = await buscarUsuario(request, usuario._id);
    expect(await busca.json()).toEqual(usuario);
});

test('GET /usuarios/{id} com id inexistente retorna 400', async ({ request }) => {
    // Preparação: formato válido (16 caracteres), mas nenhum usuário tem este id
    const idInexistente = '0000000000000000';

    // Ação
    const resposta = await buscarUsuario(request, idInexistente);

    // Verificação
    expect(resposta.status()).toBe(400);
    expect(await resposta.json()).toEqual({ message: 'Usuário não encontrado' });
});