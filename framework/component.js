// /framework/component.js

// connects a store to a view function and handles re-rendering
// when store state changes, the component diffs the old and new vnodes and patches only what changed in the DOM
 
import { patch, createDOMNode } from "./dom.js";

export function createComponent({ store, view }) {
  let container = null;
  let currentVnode = null; // stores the last virtual node rendered

  // responsible for rendering or updating the DOM based on the current state
  function _render() {
    const state = store.getState();
    const newVnode = view(state); // returns a new virtual DOM node

    // if doesn't exist then this is first render, if it does then update using patch
    if (!currentVnode) {
      const node = createDOMNode(newVnode);
      container.appendChild(node);
    } else {
      patch(currentVnode._el, currentVnode, newVnode);
    }

    currentVnode = newVnode;
  }

  // Re-render on every state change
  store.subscribe(_render);

  return {
    mount(el) {
      container = el; // sets the container reference to the provided DOM el.
      _render();
    },
  };
}
