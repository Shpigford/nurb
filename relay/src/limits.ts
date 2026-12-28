// Beside the Worker rather than exported from it: workerd refuses to start a Worker
// whose entry exports anything but handlers and classes, and neither the tests nor a
// dry-run deploy notice.
export const DAY_BYTES = 1e9;
export const DAY_FRAMES = 500_000;
/** Alerts, for one room and for all of them together. */
export const ROOM_PUSHES = 100;
export const DAY_PUSHES = 50_000;
/** Reports about a reply: how many are taken in a day, and how long each is kept. */
export const DAY_REPORTS = 200;
export const REPORT_DAYS = 30;
/** The newest reports in one answer. A flood of long ones must not make the list too big to read. */
export const LIST_REPORTS = 200;
