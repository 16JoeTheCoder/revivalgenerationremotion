// Local lyric timing editor. `node scripts/sync/server.mjs` -> http://127.0.0.1:3124
import { execSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const PORT = Number(process.env.PORT) || 3124;
const words = path.join(root, "src/words.json");
const backups = path.join(root, "out/sync/backups");
const songWav = path.join(root, "out/sync/song.wav");
const vocals = path.join(root, "out/stems/htdemucs/song/vocals.wav");

fs.mkdirSync(backups, { recursive: true });
// WAV seeks exactly; MP3 seeking in a browser can be off by a few hundred ms.
if (!fs.existsSync(songWav)) {
  // Remotion's bundled ffmpeg, so nothing is needed on PATH.
  execSync("npx remotion ffmpeg -v error -i public/song.mp3 out/sync/song.wav", { cwd: root });
}

// Same layout as scripts/align.py: one word per row.
const format = (lines) =>
  "[\n" +
  lines
    .map((l) => {
      const ws = l.words.map((w) => "    " + JSON.stringify(w)).join(",\n");
      return `  {"line": ${l.line}, "text": ${JSON.stringify(l.text)}, "words": [\n${ws}\n  ]}`;
    })
    .join(",\n") +
  "\n]\n";

const valid = (lines) =>
  Array.isArray(lines) &&
  lines.length > 0 &&
  lines.every(
    (l) =>
      typeof l.text === "string" &&
      l.words?.length > 0 &&
      l.words.every((w) => typeof w.w === "string" && w.start >= 0 && w.end >= w.start),
  );

const send = (req, res, file, type) => {
  if (!fs.existsSync(file)) return res.writeHead(404).end();
  const size = fs.statSync(file).size;
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? "");
  const from = m?.[1] ? Number(m[1]) : 0;
  const to = m?.[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  res.writeHead(m ? 206 : 200, {
    "Content-Type": type,
    "Content-Length": to - from + 1,
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-store",
    ...(m ? { "Content-Range": `bytes ${from}-${to}/${size}` } : {}),
  });
  fs.createReadStream(file, { start: from, end: to }).pipe(res);
};

http
  .createServer((req, res) => {
    // Refuse requests addressed to any other host name (DNS rebinding).
    if (!/^(127\.0\.0\.1|localhost):\d+$/.test(req.headers.host ?? "")) return res.writeHead(403).end();
    const url = req.url.split("?")[0];
    if (req.method === "POST" && url === "/words") {
      if (req.headers["content-type"] !== "application/json") return res.writeHead(415).end();
      const chunks = [];
      req.on("data", (c) => chunks.push(c));
      req.on("end", () => {
        try {
          const lines = JSON.parse(Buffer.concat(chunks).toString("utf8"));
          if (!valid(lines)) throw new Error("invalid timings");
          const stamp = new Date().toISOString().replace(/[:.]/g, "-");
          fs.copyFileSync(words, path.join(backups, `words-${stamp}.json`));
          fs.writeFileSync(words, format(lines));
          res.writeHead(200).end("ok");
        } catch (e) {
          res.writeHead(400).end(String(e.message));
        }
      });
      return;
    }
    if (url === "/") return send(req, res, path.join(here, "index.html"), "text/html; charset=utf-8");
    if (url === "/words") return send(req, res, words, "application/json; charset=utf-8");
    if (url === "/song.wav") return send(req, res, songWav, "audio/wav");
    if (url === "/vocals.wav") return send(req, res, vocals, "audio/wav");
    res.writeHead(404).end();
  })
  .listen(PORT, "127.0.0.1", () => console.log(`Lyric sync: http://127.0.0.1:${PORT}`));
