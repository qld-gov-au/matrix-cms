import xss from "xss";

// Same allowlist as qld-gov-au/qgds-squiz-component-service: xss defaults plus inline SVG.
const SVG_TAGS = {
  circle: ["cx", "cy", "r", "stroke", "stroke-width", "fill"],
  clipPath: [],
  defs: [],
  ellipse: ["cx", "cy", "rx", "ry", "style"],
  g: ["clip-path", "fill"],
  line: ["x1", "y1", "x2", "y2", "style"],
  path: ["d", "fill", "stroke", "stroke-width"],
  polygon: ["points", "style"],
  polyline: ["points", "style"],
  rect: ["width", "height", "fill"],
  svg: ["width", "height", "viewBox", "fill"],
};
const GLOBAL_ATTRIBUTES = ["class", "id", "role"];

const htmlFilter = new xss.FilterXSS({
  whiteList: Object.fromEntries(
    Object.entries({ ...xss.getDefaultWhiteList(), ...SVG_TAGS }).map(([tag, attributes]) => [
      tag,
      [...attributes, ...GLOBAL_ATTRIBUTES],
    ]),
  ),
  onIgnoreTagAttr(tag, name, value) {
    if (/^aria-[a-z]+$/.test(name)) {
      return `${name}="${xss.escapeAttrValue(value)}"`;
    }
  },
});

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

export function sanitizeHtml(content) {
  if (content === null || content === undefined) return "";
  return htmlFilter.process(String(content));
}

export function onDomReady(callback) {
  if (typeof document === "undefined") return;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", callback, { once: true });
  } else {
    callback();
  }
}
