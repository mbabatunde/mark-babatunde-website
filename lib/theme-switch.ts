type Theme = "light" | "dark"

/**
 * Switches the theme with a short cross-fade of the whole page. The new
 * theme's class goes on <html> inside the view transition, so the browser
 * captures both looks; next-themes then catches up and saves the choice.
 * Without view transitions, or with reduced motion, it switches at once.
 */
export function switchTheme(next: Theme, setTheme: (theme: string) => void) {
  const root = document.documentElement
  const apply = () => {
    root.classList.remove("light", "dark")
    root.classList.add(next)
    root.style.colorScheme = next
    setTheme(next)
  }
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply()
  // Marks this transition as a theme change, so globals.css fades everything
  // together instead of running the page-change choreography.
  root.dataset.themeSwitch = ""
  const transition = document.startViewTransition(apply)
  transition.finished.finally(() => delete root.dataset.themeSwitch)
}
