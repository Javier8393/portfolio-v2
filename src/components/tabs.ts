// Navegación con activación automática para listas horizontales de pestañas.
export function bindTabs(tabs: HTMLButtonElement[], select: (index: number) => void) {
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(i));
    tab.addEventListener("keydown", event => {
      let next: number;
      switch (event.key) {
        case "ArrowLeft": next = (i + tabs.length - 1) % tabs.length; break;
        case "ArrowRight": next = (i + 1) % tabs.length; break;
        case "Home": next = 0; break;
        case "End": next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      select(next);
      tabs[next].focus();
    });
  });
}
