// The one list, shared with nurb.app/can-do and checked against the guides by the engine's tests.
import list from "../../site/can-do.json";
import electronics from "./canDoElectronics.json";
import type { CanDoList } from "./canDo";

// nurb.app shows its list as soon as it is on main, so what comes with the next release waits in a file of the app.
// The website change that follows the release moves it into the one list, and this goes.
export const canDo: CanDoList = {
  sections: list.sections.flatMap((section) => (section.id === "make" ? [electronics.section, section] : [section])),
  items: [...list.items, ...electronics.items],
};
