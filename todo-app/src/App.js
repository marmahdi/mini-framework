// todo-app/src/App.js
import { createElement } from "../../framework/index.js";
import { Header } from "./components/Header.js";
import { MainSection } from "./components/MainSection.js";
import { Footer } from "./components/Footer.js";
import { getVisible, getActiveCount } from "./store.js";

export function App(state) {
  const visible = getVisible(state);
  const activeCount = getActiveCount(state);
  const completedCount = state.todos.filter((t) => t.completed).length;

  return createElement("div", {},
    Header(),
    MainSection({ todos: state.todos, visible }),
    Footer({ activeCount, completedCount, filter: state.filter }),
  );
}
