import path from "node:path";
import { fileURLToPath } from "node:url";
import { application } from "./http/app.js";

export { application } from "./http/app.js";

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  application().listen(5082, "127.0.0.1", () =>
    console.log("Workflow example: http://127.0.0.1:5082"),
  );
}
