import type { Locator, Page } from '@playwright/test';
import type { Usuario } from '../support/usuarios';

export class CadastroPage {
    readonly mensagemDeSucesso: Locator;
    private readonly campoNome: Locator;
    private readonly campoEmail: Locator;
    private readonly campoSenha: Locator;
    private readonly botaoCadastrar: Locator;

    constructor(private readonly page: Page) {
        this.mensagemDeSucesso = page.getByText('Cadastro realizado com sucesso');
        this.campoNome = page.getByTestId('nome');
        this.campoEmail = page.getByTestId('email');
        this.campoSenha = page.getByTestId('password');
        this.botaoCadastrar = page.getByTestId('cadastrar');
    }

    async abrir() {
        await this.page.goto('/cadastrarusuarios');
    }

    // Não marca "Cadastrar como administrador?": o usuário criado é comum
    async cadastrar({ nome, email, password }: Pick<Usuario, 'nome' | 'email' | 'password'>) {
        await this.campoNome.fill(nome);
        await this.campoEmail.fill(email);
        await this.campoSenha.fill(password);
        await this.botaoCadastrar.click();
    }
}
