const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const auth = require("../middleware/auth");
const Card = require("../models/Card");

// Todas as rotas de cards exigem login
router.use(auth);

// Busca um card do usuário logado. Responde 404 se não existir ou for de outro usuário.
async function buscarCardDoUsuario(req, res) {
  const { cardId } = req.params;
  if (!mongoose.isValidObjectId(cardId)) {
    res.status(404).json({ msg: "Card não encontrado." });
    return null;
  }
  const card = await Card.findOne({ _id: cardId, user: req.user.id });
  if (!card) {
    res.status(404).json({ msg: "Card não encontrado." });
    return null;
  }
  return card;
}

router.get("/", async (req, res) => {
  try {
    const cards = await Card.find({ user: req.user.id }).sort({
      order: 1,
      createdAt: 1,
    });
    res.json(cards);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Erro no Servidor");
  }
});

router.post("/", async (req, res) => {
  const { title, tasks } = req.body;
  try {
    // O card novo entra no fim do quadro
    const ultimo = await Card.findOne({ user: req.user.id }).sort({ order: -1 });
    const newCard = new Card({
      user: req.user.id,
      title,
      tasks: tasks || [],
      order: ultimo ? (ultimo.order ?? 0) + 1 : 0,
    });
    const card = await newCard.save();
    res.json(card);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Erro no Servidor");
  }
});

// Salva a ordem dos cards. Precisa vir antes de "/:cardId".
router.put("/order", async (req, res) => {
  const { ids } = req.body;
  if (
    !Array.isArray(ids) ||
    ids.length === 0 ||
    !ids.every((id) => typeof id === "string" && mongoose.isValidObjectId(id))
  ) {
    return res.status(400).json({ msg: "Lista de cards inválida." });
  }

  try {
    // O filtro por usuário impede reordenar cards de outra pessoa
    await Card.bulkWrite(
      ids.map((id, posicao) => ({
        updateOne: {
          filter: { _id: id, user: req.user.id },
          update: { $set: { order: posicao } },
        },
      }))
    );
    res.json({ msg: "Ordem salva." });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Erro no Servidor");
  }
});

router.put("/:cardId", async (req, res) => {
  const { title } = req.body;
  if (typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({ msg: "O título do card é obrigatório" });
  }

  try {
    const card = await buscarCardDoUsuario(req, res);
    if (!card) return;

    card.title = title.trim();
    await card.save();
    res.json(card);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Erro no Servidor");
  }
});

router.delete("/:cardId", async (req, res) => {
  try {
    const card = await buscarCardDoUsuario(req, res);
    if (!card) return;

    await card.deleteOne();
    res.json({ msg: "Card removido" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Erro no Servidor");
  }
});

// -- Rotas para tarefas --

router.post("/:cardId/tasks", async (req, res) => {
  if (!req.body.text || req.body.text.trim() === "") {
    return res.status(400).json({ msg: "O texto da tarefa é obrigatório" });
  }

  try {
    const card = await buscarCardDoUsuario(req, res);
    if (!card) return;

    card.tasks.push({ text: req.body.text, isChecked: false });
    await card.save();

    res.status(201).json(card.tasks[card.tasks.length - 1]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Erro no Servidor");
  }
});

router.delete("/:cardId/tasks/:taskId", async (req, res) => {
  try {
    const card = await buscarCardDoUsuario(req, res);
    if (!card) return;

    const task = card.tasks.id(req.params.taskId);
    if (!task) {
      return res.status(404).json({ msg: "Tarefa não encontrada." });
    }

    task.deleteOne();
    await card.save();

    res.json({ msg: "Tarefa removida com sucesso." });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Erro no Servidor");
  }
});

router.put("/:cardId/tasks/:taskId", async (req, res) => {
  const { text, isChecked } = req.body;

  try {
    const card = await buscarCardDoUsuario(req, res);
    if (!card) return;

    const task = card.tasks.id(req.params.taskId);
    if (!task) return res.status(404).json({ msg: "Tarefa não encontrada." });

    if (text !== undefined) task.text = text;
    if (isChecked !== undefined) task.isChecked = isChecked;

    await card.save();
    res.json(task);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Erro no Servidor");
  }
});

module.exports = router;
