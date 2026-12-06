<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/database.php';

$dados = json_decode(file_get_contents('php://input'), true) ?? $_POST;

$id         = (int) ($dados['id'] ?? 0);
$titulo     = trim($dados['titulo'] ?? '');
$autor      = trim($dados['autor'] ?? '');
$isbn       = trim($dados['isbn'] ?? '');
$categoria  = trim($dados['categoria'] ?? '');
$preco      = (float) ($dados['preco'] ?? 0);
$quantidade = (int) ($dados['quantidade'] ?? 0);

if ($id <= 0 || $titulo === '' || $autor === '' || $isbn === '' || $categoria === '' || $preco < 0 || $quantidade < 0) {
    http_response_code(400);
    echo json_encode(['erro' => 'Dados inválidos para atualização.']);
    exit;
}

$isbnDigitos = strlen(preg_replace('/\D/', '', $isbn));
if ($isbnDigitos < 10 || $isbnDigitos > 13) {
    http_response_code(400);
    echo json_encode(['erro' => 'Informe um ISBN válido (10 a 13 dígitos).']);
    exit;
}

try {
    $sql = 'UPDATE livros
            SET titulo = :titulo, autor = :autor, isbn = :isbn, categoria = :categoria, preco = :preco, quantidade = :quantidade
            WHERE id = :id';
    $existe = $pdo->prepare('SELECT id FROM livros WHERE id = :id');
    $existe->execute([':id' => $id]);
    if (!$existe->fetch()) {
        http_response_code(404);
        echo json_encode(['erro' => 'Livro não encontrado.']);
        exit;
    }

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':id'         => $id,
        ':titulo'     => $titulo,
        ':autor'      => $autor,
        ':isbn'       => $isbn,
        ':categoria'  => $categoria,
        ':preco'      => $preco,
        ':quantidade' => $quantidade,
    ]);

    echo json_encode(['mensagem' => 'Livro atualizado com sucesso!']);
} catch (PDOException $e) {
    http_response_code(409);
    echo json_encode(['erro' => 'Erro ao atualizar. Verifique se o ISBN pertence a outro livro.']);
}