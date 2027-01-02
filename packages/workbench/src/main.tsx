import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { startSelecting, startTheme } from "@nurb/ui"
import App from "./App"
import "./app.css"

startTheme()
startSelecting()

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>
)
