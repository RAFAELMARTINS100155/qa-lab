import { test as base, expect } from '@playwright/test';
import type { APIRequestContext, Page } from '@playwright/test';
import { CadastroPage } from '../pages/CadastroPage';
import { LoginPage } from '../pages/LoginPage';
import { API_DA_TELA, API_URL } from './ambiente';
import { buscarUsuariosPorEmail, cadastrarUsuario, excluirUsuario, novoUsuario } from './usuarios';
import type { Usuario, UsuarioCadastrado } from './usuarios';

type Fixtures = {
    criarUsuario: (dados?: Partial<Usuario>) => Promise<UsuarioCadastrado>;
    usuarioParaCadastrar: Usuario;
    paginaLocal: Page;
    loginPage: LoginPage;
    cadastroPage: CadastroPage;
};

// Falha o teste se sobrar massa. Confere a mensagem porque a API também responde 200 quando não apaga nada.
// O expect.soft registra a falha e continua, para apagar os demais usuários
async function apagarUsuarios(request: APIRequestContext, ids: string[]) {
    for (const id of ids) {
        const resposta = await excluirUsuario(request, id);
        expect.soft(await resposta.json(), `a limpeza não apagou o usuário ${id}`).toEqual({
            message: 'Registro excluído com sucesso',
        });
    }
}

export const test = base.extend<Fixtures>({
    // Entrega uma função que cria usuários e apaga todos no final, mesmo se o teste falhar
    criarUsuario: async ({ request }, use) => {
        const ids: string[] = [];

        await use(async (dados) => {
            const usuario = novoUsuario(dados);
            const resposta = await cadastrarUsuario(request, usuario);
            expect(resposta.status(), 'o cadastro da preparação falhou').toBe(201);
            const { _id } = await resposta.json();
            ids.push(_id);
            return { ...usuario, _id };
        });

        await apagarUsuarios(request, ids);
    },

    // Entrega dados para a tela cadastrar. No final, acha o usuário pelo e-mail e apaga, mesmo se o teste falhar
    usuarioParaCadastrar: async ({ request }, use) => {
        const usuario = novoUsuario();

        await use(usuario);

        const busca = await buscarUsuariosPorEmail(request, usuario.email);
        expect(busca.status(), 'a busca da limpeza falhou').toBe(200);
        const { usuarios } = await busca.json();
        await apagarUsuarios(request, usuarios.map(({ _id }: UsuarioCadastrado) => _id));
    },

    // Entrega a página com as chamadas da tela desviadas para a API local
    paginaLocal: async ({ page, request }, use) => {
        await page.route(`${API_DA_TELA}/**`, async (route) => {
            const chamada = route.request();
            const { authorization } = chamada.headers();
            const resposta = await request.fetch(chamada.url().replace(API_DA_TELA, API_URL), {
                method: chamada.method(),
                headers: {
                    'content-type': 'application/json',
                    ...(authorization ? { authorization } : {}),
                },
                data: chamada.postData() ?? undefined,
            });
            await route.fulfill({
                status: resposta.status(),
                contentType: 'application/json',
                headers: { 'access-control-allow-origin': '*' },
                body: await resposta.body(),
            });
        });

        await use(page);

        // Ignora chamadas da tela que ainda estavam em andamento quando o teste acabou
        await page.unrouteAll({ behavior: 'ignoreErrors' });
    },

    // Entrega a tela de login aberta e ligada à API local
    loginPage: async ({ paginaLocal }, use) => {
        const loginPage = new LoginPage(paginaLocal);
        await loginPage.abrir();
        await use(loginPage);
    },

    // Entrega a tela de cadastro aberta e ligada à API local
    cadastroPage: async ({ paginaLocal }, use) => {
        const cadastroPage = new CadastroPage(paginaLocal);
        await cadastroPage.abrir();
        await use(cadastroPage);
    },
});

export { expect };
