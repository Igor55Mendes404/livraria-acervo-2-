const form = document.getElementById('form-livro');
const feedback = document.getElementById('feedback');
const params = new URLSearchParams(window.location.search);
const editId = params.get('id');

async function carregarParaEdicao() {
  if (!editId) return;
  document.getElementById('titulo-pagina').textContent = 'Editar Livro';
  const resp = await fetch(`../api/livros_listar.php?id=${encodeURIComponent(editId)}`);
  const { livro } = await resp.json();
  if (!livro) return;

  document.getElementById('livro-id').value = livro.id;
  document.getElementById('titulo').value = livro.titulo;
  document.getElementById('autor').value = livro.autor;
  document.getElementById('isbn').value = livro.isbn;
  document.getElementById('categoria').value = livro.categoria;
  document.getElementById('preco').value = livro.preco;
  document.getElementById('quantidade').value = livro.quantidade;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  feedback.className = 'feedback';
  feedback.textContent = '';

  const payload = {
    id: document.getElementById('livro-id').value,
    titulo: document.getElementById('titulo').value.trim(),
    autor: document.getElementById('autor').value.trim(),
    isbn: document.getElementById('isbn').value.trim(),
    categoria: document.getElementById('categoria').value.trim(),
    preco: parseFloat(document.getElementById('preco').value),
    quantidade: parseInt(document.getElementById('quantidade').value, 10)
  };

  if (payload.isbn.replace(/\D/g, '').length < 10) {
    feedback.textContent = 'Informe um ISBN válido (10 ou 13 dígitos).';
    return;
  }

  const endpoint = payload.id ? '../api/livro_atualizar.php' : '../api/livro_criar.php';
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const resultado = await resp.json();

  if (!resp.ok) {
    feedback.textContent = resultado.erro || 'Erro ao salvar.';
    return;
  }

  feedback.classList.add('sucesso');
  feedback.textContent = resultado.mensagem;
  setTimeout(() => { window.location.href = 'index.html'; }, 800);
});

carregarParaEdicao();