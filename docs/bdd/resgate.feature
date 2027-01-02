# language: pt
Funcionalidade: Resgate parcial
  Para usar parte do dinheiro sem encerrar o plano
  Como cliente
  Quero resgatar um valor do meu saldo

  Regra: O resgate só é permitido a partir de 60 dias da contratação

    Esquema do Cenário: Resgate perto do fim da carência
      Dado que o cliente contratou o plano há <dias> dias
      E tem saldo de R$ 1.000,00
      Quando ele pede o resgate de R$ 200,00
      Então o pedido é <resultado>
      E o saldo fica em <saldo>

      Exemplos:
        | dias | resultado | saldo       |
        |   59 | recusado  | R$ 1.000,00 |
        |   60 | aceito    | R$ 800,00   |

  Regra: Depois do resgate, o saldo não pode ficar abaixo de R$ 100,00

    Esquema do Cenário: Resgate perto do saldo mínimo
      Dado que o cliente contratou o plano há 365 dias
      E tem saldo de R$ 1.000,00
      Quando ele pede o resgate de <valor>
      Então o pedido é <resultado>
      E o saldo fica em <saldo>

      Exemplos:
        | valor     | resultado | saldo       |
        | R$ 900,00 | aceito    | R$ 100,00   |
        | R$ 900,01 | recusado  | R$ 1.000,00 |
