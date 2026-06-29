// /framework/dom.js

export function createElement(tag, attrs = {}, ...children) {

  // function is treated as a component, called with all attributes + children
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
        : { tag: "#text", value: String(child ?? "") } //if not object, convert it to text vnode
    ),
  };
}

export function createDOMNode(vnode) {
  // Text node
  if (vnode.tag === "#text") {
    const node = document.createTextNode(vnode.value);
    vnode._el = node; //a refrence that points vnode to its corresponding DOM node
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

export function render(vnode, container) {
  container.innerHTML = ""; //clears the container for a fresh render
  const node = createDOMNode(vnode);
  container.appendChild(node);
  return node;
}


export function patch(domNode, oldVnode, newVnode) {
  if (oldVnode === newVnode) return domNode;

  // Text nodes
  if (oldVnode.tag === "#text" && newVnode.tag === "#text") {
    if (oldVnode.value !== newVnode.value) {
      domNode.nodeValue = newVnode.value;
    }
    newVnode._el = domNode;
    return domNode;
  }

  if (oldVnode.tag !== newVnode.tag) {
    const newNode = createDOMNode(newVnode);
    domNode.parentNode && domNode.parentNode.replaceChild(newNode, domNode);
    return newNode;
  }

  // Same tag -> update attrs and recurse into children
  newVnode._el = domNode;
  patchAttrs(domNode, oldVnode.attrs || {}, newVnode.attrs || {});
  patchChildren(domNode, oldVnode.children || [], newVnode.children || []);

  return domNode;
}

function patchChildren(domNode, oldChildren, newChildren) {
  // Checks if any child has a key, to use keyed diffing. Otherwise, fall back to index-based patching
  const hasKeys = newChildren.some((c) => c.key != null) ||
                  oldChildren.some((c) => c.key != null);

  // no keys are present = index
  if (!hasKeys) {
    patchChildrenByIndex(domNode, oldChildren, newChildren);
    return;
  }

  // Map old keyed children: key -> { vnode, domNode }
  // For each old child with a key, store an object containing the vnode and its associated DOM node.
  const oldByKey = new Map();
  oldChildren.forEach((child, i) => {
    if (child.key != null) {
      oldByKey.set(child.key, { vnode: child, domNode: domNode.childNodes[i] });
    }
  });

  const usedOldNodes = new Set(); //tracks DOM nodes reused during diffing to avoid removing them later
  let referenceNode = domNode.firstChild;

  newChildren.forEach((newChild) => {
    let resultNode;

    if (newChild.key != null && oldByKey.has(newChild.key)) {
      const { vnode: oldChild, domNode: existingNode } = oldByKey.get(newChild.key);
      resultNode = patch(existingNode, oldChild, newChild);
      usedOldNodes.add(existingNode);
    } else {
      // No matching key - this is a new item.
      resultNode = createDOMNode(newChild);
    }

    if (resultNode !== referenceNode) {
      domNode.insertBefore(resultNode, referenceNode);
    } else {
      referenceNode = referenceNode.nextSibling; //if it is at the correct position, move referenceNode forward.
    }
  });

  // Remove old DOM nodes that weren't reused
  oldByKey.forEach(({ domNode: oldNode }) => {
    if (!usedOldNodes.has(oldNode) && oldNode.parentNode === domNode) {
      domNode.removeChild(oldNode);
    }
  });
}


function patchChildrenByIndex(domNode, oldChildren, newChildren) {
  const max = Math.max(oldChildren.length, newChildren.length);

  for (let i = 0; i < max; i++) {
    const oldChild = oldChildren[i];
    const newChild = newChildren[i];

    if (!oldChild) { //new child was added
      domNode.appendChild(createDOMNode(newChild));
    } else if (!newChild) { //old child was removed
      domNode.removeChild(domNode.childNodes[i]);
    } else {
      patch(domNode.childNodes[i], oldChild, newChild);
    }
  }
}

// attribute helpers

function setAttrs(el, attrs) {
  Object.entries(attrs).forEach(([key, value]) => { //// converts the attrs object into an array of [key, value] pairs.
    applyAttr(el, key, value);
  });
}

function patchAttrs(el, oldAttrs, newAttrs) {
  // remove attrs that are gone
  Object.keys(oldAttrs).forEach((key) => {
    if (!(key in newAttrs)) removeAttr(el, key, oldAttrs[key]);
  });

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

  // skip setting anything for "key" because it's used only for internal tracking, not actual DOM attributes.
  if (key === "key") {
    return;
  }

  // For form-related properties, set the property directly
  if (key === "checked" || key === "value" || key === "disabled" || key === "selected") {
    el[key] = value;
    if (typeof value === "boolean") {
      if (value) el.setAttribute(key, "");
      else el.removeAttribute(key);
    }
    return;
  }

  if (typeof value === "boolean") {
    if (value) el.setAttribute(key, "");
    else el.removeAttribute(key);
    return;
  }

  // sets the actual class attribute in the DOM.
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