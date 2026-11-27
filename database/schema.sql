CREATE DATABASE IF NOT EXISTS livraria_acervo
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE livraria_acervo;

CREATE TABLE IF NOT EXISTS livros (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(180) NOT NULL,
    autor VARCHAR(140) NOT NULL,
    isbn VARCHAR(20) NOT NULL UNIQUE,
    categoria VARCHAR(80) NOT NULL,
    preco DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    quantidade INT NOT NULL DEFAULT 0,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO livros (titulo, autor, isbn, categoria, preco, quantidade) VALUES
('Dom Casmurro', 'Machado de Assis', '9788525406958', 'Literatura Brasileira', 44.90, 12),
('Clean Code', 'Robert C. Martin', '9780132350884', 'Tecnologia', 119.00, 7),
('O Hobbit', 'J.R.R. Tolkien', '9788595084742', 'Fantasia', 59.90, 15);