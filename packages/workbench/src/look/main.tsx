import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { startTheme } from "@nurb/ui"
import { Look } from "./Look"
import { readLink } from "./channel"
import "./look.css"

startTheme()

// A test on this computer brings its own relay. Anywhere else the address has no say in
// where the page connects, and the page's headers allow the one relay only.
const local = ["localhost", "127.0.0.1"].includes(location.hostname)
const relay = (local && new URLSearchParams(location.search).get("relay")) || "wss://relay.nurb.app"

// A second link opened in the same tab changes only what follows the #.
window.addEventListener("hashchange", () => location.reload())

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <Look link={readLink(location.hash)} relay={relay} />
  </StrictMode>
)
