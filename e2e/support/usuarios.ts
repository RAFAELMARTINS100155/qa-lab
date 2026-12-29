import { randomUUID } from 'node:crypto';
import type { APIRequestContext } from '@playwright/test';
import { API_URL } from './ambiente';

export type Usuario = {
    nome: string;
    email: string;
    password: string;
    administrador: 'true' | 'false';
};

export type UsuarioCadastrado = Usuario & { _id: string };

// Dado único por teste: nenhum teste depende da massa de outro
export function novoUsuario(dados: Partial<Usuario> = {}): Usuario {
    const id = randomUUID();
    return {
        nome: `Usuário ${id}`,
        email: `teste-${id}@qa.com`,
        password: 'teste',
        administrador: 'false',
        ...dados,
    };
}

export function cadastrarUsuario(request: APIRequestContext, usuario: Usuario) {
    return request.post(`${API_URL}/usuarios`, { data: usuario });
}

export function alterarUsuario(request: APIRequestContext, id: string, usuario: Usuario) {
    return request.put(`${API_URL}/usuarios/${id}`, { data: usuario });
}

export function buscarUsuario(request: APIRequestContext, id: string) {
    return request.get(`${API_URL}/usuarios/${id}`);
}

export function buscarUsuariosPorEmail(request: APIRequestContext, email: string) {
    return request.get(`${API_URL}/usuarios`, { params: { email } });
}

export function excluirUsuario(request: APIRequestContext, id: string) {
    return request.delete(`${API_URL}/usuarios/${id}`);
}
