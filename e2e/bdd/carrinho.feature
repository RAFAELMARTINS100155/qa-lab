# language: pt
Funcionalidade: Reserva de estoque pelo carrinho
  Para não vender o que não existe
  Como dono da loja
  Quero que o carrinho reserve e devolva o estoque

  Contexto:
    Dado que a loja tem 10 unidades de um produto

  Cenário: Colocar no carrinho reserva o estoque
    Quando o cliente coloca 3 unidades no carrinho
    Então o carrinho é aceito
    E restam 7 unidades no estoque

  Cenário: Pedir mais do que existe é recusado
    Quando o cliente coloca 11 unidades no carrinho
    Então o carrinho é recusado por falta de estoque
    E restam 10 unidades no estoque

  Cenário: Cancelar a compra devolve o estoque
    Dado que o cliente colocou 3 unidades no carrinho
    Quando ele cancela a compra
    Então restam 10 unidades no estoque

  Cenário: Concluir a compra libera o carrinho e não devolve o estoque
    Dado que o cliente colocou 3 unidades no carrinho
    Quando ele conclui a compra
    E o cliente coloca 2 unidades no carrinho
    Então o carrinho é aceito
    E restam 5 unidades no estoque
