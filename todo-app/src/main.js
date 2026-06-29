import { createComponent, createRouter, createElement } from "../../framework/index.js";
import { store, setFilter } from "./store.js";
import { App } from "./App.js";

// Nav bar shown on demo pages
function NavBar() {
  const links = [
    { href: "#/",      label: "Home (Todos)" },
    { href: "#/new",   label: "/new" },
    { href: "#/about", label: "/about" },
  ];

  return createElement("nav", { class: "route-nav" },
    ...links.map(({ href, label }) =>
      createElement("a", {
        href,
        class:
          window.location.hash === href ||
          (href === "#/" && (window.location.hash === "" || window.location.hash === "#/"))
            ? "active"
            : "",
      }, label)
    )
  );
}

// Demo route pages
function NewPage() {
  return createElement("div", { class: "route-page" },
    NavBar(),
    createElement("h1", {}, "New"),
    createElement("p", {}, "This is the /new route — rendered by the mini-framework router."),
    createElement("p", {}, "The router matched '#/new' from the URL hash and called this component."),
  );
}

function AboutPage() {
  return createElement("div", { class: "route-page" },
    NavBar(),
    createElement("h1", {}, "About"),
    createElement("p", {}, "mini-framework — a virtual DOM, router, store, and event bus built from scratch."),
    createElement("p", {}, "No React, no Vue, no dependencies."),
  );
}

function NotFoundPage({ path }) {
  return createElement("div", { class: "route-page" },
    NavBar(),
    createElement("h1", {}, "404 — Page Not Found"),
    createElement("p", {}, `No route matched: ${path}`),
    createElement("p", {}, "Try one of the links above."),
  );
}

// Mount todo app 
const todoApp    = createComponent({ store, view: App });
const todoMount  = document.getElementById("todo-mount");
const todoInfo   = document.getElementById("todo-info");
const routerRoot = document.getElementById("router-root");

todoApp.mount(document.getElementById("app"));

function showTodo() {
  todoMount.classList.add("visible");
  todoInfo.style.display = "";
  routerRoot.style.display = "none";
}

function showRouter() {
  todoMount.classList.remove("visible");
  todoInfo.style.display = "none";
  routerRoot.style.display = "";
}

// Router 
const router = createRouter({
  "/":          () => { setFilter("all");       showTodo(); return createElement("span", {}); },
  "/active":    () => { setFilter("active");    showTodo(); return createElement("span", {}); },
  "/completed": () => { setFilter("completed"); showTodo(); return createElement("span", {}); },

  "/new":   () => { showRouter(); return NewPage(); },
  "/about": () => { showRouter(); return AboutPage(); },

  "*": ({ path }) => { showRouter(); return NotFoundPage({ path }); },
});

router.mount(routerRoot);