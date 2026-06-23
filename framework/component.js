// /framework/component.js
/**
 * component.js — Reactive Component
 *
 * Connects a store to a view function and handles re-rendering automatically.
 * When store state changes, the component diffs the old and new vnodes
 * and patches only what changed in the DOM.
 *
 * Usage:
 *   import { createComponent } from './component.js';
 *
 *   const Counter = createComponent({
 *     store,
 *     view(state) {
 *       return createElement('div', {},
 *         createElement('p', {}, state.count),
 *         createElement('button', { onClick: () => store.setState({ count: state.count + 1 }) }, '+')
 *       );
 *     }
 *   });
 *
 *   Counter.mount(document.getElementById('app'));
 */

import { patch, createDOMNode } from "./dom.js";

export function createComponent({ store, view }) {
  let container = null;
  let currentVnode = null;

  function _render() {
    const state = store.getState();
    const newVnode = view(state);

    if (!currentVnode) {
      // First render
      const node = createDOMNode(newVnode);
      container.appendChild(node);
    } else {
      // Subsequent renders — diff and patch
      patch(currentVnode._el, currentVnode, newVnode);
    }

    currentVnode = newVnode;
  }

  // Re-render on every state change
  store.subscribe(_render);

  return {
    mount(el) {
      container = el;
      _render();
    },
  };
}
