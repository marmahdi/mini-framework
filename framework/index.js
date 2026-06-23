// /framework/
/**
 * index.js — Framework entry point
 *
 * Import everything you need from one place:
 *
 *   import { createElement, createStore, createRouter, on, emit, createComponent } from '../framework/index.js';
 */

export { createElement, render, patch, createDOMNode } from "./dom.js";
export { createStore } from "./store.js";
export { createRouter } from "./router.js";
export { on, off, emit, once } from "./events.js";
export { createComponent } from "./component.js";
