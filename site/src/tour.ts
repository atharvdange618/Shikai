export function initProductTour() {
  const tabList = document.getElementById("tour-tabs");
  if (!tabList) return;

  const panels = document.querySelectorAll<HTMLElement>("#tour [data-tour-label]");
  if (panels.length === 0) return;

  const tabs = Array.from(panels, (panel, index) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = `${panel.id}-tab`;
    tab.textContent = panel.getAttribute("data-tour-label");
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    tab.addEventListener("click", () => select(index));
    tab.addEventListener("focus", () => select(index));
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    panel.tabIndex = 0;
    return tab;
  });
  let selected = 0;

  function select(index: number) {
    selected = index;
    tabs.forEach((tab, position) => {
      const active = position === index;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      panels.item(position).hidden = !active;
    });
  }

  tabList.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    let next = selected;
    switch (event.key) {
      case "ArrowLeft":
        next = (selected - 1 + tabs.length) % tabs.length;
        break;
      case "ArrowRight":
        next = (selected + 1) % tabs.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = tabs.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    tabs[next]?.focus({ preventScroll: true });
  });

  select(0);
  tabList.append(...tabs);
  tabList.hidden = false;
}
