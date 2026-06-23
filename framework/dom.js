// /framework/dom.js
/**
 * dom.js — Virtual DOM core
 *
 * createElement: builds a lightweight JS object describing a DOM node
 * render:        turns that object into real DOM nodes
 * patch:         diffs old vs new vnode trees and updates only what changed
 */

export function createElement(tag, attrs = {}, ...children) {
  // Support component functions: createElement(MyComponent, { foo: 'bar' })
  if (typeof tag === "function") {
    return tag({ ...attrs, children: children.flat() });
  }

  return {
    tag,
    attrs: attrs || {},
    key: attrs && attrs.key != null ? String(attrs.key) : null,
    children: children.flat().map((child) =>
      // Raw strings / numbers become text vnodes
      typeof child === "object" && child !== null
        ? child
        : { tag: "#text", value: String(child ?? "") }
    ),
  };
}

export function createDOMNode(vnode) {
  // Text node
  if (vnode.tag === "#text") {
    const node = document.createTextNode(vnode.value);
    vnode._el = node;
    return node;
  }

  const el = document.createElement(vnode.tag);

  // Attributes & event listeners
  setAttrs(el, vnode.attrs || {});

  // Children
  (vnode.children || []).forEach((child) => {
    el.appendChild(createDOMNode(child));
  });

  // Keep a reference so patch() can find this node later
  vnode._el = el;
  return el;
}

/**
 * Mounts a vnode into a real container element, replacing its contents.
 */
export function render(vnode, container) {
  container.innerHTML = "";
  const node = createDOMNode(vnode);
  container.appendChild(node);
  return node;
}

// ─── Patching (diffing) ────────────────────────────────────────────────────

export function patch(domNode, oldVnode, newVnode) {
  // Nothing to do
  if (oldVnode === newVnode) return domNode;

  // Text nodes
  if (oldVnode.tag === "#text" && newVnode.tag === "#text") {
    if (oldVnode.value !== newVnode.value) {
      domNode.nodeValue = newVnode.value;
    }
    newVnode._el = domNode;
    return domNode;
  }

  // Different tag types → replace entirely
  if (oldVnode.tag !== newVnode.tag) {
    const newNode = createDOMNode(newVnode);
    domNode.parentNode && domNode.parentNode.replaceChild(newNode, domNode);
    return newNode;
  }

  // Same tag → update attrs and recurse into children
  newVnode._el = domNode;
  patchAttrs(domNode, oldVnode.attrs || {}, newVnode.attrs || {});
  patchChildren(domNode, oldVnode.children || [], newVnode.children || []);

  return domNode;
}

/**
 * Reconciles a list of children using keys when present.
 *
 * Strategy:
 * 1. Build a lookup of old keyed children by key.
 * 2. Walk the new children in order. For each:
 *    - If it has a key and a matching old node exists, MOVE/PATCH that
 *      existing DOM node into the correct position (preserves identity —
 *      this is what keeps checkbox .checked state attached to the right todo).
 *    - If no match, create a brand new DOM node.
 * 3. Remove any old DOM nodes whose keys are no longer present.
 *
 * Unkeyed children (no `key` attr) fall back to index-based matching,
 * same as before — keys are opt-in but required for any reorderable list.
 */
