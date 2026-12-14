// Gere a versão portátil com node build.mjs
import { readFileSync, writeFileSync } from "node:fs";
const read = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const data = (name, mime) =>
  "data:" +
  mime +
  ";base64," +
  readFileSync(new URL(name, import.meta.url)).toString("base64");
const html = read("index.html")
  .replace(
    /<link[^>]*style.css[^>]*>/,
    () =>
      "<style>" +
      read("style.css")
        .replace("poppins.woff2", data("poppins.woff2", "font/woff2"))
        .replace(
          /url\(["']?font.woff2["']?\)/,
          "url(" + data("font.woff2", "font/woff2") + ")",
        ) +
      "</style>",
  )
  .replace(
    /<script src="([^"]+)"><\/script>/g,
    (_, name) =>
      "<script>" +
      read(name)
        .replace("zayon.webp", data("zayon.webp", "image/webp"))
        .replaceAll("</script", "<\\/script") +
      "</script>",
  );
writeFileSync(
  new URL("../../Zayon.html", import.meta.url),
  html +
    "<!--\n" +
    [
      read("LICENSE-poppins"),
      read("LICENSE-font"),
      read("LICENSE-lucide"),
    ].join("\n") +
    "\n-->",
);
