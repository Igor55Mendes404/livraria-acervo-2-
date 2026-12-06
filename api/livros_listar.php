<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/database.php';

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
$busca = trim($_GET['busca'] ?? '');

try {
    if ($id) {
        $stmt = $pdo->prepare('SELECT * FROM livros WHERE id = :id');
        $stmt->execute([':id' => $id]);
        $livro = $stmt->fetch();
        echo json_encode(['livro' => $livro ?: null]);
        exit;
    }

    if ($busca !== '') {
        $stmt = $pdo->prepare('SELECT * FROM livros WHERE titulo LIKE :busca ORDER BY id DESC');
        $stmt->execute([':busca' => '%' . $busca . '%']);
    } else {
        $stmt = $pdo->query('SELECT * FROM livros ORDER BY id DESC');
    }
    $livros = $stmt->fetchAll();

    $kpiStmt = $pdo->query('
        SELECT
            COUNT(*) AS total_titulos,
            COALESCE(SUM(quantidade), 0) AS total_exemplares,
            COALESCE(SUM(preco * quantidade), 0) AS valor_total
        FROM livros
    ');
    $kpis = $kpiStmt->fetch();

    echo json_encode(['livros' => $livros, 'kpis' => $kpis]);
} catch (PDOException $e) {
    error_log('livros_listar: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['erro' => 'Erro ao consultar o acervo.']);
}
