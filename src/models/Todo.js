const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, '할일 내용을 입력해 주세요.'],
      trim: true,
      maxlength: [500, '할일은 500자 이내로 입력해 주세요.'],
    },
    completed: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: 'todos',
  }
);

module.exports = mongoose.model('Todo', todoSchema);
