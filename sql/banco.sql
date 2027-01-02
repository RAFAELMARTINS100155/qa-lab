-- Banco de treino do qa-lab. Todos os dados são fictícios.
-- Simula uma carga antiga, feita sem as validações da API: há erros plantados de propósito.

DROP TABLE IF EXISTS compras;
DROP TABLE IF EXISTS produtos;
DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
  id    INTEGER PRIMARY KEY,
  nome  TEXT NOT NULL,
  email TEXT NOT NULL
);

CREATE TABLE produtos (
  id    INTEGER PRIMARY KEY,
  nome  TEXT NOT NULL,
  preco INTEGER NOT NULL
);

-- Sem FOREIGN KEY de propósito: o banco aceita compra de usuário ou produto que não existe.
CREATE TABLE compras (
  id         INTEGER PRIMARY KEY,
  usuario_id INTEGER NOT NULL,
  produto_id INTEGER NOT NULL,
  quantidade INTEGER NOT NULL
);

INSERT INTO usuarios (id, nome, email) VALUES
  (1, 'Ana Lima',    'ana@qa.com'),
  (2, 'Bruno Costa', 'bruno@qa.com'),
  (3, 'Carla Dias',  'carla@qa.com'),
  (4, 'Ana L.',      'ANA@qa.com '),
  (5, 'Diego Reis',  'diego@qa.com');

INSERT INTO produtos (id, nome, preco) VALUES
  (1, 'Mouse',   50),
  (2, 'Teclado', 120),
  (3, 'Monitor', 900);

INSERT INTO compras (id, usuario_id, produto_id, quantidade) VALUES
  (1, 1,  1,  2),
  (2, 1,  3,  1),
  (3, 2,  2,  1),
  (4, 3,  1,  1),
  (5, 4,  2,  2),
  (6, 99, 1,  1),
  (7, 2,  50, 1);
