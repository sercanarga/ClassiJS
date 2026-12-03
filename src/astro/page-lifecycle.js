const mountedControllers = new WeakSet();

export function mountPageController(initialize) {
  if (mountedControllers.has(initialize)) return;
  mountedControllers.add(initialize);

  let cleanup;
  const mount = () => {
    cleanup ??= initialize();
  };
  const unmount = () => {
    cleanup?.();
    cleanup = undefined;
  };

  mount();
  document.addEventListener("astro:before-swap", unmount);
  document.addEventListener("astro:page-load", mount);
}
