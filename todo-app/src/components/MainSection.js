// todo-app/src/components/mainSection.js
import { createElement } from "../../../framework/index.js";
import { toggleAll } from "../store.js";
import { TodoItem } from "./TodoItem.js";

export function MainSection({ todos, visible }) {
  if (todos.length === 0) return createElement("span", {});  // empty placeholder

  const allCompleted = todos.every((t) => t.completed);

  return createElement("section", { class: "main" },
    createElement(
      "div",
      { class: "toggle-all-wrapper" },

      createElement("input", {
        id: "toggle-all",
        class: "toggle-all",
        type: "checkbox",
        checked: allCompleted,
        onChange: toggleAll,
      }),

      createElement(
        "label",
        { for: "toggle-all" },
        "Mark all as complete"
      )
    ),
    createElement("ul", { class: "todo-list" },
      ...visible.map((todo) => TodoItem({ todo }))
    )
  );
}