function patchChildren(domNode, oldChildren, newChildren) {
  const hasKeys = newChildren.some((c) => c.key != null) ||
                  oldChildren.some((c) => c.key != null);

  if (!hasKeys) {
    patchChildrenByIndex(domNode, oldChildren, newChildren);
    return;
  }

  // Map old keyed children: key -> { vnode, domNode }
  const oldByKey = new Map();
  oldChildren.forEach((child, i) => {
    if (child.key != null) {
      oldByKey.set(child.key, { vnode: child, domNode: domNode.childNodes[i] });
    }
  });

  const usedOldNodes = new Set();
  let referenceNode = domNode.firstChild;

  newChildren.forEach((newChild) => {
    let resultNode;

    if (newChild.key != null && oldByKey.has(newChild.key)) {
      // Found an existing DOM node for this key — patch it in place,
      // preserving its identity (and therefore its live properties).
      const { vnode: oldChild, domNode: existingNode } = oldByKey.get(newChild.key);
      resultNode = patch(existingNode, oldChild, newChild);
      usedOldNodes.add(existingNode);
    } else {
      // No matching key — this is a genuinely new item.
      resultNode = createDOMNode(newChild);
    }

    // Ensure correct order: if resultNode isn't already at the cursor
    // position, move it there. insertBefore on an existing node MOVES it.
    if (resultNode !== referenceNode) {
      domNode.insertBefore(resultNode, referenceNode);
    } else {
      referenceNode = referenceNode.nextSibling;
    }
  });

  // Remove old DOM nodes that weren't reused (their key no longer exists).
  oldByKey.forEach(({ domNode: oldNode }) => {
    if (!usedOldNodes.has(oldNode) && oldNode.parentNode === domNode) {
      domNode.removeChild(oldNode);
    }
  });
}

/**
 * Original index-based matching, used only when no children in the list
 * declare a `key`. Fine for static/non-reorderable content.
 */
function patchChildrenByIndex(domNode, oldChildren, newChildren) {
  const max = Math.max(oldChildren.length, newChildren.length);

  for (let i = 0; i < max; i++) {
    const oldChild = oldChildren[i];
    const newChild = newChildren[i];

    if (!oldChild) {
      domNode.appendChild(createDOMNode(newChild));
    } else if (!newChild) {
      domNode.removeChild(domNode.childNodes[i]);
    } else {
      patch(domNode.childNodes[i], oldChild, newChild);
    }
  }
}

// ─── Attribute helpers ────────────────────────────────────────────────────

function setAttrs(el, attrs) {
  Object.entries(attrs).forEach(([key, value]) => {
    applyAttr(el, key, value);
  });
}

function patchAttrs(el, oldAttrs, newAttrs) {
  // Remove attrs that are gone
  Object.keys(oldAttrs).forEach((key) => {
    if (!(key in newAttrs)) removeAttr(el, key, oldAttrs[key]);
  });
  // Add / update
  Object.entries(newAttrs).forEach(([key, value]) => {
    if (oldAttrs[key] !== value) applyAttr(el, key, value, oldAttrs[key]);
  });
}

function applyAttr(el, key, value, oldValue) {
  if (key === "style" && typeof value === "object") {
    Object.assign(el.style, value);
    return;
  }

  // Event listeners: onClick → click
  if (key.startsWith("on") && typeof value === "function") {
    const event = key.slice(2).toLowerCase();
    if (oldValue) el.removeEventListener(event, oldValue);
    el.addEventListener(event, value);
    return;
  }

  // "key" is reconciliation metadata only — never touch the real DOM with it
  if (key === "key") {
    return;
  }

  // Form-control LIVE PROPERTIES must be set as properties, not attributes.
  // Once a checkbox/input has been touched, the browser renders from the
  // property (el.checked / el.value), not from the HTML attribute — so
  // setAttribute('checked', ...) silently stops affecting what's on screen.
  if (key === "checked" || key === "value" || key === "disabled" || key === "selected") {
    el[key] = value;
    if (typeof value === "boolean") {
      if (value) el.setAttribute(key, "");
      else el.removeAttribute(key);
    }
    return;
  }

  // Other boolean attrs
  if (typeof value === "boolean") {
    if (value) el.setAttribute(key, "");
    else el.removeAttribute(key);
    return;
  }

  // className convenience
  if (key === "className") {
    el.setAttribute("class", value);
    return;
  }

  if (value == null) {
    el.removeAttribute(key);
  } else {
    el.setAttribute(key, value);
  }
}

function removeAttr(el, key, oldValue) {
  if (key.startsWith("on") && typeof oldValue === "function") {
    el.removeEventListener(key.slice(2).toLowerCase(), oldValue);
    return;
  }
  if (key === "checked" || key === "value" || key === "disabled" || key === "selected") {
    el[key] = key === "value" ? "" : false;
    el.removeAttribute(key);
    return;
  }
  el.removeAttribute(key === "className" ? "class" : key);
}