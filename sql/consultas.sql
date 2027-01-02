-- Consulta 1: o que cada usuário comprou e quanto pagou
SELECT c.id AS compra, u.nome AS usuario, p.nome AS produto,
       c.quantidade, c.quantidade * p.preco AS total
FROM compras c
JOIN usuarios u ON u.id = c.usuario_id
JOIN produtos p ON p.id = c.produto_id
ORDER BY c.id;

-- Consulta 2: quantidade de compras por usuário, inclusive quem não comprou
SELECT u.id, u.nome, COUNT(c.id) AS compras
FROM usuarios u
LEFT JOIN compras c ON c.usuario_id = u.id
GROUP BY u.id, u.nome
ORDER BY compras DESC, u.id;

-- Consulta 3: e-mails duplicados, sem diferenciar maiúsculas nem espaços nas pontas
SELECT LOWER(TRIM(email)) AS email_normalizado,
       COUNT(*) AS cadastros,
       GROUP_CONCAT(id) AS ids
FROM usuarios
GROUP BY LOWER(TRIM(email))
HAVING COUNT(*) > 1;

-- Consulta 4: compras que não aparecem na consulta 1 e o problema de cada uma
SELECT c.id AS compra, c.usuario_id, c.produto_id,
       CASE
         WHEN u.id IS NULL AND p.id IS NULL THEN 'usuário e produto não existem'
         WHEN u.id IS NULL THEN 'usuário não existe'
         ELSE 'produto não existe'
       END AS problema
FROM compras c
LEFT JOIN usuarios u ON u.id = c.usuario_id
LEFT JOIN produtos p ON p.id = c.produto_id
WHERE u.id IS NULL OR p.id IS NULL
ORDER BY c.id;
