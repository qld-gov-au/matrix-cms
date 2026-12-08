export function formatDate(date) {
  return new Intl.DateTimeFormat("en-AU", { dateStyle: "long" }).format(date);
}

const HTML_ENTITIES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#039;",
};

export function xssSafeContent(content) {
  if (content === null || content === undefined) return "";
  return String(content).replace(/[&<>"']/g, (character) => HTML_ENTITIES[character]);
}

export function onDomReady(callback) {
  if (typeof document === "undefined") return;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", callback, { once: true });
  } else {
    callback();
  }
}
