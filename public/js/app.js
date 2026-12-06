const API_LISTAR = '../api/livros_listar.php';
const API_EXCLUIR = '../api/livro_excluir.php';

function formatarMoeda(valor) {
    const numero = Number(valor || 0);
    return numero.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function escaparHtml(texto) {
    return String(texto ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function renderizarKpis(kpis, livros) {
    const totalTitulos = kpis?.total_titulos ?? livros.length;
    const totalExemplares =
        kpis?.total_exemplares ??
        livros.reduce((acc, item) => acc + Number(item.quantidade || 0), 0);
    const valorTotal =
        kpis?.valor_total ??
        livros.reduce(
            (acc, item) => acc + Number(item.preco || 0) * Number(item.quantidade || 0),
            0
        );

    const elTitulos = document.getElementById('kpi-titulos');
    const elEstoque =
        document.getElementById('kpi-exemplares') ||
        document.getElementById('kpi-estoque');
    const elValor = document.getElementById('kpi-valor');

    if (elTitulos) elTitulos.textContent = totalTitulos;
    if (elEstoque) elEstoque.textContent = totalExemplares;
    if (elValor) elValor.textContent = formatarMoeda(valorTotal);
}

function renderizarTabela(livros) {
    const tbody =
        document.querySelector('#tabela-livros tbody') ||
        document.querySelector('table tbody');

    if (!tbody) return;

    if (!livros || livros.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align: center; padding: 16px;">
                    Nenhum livro encontrado no acervo.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = livros
        .map(
            (livro) => `
            <tr>
                <td>${escaparHtml(livro.id)}</td>
                <td>${escaparHtml(livro.titulo)}</td>
                <td>${escaparHtml(livro.autor)}</td>
                <td>${escaparHtml(livro.isbn)}</td>
                <td>${escaparHtml(livro.categoria)}</td>
                <td>${escaparHtml(formatarMoeda(livro.preco))}</td>
                <td>${escaparHtml(livro.quantidade)}</td>
                <td>
                    <a href="cadastro.html?id=${encodeURIComponent(livro.id)}" class="btn btn-editar">Editar</a>
                    <button type="button" class="btn btn-excluir" data-id="${escaparHtml(livro.id)}">Excluir</button>
                </td>
            </tr>
        `
        )
        .join('');
}

async function carregarAcervo(busca = '') {
    try {
        const parametro = busca ? `?busca=${encodeURIComponent(busca)}` : '';
        const resposta = await fetch(`${API_LISTAR}${parametro}`, {
            cache: 'no-store'
        });

        if (!resposta.ok) {
            throw new Error(`HTTP ${resposta.status}`);
        }

        const dados = await resposta.json();
        const livros = Array.isArray(dados) ? dados : dados.livros || [];
        const kpis = dados.kpis || {};

        renderizarKpis(kpis, livros);
        renderizarTabela(livros);
    } catch (erro) {
        console.error('Erro ao carregar o acervo:', erro);
    }
}


async function excluirLivro(id) {
    if (!confirm('Tem certeza que deseja excluir este livro?')) return;

    try {
        const resposta = await fetch(API_EXCLUIR, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: Number(id) })
        });
        const resultado = await resposta.json();

        if (!resposta.ok) {
            alert(resultado.erro || 'Erro ao excluir o livro.');
            return;
        }

        const campo = document.getElementById('campo-busca');
        carregarAcervo(campo ? campo.value.trim() : '');
    } catch (erro) {
        console.error('Erro ao excluir:', erro);
        alert('Falha de comunicação com o servidor.');
    }
}

document.addEventListener('click', (evento) => {
    const botao = evento.target.closest('.btn-excluir');
    if (botao) excluirLivro(botao.dataset.id);
});

document.addEventListener('DOMContentLoaded', () => {
    carregarAcervo();

    const campoBusca =
        document.getElementById('campo-busca') ||
        document.getElementById('busca') ||
        document.getElementById('pesquisa') ||
        document.querySelector('input[type="search"], input[type="text"]');

    if (campoBusca) {
        campoBusca.addEventListener('input', (evento) => {
            carregarAcervo(evento.target.value.trim());
        });
    }
});