// ============================================================
// Este JS roda no NAVEGADOR (public/js/), NÃO no servidor!
// ============================================================

let timerBusca = null;

// 🎯 TODO 6: carregarTarefas(termo) — fetch GET com loading state
// Mostrar #loading, ocultar no finally
// Se termo: /api/tarefas?q=termo, senão /api/tarefas
async function carregarTarefas(termo = '') {
  const loading = document.getElementById('loading');
  const lista = document.getElementById('lista-tarefas');
  loading.style.display = 'block';
  lista.style.opacity = '0.5';
  
  try {
    const url = termo ? `/api/tarefas?q=${encodeURIComponent(termo)}` : '/api/tarefas';
    const res = await fetch(url);
    const json = await res.json();
    
    if (json.sucesso) {
      exibirTarefas(json.dados);
      exibirTotal(json.total);
    } else {
      lista.innerHTML = '<p class="erro">Falha ao carregar os dados.</p>';
    }
  } catch (e) {
    lista.innerHTML = '<p class="erro">Falha ao carregar.</p>';
  } finally {
    loading.style.display = 'none';
    lista.style.opacity = '1';
  }
}

// 🎯 TODO 7: exibirTarefas(tarefas) — gerar HTML com template literals
// Cada tarefa precisa de id="tarefa-${t.id}" para DOM parcial!
// Checkbox: onclick="toggleConcluida(${t.id})"
// Botão editar: onclick="editarTarefa(${t.id})"
// Botão remover: onclick="removerTarefa(${t.id})"
function exibirTarefas(tarefas) {
  const lista = document.getElementById('lista-tarefas');
  if (tarefas.length === 0) {
    lista.innerHTML = '<p class="vazio">Nenhuma tarefa.</p>';
    return;
  }
  
  lista.innerHTML = tarefas.map(t => `
    <li id="tarefa-${t.id}" class="item-tarefa ${t.concluida ? 'concluida' : ''}">
      <span class="status-emoji" onclick="toggleConcluida(${t.id})" style="cursor: pointer;">
        ${t.concluida ? "✅" : "⏳"}
      </span>
      
      <span class="titulo-tarefa">${t.titulo}</span>
      
      <div class="acoes">
        <button onclick="editarTarefa(${t.id})">Editar</button>
        <button onclick="removerTarefa(${t.id})">Remover</button>
      </div>
    </li>
  `).join('');
}

function exibirTotal(total) {
  document.getElementById('total').textContent = total;
}

// 🎯 TODO 8: criarTarefa(event) — fetch POST com botão disabled
async function criarTarefa(event) {
  event.preventDefault();
  const btn = event.target.querySelector('button');
  const input = document.getElementById('inp-titulo');
  
  const titulo = input.value.trim();
  if (!titulo) return;

  btn.disabled = true;
  btn.textContent = 'Salvando...';
  
  try {
    const res = await fetch('/api/tarefas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titulo })
    });
    const json = await res.json();

    if (json.sucesso) {
      input.value = ''; // limpa o input
      carregarTarefas(); // recarrega a lista
    } else {
      alert('Erro ao criar a tarefa.');
    }
  } catch (e) {
    alert('Falha ao criar.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Adicionar';
  }
}

// 🎯 TODO 9: editarTarefa(id) — fetch PUT (prompt para novo título)
async function editarTarefa(id) {
  // Captura o elemento atual no DOM para preencher o prompt de forma amigável
  const itemDOM = document.getElementById(`tarefa-${id}`);
  const spanTitulo = itemDOM.querySelector('.titulo-tarefa');
  
  const novoTitulo = prompt('Novo título:', spanTitulo.textContent);
  if (!novoTitulo || !novoTitulo.trim()) return;

  try {
    const res = await fetch(`/api/tarefas/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titulo: novoTitulo.trim() })
    });
    const json = await res.json();

    if (json.sucesso) {
      // ⚡ DOM PARCIAL: Altera exclusivamente o texto do título da linha modificada
      spanTitulo.textContent = json.dados.titulo;
    } else {
      alert('Não foi possível editar a tarefa.');
    }
  } catch (e) {
    alert('Erro ao editar.');
  }
}

// 🎯 TODO 10: toggleConcluida(id) — fetch PUT /api/tarefas/:id/toggle
// DOM parcial: toggle a classe 'concluida' e trocar emoji
async function toggleConcluida(id) {
  try {
    const res = await fetch(`/api/tarefas/${id}/toggle`, { method: 'PUT' });
    const json = await res.json();

    if (json.sucesso) {
      // ⚡ DOM PARCIAL: Busca diretamente o item pelo ID único
      const itemDOM = document.getElementById(`tarefa-${id}`);
      const spanEmoji = itemDOM.querySelector('.status-emoji');
      const tarefa = json.dados;

      if (tarefa.concluida) {
        itemDOM.classList.add('concluida');
        spanEmoji.textContent = '✅';
      } else {
        itemDOM.classList.remove('concluida');
        spanEmoji.textContent = '⏳';
      }
    }
  } catch (e) {
    console.error('Erro ao inverter estado da tarefa:', e);
  }
}

// 🎯 TODO 11: removerTarefa(id) — fetch DELETE com confirm
async function removerTarefa(id) {
  if (!confirm('Remover esta tarefa?')) return;
  
  try {
    const res = await fetch(`/api/tarefas/${id}`, { method: 'DELETE' });
    const json = await res.json();

    if (json.sucesso) {
      // Como a rota original remove e diminui o contador, recarregar atualiza tudo perfeitamente
      carregarTarefas();
    } else {
      alert('Erro ao remover a tarefa.');
    }
  } catch (e) {
    alert('Falha ao remover.');
  }
}

// 🎯 TODO 12: buscarComDebounce(event) — debounce 300ms
function buscarComDebounce(event) {
  const termo = event.target.value.trim();
  clearTimeout(timerBusca);
  
  timerBusca = setTimeout(() => {
    carregarTarefas(termo);
  }, 300);
}

// Carregar ao abrir
carregarTarefas();
