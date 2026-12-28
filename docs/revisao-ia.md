# Revisão do trabalho com IA

Os testes de `POST /produtos` foram escritos com o Claude Code, sob a minha direção e revisão.

- **O que pedi:** três testes (201, 403 e 401) no padrão do `CLAUDE.md`, com um plano para eu aprovar antes de qualquer código.
- **O que corrigi:** um teste enviava preço e quantidade negativos juntos, ou seja, dois motivos de recusa. Também faltava o valor-limite: com -1, ele não perceberia se a API passasse a aceitar preço 0. O teste virou três: preço 0, quantidade -1 e quantidade 0.
- **O que acrescentei:** os cenários de 413 (corpo grande demais) e de 400 (dados inválidos ou nome repetido), que não estavam no pedido inicial.
- **O que virou regra no `CLAUDE.md`:** sondar a API antes de escrever, testar um só motivo por recusa e apagar o produto antes do usuário dono do token. A IA sugeriu essas regras, e eu aprovei.
