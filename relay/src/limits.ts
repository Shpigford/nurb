// Beside the Worker rather than exported from it: workerd refuses to start a Worker
// whose entry exports anything but handlers and classes, and neither the tests nor a
// dry-run deploy notice.
export const DAY_BYTES = 1e9;
export const DAY_FRAMES = 500_000;
