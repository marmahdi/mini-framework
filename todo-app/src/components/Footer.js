// todo-app/src/components/footer.js
import { createElement } from "../../../framework/index.js";
import { setFilter, clearCompleted } from "../store.js";

export function Footer({ activeCount, completedCount, filter }) {
  if (activeCount === 0 && completedCount === 0) return createElement("span", {});

  const itemWord = activeCount === 1 ? "item" : "items";

  function filterLink(label, value) {
    return createElement("li", {},
      createElement("a", {
        class: filter === value ? "selected" : "",
        href: `#/${value === "all" ? "" : value}`,
        onClick: (e) => {
          e.preventDefault();
          setFilter(value);
          // Also update hash so router stays in sync
          window.location.hash = value === "all" ? "#/" : `#/${value}`;
        },
      }, label)
    );
  }

  return createElement("footer", { class: "footer" },
    createElement("span", { class: "todo-count" },
      createElement("strong", {}, String(activeCount)),
      ` ${itemWord} left`
    ),
    createElement("ul", { class: "filters" },
      filterLink("All", "all"),
      filterLink("Active", "active"),
      filterLink("Completed", "completed"),
    ),
    completedCount > 0
      ? createElement("button", {
          class: "clear-completed",
          onClick: clearCompleted,
        }, "Clear completed")
      : createElement("span", {})
  );
}
