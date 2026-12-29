import type { Locator, Page } from '@playwright/test';

export class LoginPage {
    readonly alerta: Locator;
    private readonly campoEmail: Locator;
    private readonly campoSenha: Locator;
    private readonly botaoEntrar: Locator;

    constructor(private readonly page: Page) {
        this.alerta = page.getByRole('alert');
        this.campoEmail = page.getByTestId('email');
        this.campoSenha = page.getByTestId('senha');
        this.botaoEntrar = page.getByTestId('entrar');
    }

    async abrir() {
        await this.page.goto('/login');
    }

    async entrar(email: string, senha: string) {
        await this.campoEmail.fill(email);
        await this.campoSenha.fill(senha);
        await this.botaoEntrar.click();
    }
}
