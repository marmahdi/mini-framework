// todo-app/src/main.js
import { createComponent } from "../../framework/index.js";
import { store } from "./store.js";
import { App } from "./App.js";

const app = createComponent({ store, view: App });
app.mount(document.getElementById("app"));
