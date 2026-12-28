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
/** Things somebody made: how many a computer has, and how many sentences each can say. */
export const THINGS = 10;
export const THING_SAYS = 20;
/** Sentences sent in a day: for a thing, and alerts for all things of one room and of all rooms together. None of it comes off the alerts above. */
export const THING_WORDS = 20;
export const ROOM_THING_PUSHES = 100;
export const DAY_THING_PUSHES = 50_000;
/** Alerts about silence, for one room and for all of them. Sentences can't use these up, and what is over waits for the next day. */
export const ROOM_QUIET_PUSHES = 100;
export const DAY_QUIET_PUSHES = 500_000;
/** Test messages, for one room and for all of them. */
export const ROOM_TESTS = 20;
export const DAY_TESTS = 50_000;
/** How often a board says it is there, how long it is silent before its phones hear of it, and when it is forgotten. */
export const THING_EVERY = 36e5;
export const THING_QUIET = 3 * THING_EVERY;
/** A test only goes out for a thing heard from this lately, so one that arrives shows the whole way works. */
export const THING_LATELY = 10 * 60_000;
export const THING_IDLE = 180 * 864e5;
