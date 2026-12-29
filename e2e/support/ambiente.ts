// API local: onde a massa é criada e conferida
export const API_URL = process.env.BASE_URL ?? 'http://localhost:3000';

// Tela de estudo da ServeRest, publicada pelo próprio projeto
export const WEB_URL = process.env.WEB_URL ?? 'https://front.serverest.dev';

// Endereço que a tela chama por padrão. A fixture desvia essas chamadas para a API_URL
export const API_DA_TELA = 'https://serverest.dev';
