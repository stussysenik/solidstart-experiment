import { createHandler, StartServer } from "@solidjs/start/server";
import { ensureSchema } from "./lib/db/init";

// Ensure schema exists before first request (idempotent). No-op if already present.
ensureSchema().catch((e) => console.error("[solidgen] schema init failed:", e));

export default createHandler(() => (
  <StartServer
    document={({ assets, children, scripts }) => (
      <html lang="en" class="dark">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>SolidGen — AI App Spawner</title>
          <meta
            name="description"
            content="Spawn functional internal tools from a prompt. Real-time, data-oriented, chargeable."
          />
          {assets}
        </head>
        <body class="bg-neutral-950 text-neutral-100 antialiased">
          <div id="app">{children}</div>
          {scripts}
        </body>
      </html>
    )}
  />
));
