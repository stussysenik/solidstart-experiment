import { mount, StartClient } from "@solidjs/start/client";

const root = document.getElementById("app");
if (!root) throw new Error("missing #app root element");
mount(() => <StartClient />, root);
