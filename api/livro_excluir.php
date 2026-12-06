<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/database.php';

if (!in_array($_SERVER['REQUEST_METHOD'], ['POST', 'DELETE'], true)) {
    http_response_code(405);
    echo json_encode(['erro' => 'Método não permitido.']);
    exit;
}

$dados = json_decode(file_get_contents('php://input'), true) ?? $_POST;
$id = (int) ($dados['id'] ?? 0);

if ($id <= 0) {
    http_response_code(400);
    echo json_encode(['erro' => 'ID inválido para exclusão.']);
    exit;
}

try {
    $stmt = $pdo->prepare('DELETE FROM livros WHERE id = :id');
    $stmt->execute([':id' => $id]);

    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(['erro' => 'Livro não encontrado.']);
        exit;
    }

    echo json_encode(['mensagem' => 'Livro excluído com sucesso!']);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['erro' => 'Não foi possível excluir o livro.']);
}
