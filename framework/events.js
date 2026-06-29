// /framework/events.js

const _listeners = {};

// registers a listener for a named event.
export function on(eventName, fn) {
  // checks if there is no set of listeners for eventName, creates a new one to hold listener functions for that event
  if (!_listeners[eventName]) _listeners[eventName] = new Set();
  _listeners[eventName].add(fn);
}

// removes a previously registered listener
export function off(eventName, fn) {
  _listeners[eventName]?.delete(fn);
}

export function emit(eventName, payload) {
  // iterates over all functions in the set and calls each one with payload
  _listeners[eventName]?.forEach((fn) => fn(payload));
}


export function once(eventName, fn) {
  const wrapper = (payload) => {
    fn(payload);
    off(eventName, wrapper);
  };
  on(eventName, wrapper);
}
