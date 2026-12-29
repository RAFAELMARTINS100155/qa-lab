import { test, expect } from './support/fixtures';
import { buscarUsuariosPorEmail } from './support/usuarios';

test('Cadastro pela tela cria um usuário comum', async ({ page, request, cadastroPage, usuarioParaCadastrar }) => {
    // Ação
    await cadastroPage.cadastrar(usuarioParaCadastrar);

    // Verificação: a tela confirma e entra na loja
    await expect(cadastroPage.mensagemDeSucesso).toBeVisible();
    await expect(page).toHaveURL('/home');

    // Verificação: o usuário existe na API local, com os dados enviados
    const busca = await buscarUsuariosPorEmail(request, usuarioParaCadastrar.email);
    expect(busca.status()).toBe(200);
    expect(await busca.json()).toEqual({
        quantidade: 1,
        usuarios: [{ ...usuarioParaCadastrar, _id: expect.any(String) }],
    });
});
