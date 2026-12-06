<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/database.php';

$dados = json_decode(file_get_contents('php://input'), true) ?? $_POST;

$titulo     = trim($dados['titulo'] ?? '');
$autor      = trim($dados['autor'] ?? '');
$isbn       = trim($dados['isbn'] ?? '');
$categoria  = trim($dados['categoria'] ?? '');
$preco      = (float) ($dados['preco'] ?? 0);
$quantidade = (int) ($dados['quantidade'] ?? 0);

if ($titulo === '' || $autor === '' || $isbn === '' || $categoria === '' || $preco < 0 || $quantidade < 0) {
    http_response_code(400);
    echo json_encode(['erro' => 'Preencha todos os campos obrigatórios com valores válidos.']);
    exit;
}

$isbnDigitos = strlen(preg_replace('/\D/', '', $isbn));
if ($isbnDigitos < 10 || $isbnDigitos > 13) {
    http_response_code(400);
    echo json_encode(['erro' => 'Informe um ISBN válido (10 a 13 dígitos).']);
    exit;
}

try {
    $sql = 'INSERT INTO livros (titulo, autor, isbn, categoria, preco, quantidade)
            VALUES (:titulo, :autor, :isbn, :categoria, :preco, :quantidade)';
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':titulo'     => $titulo,
        ':autor'      => $autor,
        ':isbn'       => $isbn,
        ':categoria'  => $categoria,
        ':preco'      => $preco,
        ':quantidade' => $quantidade,
    ]);

    echo json_encode(['mensagem' => 'Livro cadastrado com sucesso!', 'id' => $pdo->lastInsertId()]);
} catch (PDOException $e) {
    http_response_code(409);
    echo json_encode(['erro' => 'Não foi possível salvar. Verifique se o ISBN já está cadastrado.']);
}