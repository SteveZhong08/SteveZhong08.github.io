import { writeFile } from "node:fs/promises";

const ratingsFile = new URL("./src/data/ratings.json", import.meta.url);

// This route exists only on the local Astro development server.
export default {
  name: "local-skill-ratings",
  hooks: {
    "astro:server:setup"({ server }) {
      server.middlewares.use("/__ratings", async (req, res) => {
        const host = req.headers.host ?? "";
        const loopback = ["::1", "127.0.0.1", "::ffff:127.0.0.1"];
        if (
          !loopback.includes(req.socket.remoteAddress) ||
          !/^(localhost|127\.0\.0\.1|\[::1\]):\d+$/.test(host) ||
          req.headers.origin !== "http://" + host ||
          req.method !== "POST" ||
          req.headers["content-type"] !== "application/json"
        ) {
          return res.writeHead(403).end();
        }
        let body = "";
        try {
          req.setEncoding("utf8");
          for await (const chunk of req) {
            body += chunk;
            if (body.length > 16384) return res.writeHead(413).end();
          }
          const values = JSON.parse(body);
          if (
            !values ||
            typeof values !== "object" ||
            Array.isArray(values) ||
            Object.entries(values).some(
              ([name, level]) =>
                !/^[A-Za-z0-9][A-Za-z0-9 &+.()/#-]{0,80}$/.test(name) ||
                typeof level !== "number" ||
                level < 1 ||
                level > 5 ||
                !Number.isInteger(level * 2),
            )
          )
            return res.writeHead(400).end();
          body = JSON.stringify(values, null, 2) + "\n";
        } catch {
          return res.writeHead(400).end();
        }
        try {
          await writeFile(ratingsFile, body);
          res.writeHead(204).end();
        } catch {
          res.writeHead(500).end();
        }
      });
    },
  },
};
