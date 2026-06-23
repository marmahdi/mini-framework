// /framework/router.js
/**
 * router.js — Routing System
 *
 * Hash-based router (#/path) so it works with any static file server
 * without needing server-side configuration.
 *
 * Usage:
 *   import { createRouter } from './router.js';
 *
 *   const router = createRouter({
 *     '/':      HomeComponent,
 *     '/about': AboutComponent,
 *   });
 *
 *   router.mount(document.getElementById('app'));
 *
 *   // Programmatic navigation:
 *   router.navigate('/about');
 */

export function createRouter(routes = {}) {
  let container = null;
  let currentPath = null;

  /**
   * Returns the current hash path, defaulting to '/'.
   */
  function getPath() {
    return window.location.hash.slice(1) || "/";
  }

  /**
   * Renders the matching route component into the container.
   */
  function resolve() {
    if (!container) return;

    const path = getPath();

    // Exact match first, then try prefix matching for dynamic segments
    let component = routes[path];

    if (!component) {
      // Try to find a matching route with params like /user/:id
      for (const [pattern, comp] of Object.entries(routes)) {
        const params = matchRoute(pattern, path);
        if (params !== null) {
          component = comp;
          break;
        }
      }
    }

    if (!component) {
      component = routes["*"] || (() => ({ tag: "p", attrs: {}, children: [{ tag: "#text", value: "404 — Page not found" }] }));
    }

    // Lazy import: component can be a function returning a vnode,
    // or an async function returning a vnode.
    const vnode = component({ path: getPath() });

    // Use dynamic import from dom.js to avoid circular deps at top level
    import("./dom.js").then(({ render }) => {
      if (currentPath !== path) {
        currentPath = path;
      }
      render(vnode, container);
    });
  }

  /**
   * Matches a route pattern like '/user/:id' against an actual path.
   * Returns a params object or null if no match.
   */
  function matchRoute(pattern, path) {
    const patternParts = pattern.split("/");
    const pathParts = path.split("/");

    if (patternParts.length !== pathParts.length) return null;

    const params = {};
    for (let i = 0; i < patternParts.length; i++) {
      if (patternParts[i].startsWith(":")) {
        params[patternParts[i].slice(1)] = pathParts[i];
      } else if (patternParts[i] !== pathParts[i]) {
        return null;
      }
    }
    return params;
  }

  // Listen to browser back/forward and hash changes
  window.addEventListener("hashchange", resolve);
  window.addEventListener("popstate", resolve);

  return {
    /**
     * Attaches the router to a DOM container and does the first render.
     */
    mount(el) {
      container = el;
      resolve();
    },

    /**
     * Navigates to a new path.
     * @param {string} path - e.g. '/about'
     */
    navigate(path) {
      window.location.hash = path;
    },

    /**
     * Returns the current path.
     */
    getCurrentPath: getPath,
  };
}
