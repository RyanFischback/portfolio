import {cpSync, rmSync, readFileSync} from "node:fs";
const source = new URL("../public/", import.meta.url);
const publish = new URL("../build/", import.meta.url);
for (const asset of [
  "index.html",
  "404.html",
  "localizecare.html",
  "images/share.jpg",
  "images/night.webp"
]) {
  readFileSync(new URL(asset, source));
}
rmSync(publish, {recursive: true, force: true});
cpSync(source, publish, {recursive: true});
