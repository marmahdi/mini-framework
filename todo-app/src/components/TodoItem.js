// todo-app/src/components/TodoItem.js
import { createElement } from "../../../framework/index.js";
import { toggleTodo, removeTodo, editTodo } from "../store.js";

export function TodoItem({ todo }) {
  function handleDoubleClick(e) {
    const li = e.target.closest("li");
    li.classList.add("editing");
    const input = li.querySelector(".edit");
    input.focus();
    const val = input.value;
    input.value = "";
    input.value = val;
  }

  function handleEditKeydown(e) {
    if (e.key === "Enter") commitEdit(e);
    if (e.key === "Escape") cancelEdit(e);
  }

  function commitEdit(e) {
    const li = e.target.closest("li");
    li.classList.remove("editing");
    editTodo(todo.id, e.target.value);
  }

  function cancelEdit(e) {
    const li = e.target.closest("li");
    li.classList.remove("editing");
    e.target.value = todo.text;
  }

  const classes = [
    todo.completed ? "completed" : "",
  ].filter(Boolean).join(" ");

  // `key: todo.id` is what lets the reconciler match this <li> to the SAME
  // physical DOM node across renders, even when other todos are added or
  // removed above/below it in the list. Without this, removing one todo
  // shifts every following todo's array index down by one, and the patcher
  // (which falls back to index-based matching when no key is present)
  // ends up reusing the wrong <li>/checkbox for the wrong todo — which is
  // exactly the "circle and strikethrough disagree" bug.
  return createElement("li", { key: todo.id, class: classes, "data-id": todo.id },
    createElement("div", { class: "view" },
      createElement("input", {
        class: "toggle",
        type: "checkbox",
        checked: todo.completed,
        onChange: () => toggleTodo(todo.id),
      }),
      createElement("label", { onDblclick: handleDoubleClick }, todo.text),
      createElement("button", {
        class: "destroy",
        onClick: () => removeTodo(todo.id),
      })
    ),
    createElement("input", {
      class: "edit",
      value: todo.text,
      onBlur: commitEdit,
      onKeydown: handleEditKeydown,
    })
  );
}