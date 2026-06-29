// /framework/store.js
// publish/subscribe store. When state changes, all subscribed listeners are notified automatically.

export function createStore(initialState = {}) {
  let state = { ...initialState }; //creates a copy of initialState
  const listeners = new Set(); // stores unique listeners that will be notified whenever the state changes

  return {
    
    // returns the current state (read-only copy)
    getState() {
      return { ...state };
    },

    setState(updater) {
      const patch =
        typeof updater === "function" ? updater(state) : updater;

      state = { ...state, ...patch };

      listeners.forEach((fn) => fn(state));
    },

    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
