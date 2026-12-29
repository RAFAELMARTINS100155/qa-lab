import { test, expect } from './support/fixtures';

test('Login de usuário comum abre a loja', async ({ page, loginPage, criarUsuario }) => {
    // Preparação
    const usuario = await criarUsuario();

    // Ação
    await loginPage.entrar(usuario.email, usuario.password);

    // Verificação
    await expect(page).toHaveURL('/home');
    await expect(page.getByRole('heading', { name: 'Serverest Store' })).toBeVisible();
});

test('Login de administrador abre a área administrativa com o nome dele', async ({ page, loginPage, criarUsuario }) => {
    // Preparação
    const administrador = await criarUsuario({ administrador: 'true' });

    // Ação
    await loginPage.entrar(administrador.email, administrador.password);

    // Verificação
    await expect(page).toHaveURL('/admin/home');
    await expect(page.getByRole('heading', { name: `Bem Vindo ${administrador.nome}` })).toBeVisible();
});

test('Login com senha errada mostra a mensagem e continua na tela de login', async ({ page, loginPage, criarUsuario }) => {
    // Preparação
    const usuario = await criarUsuario();

    // Ação: só a senha está errada
    await loginPage.entrar(usuario.email, 'senha-errada');

    // Verificação
    await expect(loginPage.alerta).toContainText('Email e/ou senha inválidos');
    await expect(page).toHaveURL('/login');

    // Verificação: nenhum token foi guardado no navegador
    const token = await page.evaluate(() => localStorage.getItem('serverest/userToken'));
    expect(token).toBeNull();
});
