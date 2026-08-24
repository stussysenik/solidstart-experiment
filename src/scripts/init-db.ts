import { ensureSchema } from "../lib/db/init";

ensureSchema()
  .then(() => {
    console.log("✓ schema ready");
    process.exit(0);
  })
  .catch((e) => {
    console.error("schema init failed:", e);
    process.exit(1);
  });
