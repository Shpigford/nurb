// "Make something others have designed" on the home page. nurb.app's own list of public projects fills it, so nobody has
// to change this page for a new one, and one that's taken down is gone with the next visit. The section stays hidden
// until three are public, or when the list can't be reached.
export const LIST = '/api/v1/projects?front=1'; // our picks first, then the newest

/** Six fill two rows and three fill one, so no place is ever empty. */
export const shown = (projects) => {
  const whole = projects.filter((one) => one.picture && one.title);
  return whole.slice(0, whole.length < 6 ? 3 : 6);
};

const made = (tag, more, ...inside) => {
  const it = Object.assign(document.createElement(tag), more);
  it.append(...inside);
  return it;
};
// Names and titles are other people's words, so they only ever go in as text.
const tile = ({ address, title, made_with, by, picture, is_photo, system }) =>
  made('li', {},
    made('span', { className: is_photo ? 'pic photo' : 'pic' }, made('img', { loading: 'lazy', alt: '', src: picture })),
    made('h3', {}, made('a', { href: address, textContent: title })),
    ...(made_with ? [made('p', { textContent: made_with })] : []),
    // Whoever had the idea of a system comes before whoever started its page.
    made('p', { textContent: system?.invented ? `Invented by ${system.invented.by}` : `By ${by.shown || by.name}` }));

export async function fill(section) {
  const answer = await fetch(LIST);
  if (!answer.ok) return;
  const projects = shown((await answer.json()).projects);
  if (projects.length < 3) return;
  section.querySelector('ul').replaceChildren(...projects.map(tile));
  // A link to a place further down glides there first.
  for (let y = NaN; y !== scrollY;) { y = scrollY; await new Promise((go) => setTimeout(go, 150)); }
  // Then somebody who is there already keeps what they're looking at.
  const root = document.documentElement, below = section.nextElementSibling.getBoundingClientRect().top >= innerHeight, was = root.scrollHeight;
  root.style.overflowAnchor = 'none';
  section.hidden = false;
  if (!below) scrollBy({ top: root.scrollHeight - was, behavior: 'instant' });
  requestAnimationFrame(() => requestAnimationFrame(() => { root.style.overflowAnchor = ''; }));
}
