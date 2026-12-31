

import React, { useState, useEffect } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import classNames from "classnames";
import { motion, AnimatePresence } from "framer-motion";
import TaskItem from "./TaskItem";  
import "./List.css";

// Visual do card. Usado no quadro (via Card) e na cópia que segue o mouse (isOverlay).
export function CardView({ id, title, tasks, onDelete, onUpdateTitle, onAddTask, onDeleteTask, onToggleTask, onUpdateTaskText, cardRef, style, handleProps, isDragging, isOverlay }) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [cardTitle, setCardTitle] = useState(title);
  const [newTaskText, setNewTaskText] = useState("");

  const cardClasses = classNames("card-component", { dragging: isDragging, overlay: isOverlay });


  // Acompanha o título salvo (inclusive quando o salvamento falha e é desfeito)
  useEffect(() => {
    setCardTitle(title);
  }, [title]);

  const handleTitleBlur = () => {
    setIsEditingTitle(false);
    const novoTitulo = cardTitle.trim();
    if (novoTitulo && novoTitulo !== title) {
      onUpdateTitle(id, novoTitulo);
    } else {
      setCardTitle(title);
    }
  };

  const handleTitleKeyDown = (e) => {
    if (e.key === "Enter") handleTitleBlur();
    if (e.key === "Escape") {
      setCardTitle(title);
      setIsEditingTitle(false);
    }
  };


  const handleAddTask = (e) => {
    e.preventDefault();
    if (newTaskText.trim()) {
      onAddTask(id, newTaskText);
      setNewTaskText("");
    }
  };

  return (
    <div ref={cardRef} style={style} className={cardClasses}>
      <div className="card-header">
        <div {...handleProps} className="drag-handle">
          <GripVertical size={20} />
        </div>
        {isEditingTitle ? (
          <input
            type="text"
            value={cardTitle}
            onChange={(e) => setCardTitle(e.target.value)}
            onBlur={handleTitleBlur}
            onKeyDown={handleTitleKeyDown}
            autoFocus
            className="title-input"
          />
        ) : (
          <h2 onClick={() => setIsEditingTitle(true)} className="card-title">
            {cardTitle}
          </h2>
        )}
        <button onClick={onDelete} className="delete-card-button">
          <Trash2 size={18} />
        </button>
      </div>

      <div className="card-body">
        <AnimatePresence initial={!isOverlay}>
          {tasks.map((task) => (
            <motion.div key={task._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <TaskItem
                task={task}
                onDelete={() => onDeleteTask(id, task._id)}
                onToggle={() => onToggleTask(id, task._id, task.isChecked)}
                onUpdateText={(newText) => onUpdateTaskText(id, task._id, newText)}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <form onSubmit={handleAddTask} className="add-task-form">
        <input
          type="text"
          value={newTaskText}
          onChange={(e) => setNewTaskText(e.target.value)}
          placeholder="Adicionar uma tarefa..."
          className="add-task-input"
        />
        <button type="submit">+</button>
      </form>
    </div>
  );
}

function Card(props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: props.id });
  // Translate (sem escala) evita esticar o card ao passar por outro de altura diferente
  const style = { transform: CSS.Translate.toString(transform), transition };

  return (
    <CardView
      {...props}
      cardRef={setNodeRef}
      style={style}
      handleProps={{ ...attributes, ...listeners }}
      isDragging={isDragging}
    />
  );
}

export default Card;
