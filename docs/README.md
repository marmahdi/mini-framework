# mini-framework

A lightweight JavaScript framework built from scratch. No dependencies, no build step — just ES modules in the browser.

---

## How to run

```bash
# From the repo root, serve with any static server:
npx serve .
# then open  http://localhost:3000/todo-app/
```

That's it. No npm install, no bundler.

---

## Folder structure

```
mini-framework/
├── framework/          ← the framework itself
│   ├── dom.js          ← virtual DOM (createElement, render, patch)
│   ├── store.js        ← state management
│   ├── router.js       ← routing
│   ├── events.js       ← event bus
│   ├── component.js    ← reactive component glue
│   └── index.js        ← single import point
│
├── todo-app/           ← TodoMVC built with the framework
│   ├── index.html
│   ├── styles/
│   └── src/
│       ├── main.js
│       ├── App.js
│       ├── store.js
│       └── components/
│
└── docs/
    └── README.md       ← you are here
```

---

## 1. Virtual DOM — `dom.js`

### Why it exists

Manipulating the real DOM directly (e.g. `document.createElement`) is verbose and error-prone. The virtual DOM lets you **describe** your UI as plain JavaScript objects, and the framework figures out what to actually touch in the browser.

### `createElement(tag, attrs, ...children)`

Creates a **vnode** — a plain object describing a DOM element.

```js
import { createElement } from './framework/index.js';

// <button class="btn">Click me</button>
const vnode = createElement('button', { class: 'btn' }, 'Click me');

// Result:
// {
//   tag: 'button',
//   attrs: { class: 'btn' },
//   children: [{ tag: '#text', value: 'Click me' }]
// }
```

### Nesting elements

Pass more `createElement` calls as children:

```js
// <div class="card">
//   <h2>Title</h2>
//   <p>Body text</p>
// </div>
const card = createElement('div', { class: 'card' },
  createElement('h2', {}, 'Title'),
  createElement('p', {}, 'Body text')
);
```

### Adding attributes

Any HTML attribute goes in the second argument as an object:

```js
createElement('input', {
  type: 'text',
  placeholder: 'Enter name',
  class: 'my-input',
  id: 'name-field',
  disabled: false,       // boolean — adds/removes the attribute
  style: { color: 'red', fontSize: '16px' },  // style as object
})
```

### `render(vnode, container)`

Mounts a vnode tree into a real DOM element, **replacing** its current contents.

```js
import { createElement, render } from './framework/index.js';

const vnode = createElement('h1', {}, 'Hello world');
render(vnode, document.getElementById('app'));
```

### Component functions

A component is just a **function** that accepts props and returns a vnode:

```js
function Greeting({ name }) {
  return createElement('p', { class: 'greeting' }, `Hello, ${name}!`);
}

// Use it:
const vnode = Greeting({ name: 'Alice' });

// Or pass it directly to createElement:
const vnode2 = createElement(Greeting, { name: 'Alice' });
```

---

## 2. Event Handling — `events.js`

### Why it exists

The `events.js` module is an **app-level event bus** — it lets completely separate parts of your app communicate without being directly linked. It is different from `addEventListener` because it is not tied to any DOM node.

### `on(eventName, fn)` — listen

```js
import { on } from './framework/index.js';

on('user:login', (data) => {
  console.log('User logged in:', data.name);
});
```

### `emit(eventName, payload)` — fire

```js
import { emit } from './framework/index.js';

emit('user:login', { name: 'Alice', id: 42 });
// ^ This triggers every listener registered for 'user:login'
```

### `off(eventName, fn)` — stop listening

```js
import { on, off } from './framework/index.js';

function handler(data) { console.log(data); }

on('todo:added', handler);
off('todo:added', handler);  // handler will no longer be called
```

### `once(eventName, fn)` — listen once

```js
import { once } from './framework/index.js';

once('app:ready', () => {
  console.log('App is ready — this runs only once');
});
```

### DOM events on elements

For events directly on DOM elements, use `on*` attributes inside `createElement`. The framework wires these to `addEventListener` automatically:

```js
createElement('button', {
  onClick: () => console.log('clicked'),
  onMouseover: () => console.log('hovered'),
  onKeydown: (e) => {
    if (e.key === 'Enter') console.log('enter pressed');
  },
}, 'Click me')
```

