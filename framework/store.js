// /framework/store.js
/**
 * store.js — State Management
 *
 * A simple publish/subscribe store.
 * When state changes, all subscribed listeners are notified automatically.
 *
 * Usage:
 *   import { createStore } from './store.js';
 *
 *   const store = createStore({ count: 0 });
 *
 *   store.subscribe(() => {
 *     console.log('State changed:', store.getState());
 *   });
 *
 *   store.setState({ count: 1 }); // triggers subscriber above
 */

export function createStore(initialState = {}) {
  let state = { ...initialState };
  const listeners = new Set();

  return {
    /**
     * Returns the current state (read-only copy).
     */
    getState() {
      return { ...state };
    },

    /**
     * Merges the given partial state and notifies all listeners.
     * @param {object|Function} updater - plain object or (prevState) => newPartial
     */
    setState(updater) {
      const patch =
        typeof updater === "function" ? updater(state) : updater;

      state = { ...state, ...patch };

      listeners.forEach((fn) => fn(state));
    },

    /**
     * Registers a listener that is called on every state change.
     * Returns an unsubscribe function.
     */
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
