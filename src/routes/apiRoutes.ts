import { Router } from "express";
import { readFileSync, writeFileSync } from "fs";
export const apiRoutes = Router();

interface Tarefa { id: number; titulo: string; concluida: boolean; criadaEm: string; }
function carregar(): Tarefa[] { return JSON.parse(readFileSync("dados/tarefas.json", "utf-8")); }
function salvar(t: Tarefa[]) { writeFileSync("dados/tarefas.json", JSON.stringify(t, null, 2)); }

// 🎯 TODO 1: GET /api/tarefas — listar com filtro ?q=termo
apiRoutes.get("/api/tarefas", (req, res) => {
  const tarefas = carregar();
  const termo = req.query.q as string;

  let tarefasFiltradas = tarefas;
  if (termo) {
    tarefasFiltradas = tarefas.filter(t => 
      t.titulo.toLowerCase().includes(termo.toLowerCase())
    );
  }

  res.json({ 
    sucesso: true, 
    dados: tarefasFiltradas, 
    total: tarefasFiltradas.length 
  });
});

// 🎯 TODO 2: POST /api/tarefas — criar
apiRoutes.post("/api/tarefas", (req, res) => {
  const { titulo } = req.body;

  if (!titulo || typeof titulo !== "string" || titulo.trim() === "") {
    return res.status(400).json({ sucesso: false, erro: "O título é obrigatório." });
  }

  const tarefas = carregar();
  
  // Gera um ID incremental simples baseado no maior ID existente
  const novoId = tarefas.length > 0 ? Math.max(...tarefas.map(t => t.id)) + 1 : 1;

  const novaTarefa: Tarefa = {
    id: novoId,
    titulo: titulo.trim(),
    concluida: false,
    criadaEm: new Date().toISOString()
  };

  tarefas.push(novaTarefa);
  salvar(tarefas);

  res.status(201).json({ sucesso: true, dados: novaTarefa });
});

// 🎯 TODO 3: PUT /api/tarefas/:id — editar título
apiRoutes.put("/api/tarefas/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const { titulo } = req.body;

  if (!titulo || typeof titulo !== "string" || titulo.trim() === "") {
    return res.status(400).json({ sucesso: false, erro: "O título é obrigatório." });
  }

  const tarefas = carregar();
  const index = tarefas.findIndex(t => t.id === id);

  if (index === -1) {
    return res.status(404).json({ sucesso: false, erro: "Tarefa não encontrada." });
  }

  tarefas[index].titulo = titulo.trim();
  salvar(tarefas);

  res.json({ sucesso: true, dados: tarefas[index] });
});

// 🎯 TODO 4: PUT /api/tarefas/:id/toggle — marcar/desmarcar concluída
apiRoutes.put("/api/tarefas/:id/toggle", (req, res) => {
  const id = parseInt(req.params.id);
  const tarefas = carregar();
  const index = tarefas.findIndex(t => t.id === id);

  if (index === -1) {
    return res.status(404).json({ sucesso: false, erro: "Tarefa não encontrada." });
  }

  tarefas[index].concluida = !tarefas[index].concluida;
  salvar(tarefas);

  res.json({ sucesso: true, dados: tarefas[index] });
});

// 🎯 TODO 5: DELETE /api/tarefas/:id — remover
apiRoutes.delete("/api/tarefas/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const tarefas = carregar();
  const index = tarefas.findIndex(t => t.id === id);

  if (index === -1) {
    return res.status(404).json({ sucesso: false, erro: "Tarefa não encontrada." });
  }

  // Remove o item da lista
  tarefas.splice(index, 1);
  salvar(tarefas);

  res.json({ sucesso: true, mensagem: "Tarefa removida com sucesso." });
});