The rule: any attribute starting with `on` + capital letter maps to a DOM event. `onClick` → `click`, `onKeydown` → `keydown`, etc.

---

## 3. State Management — `store.js`

### Why it exists

State is the data your app depends on. When it changes, the UI must update. The store centralises this: one place holds the data, and anything that cares about it subscribes.

### `createStore(initialState)`

```js
import { createStore } from './framework/index.js';

const store = createStore({
  count: 0,
  user: null,
});
```

### `store.getState()`

Returns a snapshot of current state (a copy — mutating it does nothing):

```js
const state = store.getState();
console.log(state.count); // 0
```

### `store.setState(updater)`

Merges new values into state and notifies all subscribers:

```js
// Plain object (merged in):
store.setState({ count: 5 });

// Function (receives previous state):
store.setState((prev) => ({ count: prev.count + 1 }));
```

### `store.subscribe(fn)`

Registers a function that runs on every state change. Returns an unsubscribe function:

```js
const unsubscribe = store.subscribe((newState) => {
  console.log('State changed to:', newState);
});

// Later, stop listening:
unsubscribe();
```

---

## 4. Routing — `router.js`

### Why it exists

The router maps URL paths to components, so navigating to `#/about` shows the About page without reloading.

Uses **hash routing** (`#/path`) so it works on any static file server without any configuration.

### `createRouter(routes)`

```js
import { createRouter, createElement } from './framework/index.js';

function HomePage() {
  return createElement('h1', {}, 'Home');
}

function AboutPage() {
  return createElement('h1', {}, 'About');
}

const router = createRouter({
  '/':       HomePage,
  '/about':  AboutPage,
  '*':       () => createElement('h1', {}, '404 Not found'),
});

router.mount(document.getElementById('app'));
```

### `router.navigate(path)`

Programmatically navigate from code (e.g. after a form submit):

```js
router.navigate('/about');
// URL becomes  http://localhost:3000/#/about
// About page renders automatically
```

### Links in HTML / vnodes

Just use `href="#/about"` in any anchor:

```js
createElement('a', { href: '#/about' }, 'Go to About')
```

---

## 5. Reactive Component — `component.js`

### Why it exists

`createComponent` is the glue between your **store** and your **view function**. It subscribes to the store and re-renders automatically when state changes, using the virtual DOM differ to only update what changed.

### `createComponent({ store, view })`

```js
import { createComponent, createStore, createElement } from './framework/index.js';

const store = createStore({ count: 0 });

function view(state) {
  return createElement('div', {},
    createElement('p', {}, `Count: ${state.count}`),
    createElement('button', {
      onClick: () => store.setState((s) => ({ count: s.count + 1 }))
    }, 'Increment')
  );
}

const app = createComponent({ store, view });
app.mount(document.getElementById('app'));
```

Every time `store.setState(...)` is called, `view` is called with the new state, and the DOM is patched.

---

## Complete minimal example

```html
<!-- index.html -->
<!DOCTYPE html>
<html>
  <body>
    <div id="app"></div>
    <script type="module" src="main.js"></script>
  </body>
</html>
```

```js
// main.js
import { createElement, createStore, createComponent } from './framework/index.js';

const store = createStore({ todos: [], input: '' });

function view(state) {
  return createElement('div', {},
    createElement('input', {
      value: state.input,
      onInput: (e) => store.setState({ input: e.target.value }),
      placeholder: 'Add todo...',
    }),
    createElement('button', {
      onClick: () => store.setState((s) => ({
        todos: [...s.todos, s.input],
        input: '',
      }))
    }, 'Add'),
    createElement('ul', {},
      ...state.todos.map((todo) =>
        createElement('li', {}, todo)
      )
    )
  );
}

const app = createComponent({ store, view });
app.mount(document.getElementById('app'));
```

---

## Why things work the way they do

| Concept | Reason |
|---|---|
| Virtual DOM objects | Describing UI as data separates "what to show" from "how to update the DOM", enabling efficient diffing |
| `on*` attrs for DOM events | Keeps event wiring co-located with the element — you never need to query the DOM yourself |
| Global event bus | Lets unrelated parts of the app communicate without prop-drilling or tight coupling |
| Store + subscribe | Centralised state with push notifications means the UI always reflects the truth, no manual syncing |
| Hash routing | Works on any file server without a catch-all server config; `#/path` changes don't trigger page reloads |
