// // todo-app/src/components/header.js
import { createElement } from "../../../framework/index.js";
import { addTodo } from "../store.js";

export function Header() {
  function handleKeydown(e) {
    if (e.key === "Enter") {
      addTodo(e.target.value);
      e.target.value = "";
    }
  }

  return createElement("header", { class: "header" },
    createElement("h1", {}, "todos"),
    createElement("input", {
      class: "new-todo",
      placeholder: "What needs to be done?",
      autofocus: true,
      onKeydown: handleKeydown,
    })
  );
}
