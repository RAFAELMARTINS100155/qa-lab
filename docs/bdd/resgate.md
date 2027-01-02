# Example Mapping: resgate parcial

Produto e regras fictícios, criados para estudo.

**História:** como cliente, quero resgatar parte do meu saldo, para usar o dinheiro sem encerrar o plano.

## Regra 1: o resgate só é permitido a partir de 60 dias da contratação

- O cliente com 59 dias pede R$ 200,00: recusado, o saldo continua em R$ 1.000,00.
- O cliente com 60 dias pede R$ 200,00: aceito, o saldo passa a R$ 800,00.

## Regra 2: depois do resgate, o saldo não pode ficar abaixo de R$ 100,00

- O cliente com 365 dias e saldo de R$ 1.000,00 pede R$ 900,00: aceito, o saldo passa a R$ 100,00.
- O cliente com 365 dias e saldo de R$ 1.000,00 pede R$ 900,01: recusado, o saldo continua em R$ 1.000,00.

## Perguntas em aberto

- Os 60 dias são corridos ou úteis? Quem responde: negócio.
- Se o cliente pedir o saldo inteiro, o pedido é recusado pela Regra 2 ou ele é levado a encerrar o plano? Quem responde: produto.
