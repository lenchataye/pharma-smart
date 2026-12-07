const fs = require("fs");
const { spawn } = require("child_process");
const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const dir = process.env.TEMP + "\\pshero_" + Date.now();
fs.mkdirSync(dir, { recursive: true });
const args = [
  "--headless=new",
  "--disable-gpu",
  "--no-first-run",
  "--no-default-browser-check",
  "--window-size=1366,900",
  "--remote-debugging-port=9223",
  "--user-data-dir=" + dir,
  "about:blank",
];
const p = spawn(chrome, args, { stdio: ["ignore", "pipe", "pipe"] });
let out = "";
p.stdout.on("data", (d) => (out += d.toString()));
p.stderr.on("data", (d) => (out += d.toString()));
setTimeout(() => {
  console.log(out.slice(0, 400));
  p.kill();
  process.exit(0);
}, 3000);
