import { createBdd } from 'playwright-bdd';
import { expect, test } from './fixtures';

const { Given, When, Then } = createBdd(test);

Given('que a loja tem {int} unidades de um produto', async ({ loja }, quantidade: number) => {
    await loja.abastecer(quantidade);
});

Given('que o cliente colocou {int} unidades no carrinho', async ({ loja }, quantidade: number) => {
    const resposta = await loja.colocarNoCarrinho(quantidade);
    expect(resposta.status(), 'o carrinho da preparação falhou').toBe(201);
});

When('o cliente coloca {int} unidades no carrinho', async ({ loja }, quantidade: number) => {
    loja.ultimaResposta = await loja.colocarNoCarrinho(quantidade);
});

When('ele cancela a compra', async ({ loja }) => {
    const resposta = await loja.cancelarCompra();
    expect(resposta.status()).toBe(200);
    // Sem carrinho a API também responde 200: só a mensagem prova que algo foi cancelado
    expect(await resposta.json()).toEqual({
        message: 'Registro excluído com sucesso. Estoque dos produtos reabastecido',
    });
});

When('ele conclui a compra', async ({ loja }) => {
    const resposta = await loja.concluirCompra();
    expect(resposta.status()).toBe(200);
    // Sem carrinho a API também responde 200: só a mensagem prova que havia uma compra a concluir
    expect(await resposta.json()).toEqual({ message: 'Registro excluído com sucesso' });
});

Then('o carrinho é aceito', async ({ loja }) => {
    expect(loja.ultimaResposta?.status()).toBe(201);
    expect(await loja.ultimaResposta?.json()).toMatchObject({ message: 'Cadastro realizado com sucesso' });
});

Then('o carrinho é recusado por falta de estoque', async ({ loja }) => {
    expect(loja.ultimaResposta?.status()).toBe(400);
    expect(await loja.ultimaResposta?.json()).toMatchObject({ message: 'Produto não possui quantidade suficiente' });
});

Then('restam {int} unidades no estoque', async ({ loja }, quantidade: number) => {
    expect(await loja.estoque()).toBe(quantidade);
});
