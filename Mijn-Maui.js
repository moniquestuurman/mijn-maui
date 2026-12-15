
const url = "https://raw.githubusercontent.com/moniquestuurman/mijn-maui/main/Mijn-Maui-app.js";

const req = new Request(url);
const script = await req.loadString();

if (!script || script.length < 1000) {
  throw new Error("Mijn Maui kon niet worden geladen.");
}

eval("(async () => {\n" + script + "\n})()");
