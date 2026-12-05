import { SITE } from "./site";
import { THEME_STORAGE_KEY } from "./theme";

const SOURCE = `
var d = document.documentElement, theme = null;
try { theme = localStorage.getItem(STORAGE); } catch (e) {}
if (theme === "light" || theme === "dark") d.dataset.theme = theme;
function apply(node) { if (d.dataset.theme) node.content = COLORS[d.dataset.theme]; }
var observer = new MutationObserver(function (records) {
  for (var i = 0; i < records.length; i++) {
    for (var j = 0; j < records[i].addedNodes.length; j++) {
      var node = records[i].addedNodes[j];
      if (node.nodeType === 1 && node.matches("meta[name=theme-color]")) apply(node);
    }
  }
});
observer.observe(d, { childList: true, subtree: true });
document.addEventListener("DOMContentLoaded", function () {
  var metas = document.querySelectorAll("meta[name=theme-color]");
  for (var i = 0; i < metas.length; i++) apply(metas[i]);
  observer.disconnect();
});
`;

// Applies the saved theme and its browser colour before the first paint
export const BOOT_SCRIPT = `(function(STORAGE, COLORS){${SOURCE.replaceAll(/\s*\n\s*/g, "")}})(${[
  JSON.stringify(THEME_STORAGE_KEY),
  JSON.stringify(SITE.themeColor),
].join(",")})`;
