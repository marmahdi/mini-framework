// todo-app/src/store.js
/**
 * store.js — Todo app state
 *
 * Shape:
 *   {
 *     todos: [{ id, text, completed }],
 *     filter: 'all' | 'active' | 'completed'
 *   }
 */

import { createStore } from "../../framework/index.js";

let nextId = 1;

export const store = createStore({
  todos: [],
  filter: "all",
});

// ─── Actions ─────────────────────────────────────────────────────────────────

export function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  store.setState((state) => ({
    todos: [...state.todos, { id: nextId++, text: trimmed, completed: false }],
  }));
}

export function removeTodo(id) {
  store.setState((state) => ({
    todos: state.todos.filter((t) => t.id !== id),
  }));
}

export function toggleTodo(id) {
  store.setState((state) => ({
    todos: state.todos.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    ),
  }));
}

export function toggleAll() {
  store.setState((state) => {
    const allDone = state.todos.every((t) => t.completed);
    return { todos: state.todos.map((t) => ({ ...t, completed: !allDone })) };
  });
}

export function clearCompleted() {
  store.setState((state) => ({
    todos: state.todos.filter((t) => !t.completed),
  }));
}

export function setFilter(filter) {
  store.setState({ filter });
}

export function editTodo(id, text) {
  const trimmed = text.trim();
  if (!trimmed) {
    removeTodo(id);
    return;
  }
  store.setState((state) => ({
    todos: state.todos.map((t) => (t.id === id ? { ...t, text: trimmed } : t)),
  }));
}

// ─── Selectors ────────────────────────────────────────────────────────────────

export function getVisible(state) {
  if (state.filter === "active") return state.todos.filter((t) => !t.completed);
  if (state.filter === "completed") return state.todos.filter((t) => t.completed);
  return state.todos;
}

export function getActiveCount(state) {
  return state.todos.filter((t) => !t.completed).length;
}
