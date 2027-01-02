import { randomUUID } from 'node:crypto';
import { mergeTests } from '@playwright/test';
import type { APIResponse } from '@playwright/test';
import { test as testBdd } from 'playwright-bdd';
import { API_URL } from '../support/ambiente';
import { test as testLab, expect } from '../support/fixtures';
import type { Usuario } from '../support/usuarios';

type Loja = {
    abastecer: (quantidade: number) => Promise<void>;
    colocarNoCarrinho: (quantidade: number) => Promise<APIResponse>;
    cancelarCompra: () => Promise<APIResponse>;
    concluirCompra: () => Promise<APIResponse>;
    estoque: () => Promise<number>;
    ultimaResposta?: APIResponse;
};

// Junta o test do playwright-bdd com o do qa-lab, para reaproveitar criarUsuario e a limpeza dele
export const test = mergeTests(testBdd, testLab).extend<{ loja: Loja }>({
    // Uma loja nova por cenário: um administrador, um cliente e um produto
    loja: async ({ request, criarUsuario }, use) => {
        const entrar = async ({ email, password }: Usuario) => {
            const resposta = await request.post(`${API_URL}/login`, { data: { email, password } });
            expect(resposta.status(), 'o login da preparação falhou').toBe(200);
            return { authorization: (await resposta.json()).authorization };
        };
        const administrador = await entrar(await criarUsuario({ administrador: 'true' }));
        const cliente = await entrar(await criarUsuario());
        let idProduto = '';

        const cancelarCompra = () =>
            request.delete(`${API_URL}/carrinhos/cancelar-compra`, { headers: cliente });

        await use({
            abastecer: async (quantidade) => {
                const resposta = await request.post(`${API_URL}/produtos`, {
                    headers: administrador,
                    data: { nome: `Produto ${randomUUID()}`, preco: 10, descricao: 'Treino', quantidade },
                });
                expect(resposta.status(), 'o cadastro do produto falhou').toBe(201);
                idProduto = (await resposta.json())._id;
            },
            colocarNoCarrinho: (quantidade) =>
                request.post(`${API_URL}/carrinhos`, {
                    headers: cliente,
                    data: { produtos: [{ idProduto, quantidade }] },
                }),
            cancelarCompra,
            concluirCompra: () =>
                request.delete(`${API_URL}/carrinhos/concluir-compra`, { headers: cliente }),
            estoque: async () => {
                const resposta = await request.get(`${API_URL}/produtos/${idProduto}`);
                expect(resposta.status(), 'a consulta do estoque falhou').toBe(200);
                return (await resposta.json()).quantidade;
            },
        });

        // Limpeza na ordem que a API exige: carrinho, produto e, depois, os usuários (fixture criarUsuario).
        // Sem carrinho, o cancelamento também responde 200, então ele pode rodar sempre
        await cancelarCompra();
        if (idProduto) {
            const resposta = await request.delete(`${API_URL}/produtos/${idProduto}`, { headers: administrador });
            expect.soft(await resposta.json(), 'a limpeza não apagou o produto').toEqual({
                message: 'Registro excluído com sucesso',
            });
        }
    },
});

export { expect };
