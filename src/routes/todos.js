const express = require('express');
const Todo = require('../models/Todo');

const router = express.Router();

/**
 * GET /api/todos
 * 할일 목록 조회 (order, createdAt 순 정렬)
 */
router.get('/', async (req, res) => {
  try {
    const todos = await Todo.find()
      .sort({ order: 1, createdAt: 1 })
      .lean();
    res.json({
      ok: true,
      data: todos,
      count: todos.length,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      ok: false,
      message: '할일 목록 조회 중 오류가 발생했습니다.',
    });
  }
});

/**
 * GET /api/todos/:id
 * 할일 단건 조회
 */
router.get('/:id', async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id).lean();
    if (!todo) {
      return res.status(404).json({
        ok: false,
        message: '해당 할일을 찾을 수 없습니다.',
      });
    }
    res.json({
      ok: true,
      data: todo,
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({
        ok: false,
        message: '올바른 ID 형식이 아닙니다.',
      });
    }
    console.error(err);
    res.status(500).json({
      ok: false,
      message: '할일 조회 중 오류가 발생했습니다.',
    });
  }
});

/**
 * POST /api/todos
 * 할일 생성
 * body: { title: string }
 */
router.post('/', async (req, res) => {
  try {
    const { title } = req.body;
    if (!title || typeof title !== 'string') {
      return res.status(400).json({
        ok: false,
        message: '할일 내용(title)을 입력해 주세요.',
      });
    }
    const todo = await Todo.create({ title: title.trim() });
    const data = todo.toObject ? todo.toObject() : todo;
    res.status(201).json({
      ok: true,
      data,
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        ok: false,
        message: err.message,
        errors: err.errors,
      });
    }
    console.error(err);
    res.status(500).json({
      ok: false,
      message: '할일 저장 중 오류가 발생했습니다.',
    });
  }
});

/**
 * PATCH /api/todos/:id
 * 할일 수정 (title, completed, order 중 전달된 필드만 수정)
 * body: { title?: string, completed?: boolean, order?: number }
 */
router.patch('/:id', async (req, res) => {
  try {
    const { title, completed, order } = req.body;
    const update = {};

    if (title !== undefined) {
      if (typeof title !== 'string') {
        return res.status(400).json({
          ok: false,
          message: 'title은 문자열이어야 합니다.',
        });
      }
      update.title = title.trim();
    }
    if (completed !== undefined) {
      const completedValue =
        typeof completed === 'boolean'
          ? completed
          : completed === 'true' || completed === true
            ? true
            : completed === 'false' || completed === false
              ? false
              : undefined;
      if (completedValue === undefined) {
        return res.status(400).json({
          ok: false,
          message: 'completed는 true 또는 false여야 합니다.',
        });
      }
      update.completed = completedValue;
    }
    if (order !== undefined) {
      const num = Number(order);
      if (!Number.isInteger(num)) {
        return res.status(400).json({
          ok: false,
          message: 'order는 정수여야 합니다.',
        });
      }
      update.order = num;
    }

    if (Object.keys(update).length === 0) {
      return res.status(400).json({
        ok: false,
        message: '수정할 항목(title, completed, order)을 하나 이상 보내 주세요.',
      });
    }

    const todo = await Todo.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true, runValidators: true }
    ).lean();

    if (!todo) {
      return res.status(404).json({
        ok: false,
        message: '해당 할일을 찾을 수 없습니다.',
      });
    }

    res.json({
      ok: true,
      data: todo,
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({
        ok: false,
        message: '올바른 ID 형식이 아닙니다.',
      });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        ok: false,
        message: err.message,
        errors: err.errors,
      });
    }
    console.error(err);
    res.status(500).json({
      ok: false,
      message: '할일 수정 중 오류가 발생했습니다.',
    });
  }
});

/**
 * DELETE /api/todos/:id
 * 할일 삭제
 */
router.delete('/:id', async (req, res) => {
  try {
    const todo = await Todo.findByIdAndDelete(req.params.id).lean();
    if (!todo) {
      return res.status(404).json({
        ok: false,
        message: '해당 할일을 찾을 수 없습니다.',
      });
    }
    res.json({
      ok: true,
      message: '할일이 삭제되었습니다.',
      data: todo,
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({
        ok: false,
        message: '올바른 ID 형식이 아닙니다.',
      });
    }
    console.error(err);
    res.status(500).json({
      ok: false,
      message: '할일 삭제 중 오류가 발생했습니다.',
    });
  }
});

module.exports = router;
