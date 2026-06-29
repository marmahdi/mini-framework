// /framework/router.js

// routes maps URL patterns to components (functions that render content)
export function createRouter(routes = {}) {
  let container = null; // where the router will put the content (a DOM element)
  let currentPath = null; // keeps track of the last URL path processed

   // returns the current hash path
  function getPath() {
    return window.location.hash.slice(1) || "/";
  }

  // updating what's shown based on the current URL
  function resolve() {
    if (!container) return;

    const path = getPath();

    // exact match first, then try prefix matching for dynamic segments
    let component = routes[path];

    if (!component) {
      // try to find a matching route with params like /user/:id
      for (const [pattern, comp] of Object.entries(routes)) {
        const params = matchRoute(pattern, path);
        if (params !== null) {
          component = comp;
          break;
        }
      }
    }

    // if still no match, use a special route "*" for fallback
    if (!component) {
      component = routes["*"] || (() => ({ tag: "p", attrs: {}, children: [{ tag: "#text", value: "404 — Page not found" }] }));
    }

    const vnode = component({ path: getPath() }); // this returns a vnode 

    import("./dom.js").then(({ render }) => {
      if (currentPath !== path) {
        currentPath = path;
      }
      render(vnode, container);
    });
  }

  // mtches a route pattern like '/user/:id' against an actual path.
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

  // listen to browser back/forward and hash changes
  window.addEventListener("hashchange", resolve);
  window.addEventListener("popstate", resolve);

  return {
    // attaches the router to a DOM container and does the first render.
    mount(el) {
      container = el;
      resolve();
    },

    // navigates to a new path.
    navigate(path) {
      window.location.hash = path;
    },

    getCurrentPath: getPath,
  };
}
