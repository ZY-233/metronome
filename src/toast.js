let container = null;

function getContainer() {
  if (!container) {
    container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.style.cssText =
        "position:fixed;bottom:20px;right:20px;z-index:9999;display:flex;flex-direction:column;gap:8px;";
      document.body.appendChild(container);
    }
  }
  return container;
}

export function showToast(message, duration = 3000) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;

  const c = getContainer();
  c.appendChild(el);

  setTimeout(() => {
    el.addEventListener(
      "animationend",
      () => el.remove(),
      { once: true }
    );
    el.classList.add("toast-out");
  }, duration);
}
