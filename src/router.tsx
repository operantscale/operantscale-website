import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // On a first load the server's inline script has already set the scroll position. The router
  // would set it again once the app starts, undoing any scrolling done in the meantime. Links
  // to a section keep that second pass: the browser's own jump can miss on a busy device.
  let starting = typeof window !== "undefined";

  const router = createRouter({
    routeTree,
    scrollRestoration: ({ location }) => !starting || location.hash !== "",
    defaultPreloadStaleTime: 0,
    // Cross-fade between pages; jumps to a section on the same page scroll without it.
    defaultViewTransition: {
      types: ({ pathChanged }) => (pathChanged ? ["page"] : false),
    },
  });

  router.subscribe("onRendered", () => {
    starting = false;
  });

  return router;
};
