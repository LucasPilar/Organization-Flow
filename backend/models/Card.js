const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const TaskSchema = new Schema({
  text: { type: String, required: true },
  isChecked: { type: Boolean, default: false },
});

const CardSchema = new Schema({
  // Dono do card: cada usuário só vê e altera os próprios cards
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: true,
  },
  tasks: {
    type: [TaskSchema],
    default: [],
  },
  // Posição do card no quadro (menor primeiro)
  order: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Card", CardSchema);
