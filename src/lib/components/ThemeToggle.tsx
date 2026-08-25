import { createEffect, createSignal, onMount } from "solid-js";

/**
 * Light/dark toggle. Persists choice to localStorage as `solidgen-theme`
 * and reflects it on <html data-theme>. Defaults to light.
 */
export function ThemeToggle() {
  const [theme, setTheme] = createSignal<"light" | "dark">("light");

  onMount(() => {
    const current = (document.documentElement.getAttribute("data-theme") as "light" | "dark") ?? "light";
    setTheme(current);
  });

  createEffect(() => {
    const t = theme();
    document.documentElement.setAttribute("data-theme", t);
    try {
      localStorage.setItem("solidgen-theme", t);
    } catch {
      /* storage unavailable */
    }
  });

  const flip = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  return (
    <button type="button" class="theme-toggle" onClick={flip} aria-label="Toggle theme">
      <span>{theme() === "light" ? "☀" : "☾"}</span>
      <span>{theme() === "light" ? "light" : "dark"}</span>
    </button>
  );
}
