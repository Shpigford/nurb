// HTMLFormElement.requestSubmit arrived in Safari 16, and the app runs on the
// system WebKit, so an older macOS lacks it. A bubbling, cancelable submit
// event reaches React's onSubmit the same way.
export function submitForm(form: HTMLFormElement | null | undefined) {
  form?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
}
