import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../services/api";

import Card, { CardView } from "../components/Card";
import Navbar from "../components/Navbar";

import "../App.css";

import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";

function BoardPage({ onLogout }) {
  const [cardList, setCardList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    const fetchCards = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await api.get("/cards");
        setCardList(
          res.data.map((card) => ({
            ...card,
            tasks: card.tasks || card.taska || [],
          }))
        );
      } catch (err) {
        console.error("Erro ao buscar cards:", err);

        setError(
          "Não foi possível carregar os cards. Verifique sua conexão ou tente novamente."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCards();
  }, []);

  const addCard = async () => {
    try {
      const res = await api.post("/cards", { title: "Nova Lista" });
      setCardList((prev) => [
        ...prev,
        { ...res.data, tasks: res.data.tasks || res.data.taska || [] },
      ]);
    } catch (err) {
      console.error("Erro ao adicionar card:", err);
      setError("Não foi possível adicionar o card.");
    }
  };

  const deleteCard = async (cardId) => {
    try {
      await api.delete(`/cards/${cardId}`);
      setCardList((prev) => prev.filter((card) => card._id !== cardId));
    } catch (err) {
      console.error("Erro ao deletar card:", err);
      setError("Não foi possível deletar o card.");
    }
  };

  const updateCardTitle = async (cardId, newTitle) => {
    const tituloAnterior = cardList.find((card) => card._id === cardId)?.title;
    const aplicarTitulo = (title) =>
      setCardList((prev) =>
        prev.map((card) => (card._id === cardId ? { ...card, title } : card))
      );

    aplicarTitulo(newTitle);
    try {
      await api.put(`/cards/${cardId}`, { title: newTitle });
      setError(null);
    } catch (err) {
      console.error("Erro ao salvar título:", err);
      aplicarTitulo(tituloAnterior);
      setError("Não foi possível salvar o título do card.");
    }
  };

  const addTask = async (cardId, text) => {
    try {
      const res = await api.post(`/cards/${cardId}/tasks`, { text });
      setCardList((prev) =>
        prev.map((card) =>
          card._id === cardId
            ? { ...card, tasks: [...(card.tasks || []), res.data] }
            : card
        )
      );
    } catch (err) {
      console.error("Erro ao adicionar tarefa:", err);
      setError("Não foi possível adicionar a tarefa.");
    }
  };

  const deleteTask = async (cardId, taskId) => {
    try {
      await api.delete(`/cards/${cardId}/tasks/${taskId}`);
      setCardList((prev) =>
        prev.map((card) =>
          card._id === cardId
            ? {
                ...card,
                tasks: (card.tasks || []).filter((task) => task._id !== taskId),
              }
            : card
        )
      );
    } catch (err) {
      console.error("Erro ao deletar tarefa:", err);
      setError("Não foi possível deletar a tarefa.");
    }
  };

  const toggleTask = async (cardId, taskId, isChecked) => {
    try {
      const res = await api.put(`/cards/${cardId}/tasks/${taskId}`, {
        isChecked: !isChecked,
      });
      setCardList((prev) =>
        prev.map((card) =>
          card._id === cardId
            ? {
                ...card,
                tasks: (card.tasks || []).map((task) =>
                  task._id === taskId ? { ...task, isChecked: res.data.isChecked } : task
                ),
              }
            : card
        )
      );
    } catch (err) {
      console.error("Erro ao alternar tarefa:", err);
      setError("Não foi possível atualizar a tarefa.");
    }
  };

  const updateTaskText = async (cardId, taskId, text) => {
    try {
      const res = await api.put(`/cards/${cardId}/tasks/${taskId}`, {
        text,
      });
      setCardList((prev) =>
        prev.map((card) =>
          card._id === cardId
            ? {
                ...card,
                tasks: (card.tasks || []).map((task) =>
                  task._id === taskId ? { ...task, text: res.data.text } : task
                ),
              }
            : card
        )
      );
    } catch (err) {
      console.error("Erro ao atualizar texto da tarefa:", err);
      setError("Não foi possível atualizar a tarefa.");
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  async function handleDragEnd(event) {
    setActiveId(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const idsAnteriores = cardList.map((card) => card._id);
    const novosIds = arrayMove(
      idsAnteriores,
      idsAnteriores.indexOf(active.id),
      idsAnteriores.indexOf(over.id)
    );
    const aplicarOrdem = (ids) =>
      setCardList((prev) =>
        [...prev].sort((a, b) => ids.indexOf(a._id) - ids.indexOf(b._id))
      );

    aplicarOrdem(novosIds);
    try {
      await api.put("/cards/order", { ids: novosIds });
      setError(null);
    } catch (err) {
      console.error("Erro ao salvar ordem:", err);
      aplicarOrdem(idsAnteriores);
      setError("Não foi possível salvar a ordem dos cards.");
    }
  }

  const activeCard = cardList.find((card) => card._id === activeId);

  return (
    <div className="App">
      <Navbar onAddCardClick={addCard} onLogout={onLogout} />
      <main className="card-container">
        {loading && <p className="loading-message">Carregando seus cards...</p>}

        {error && <p className="error-message">{error}</p>}

        {/* Um erro ao salvar não esconde os cards já carregados */}
        {!loading && (!error || cardList.length > 0) && (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={({ active }) => setActiveId(active.id)}
            onDragCancel={() => setActiveId(null)}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={cardList.map((card) => card._id)} strategy={rectSortingStrategy}>
              <AnimatePresence mode="popLayout">
                {cardList.length > 0 ? (
                  cardList.map((card) => (
                    <motion.div
                      key={card._id}
                      layout="position"
                      // Só anima ao adicionar/remover; ao arrastar, quem anima é o dnd-kit
                      layoutDependency={cardList.length}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                    >
                      <Card
                        id={card._id} // Use _id
                        title={card.title}
                        tasks={card.tasks || card.taska || []}
                        onDelete={() => deleteCard(card._id)}
                        onUpdateTitle={updateCardTitle}
                        onAddTask={addTask}
                        onDeleteTask={deleteTask}
                        onToggleTask={toggleTask}
                        onUpdateTaskText={updateTaskText}
                      />
                    </motion.div>
                  ))
                ) : (
                  <div className="empty-board">
                    <h2>Nenhum card encontrado.</h2>
                    <p>
                      Que tal criar o primeiro clicando em "Adicionar Card"?
                    </p>
                  </div>
                )}
              </AnimatePresence>
            </SortableContext>
            <DragOverlay>
              {activeCard && (
                <CardView
                  id={activeCard._id}
                  title={activeCard.title}
                  tasks={activeCard.tasks}
                  isOverlay
                />
              )}
            </DragOverlay>
          </DndContext>
        )}
      </main>
    </div>
  );
}

export default BoardPage;
