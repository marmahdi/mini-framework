// /framework/events.js
/**
 * events.js — Event Handling
 *
 * A global event bus that lets any part of your app emit and listen
 * to named events — completely separate from native DOM events.
 *
 * This is the "different from addEventListener" requirement:
 * these events are app-level signals, not tied to DOM nodes.
 *
 * Usage:
 *   import { on, off, emit } from './events.js';
 *
 *   // Listen
 *   on('user:login', (data) => console.log('Logged in:', data));
 *
 *   // Emit from anywhere in the app
 *   emit('user:login', { name: 'Alice' });
 *
 *   // Stop listening
 *   const handler = (data) => console.log(data);
 *   on('todo:added', handler);
 *   off('todo:added', handler);
 */

const _listeners = {};

/**
 * Registers a listener for a named event.
 * @param {string}   eventName
 * @param {Function} fn
 */
export function on(eventName, fn) {
  if (!_listeners[eventName]) _listeners[eventName] = new Set();
  _listeners[eventName].add(fn);
}

/**
 * Removes a previously registered listener.
 * @param {string}   eventName
 * @param {Function} fn
 */
export function off(eventName, fn) {
  _listeners[eventName]?.delete(fn);
}

/**
 * Emits a named event, calling all registered listeners with the payload.
 * @param {string} eventName
 * @param {any}    payload
 */
export function emit(eventName, payload) {
  _listeners[eventName]?.forEach((fn) => fn(payload));
}

/**
 * Registers a one-time listener that removes itself after first call.
 * @param {string}   eventName
 * @param {Function} fn
 */
export function once(eventName, fn) {
  const wrapper = (payload) => {
    fn(payload);
    off(eventName, wrapper);
  };
  on(eventName, wrapper);
}
