// What every page shares: the menu on a small screen, and the link a phone sends along.
const menu = document.getElementById('menu');
menu?.addEventListener('click', (e) => {
  if (e.target.closest('a') && menu.matches(':popover-open')) menu.hidePopover();
});

// A link from another page, like Download on somebody's project, goes to its place without gliding there: Safari stops
// halfway. Not on a reload, when the browser brings back where somebody was.
if (location.hash && performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
  addEventListener('load', () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
}

// The screw in the footer can be tossed. It lands where it was, because there's nowhere it belongs.
const left = document.querySelector('.left-over');
if (left) {
  const screw = left.querySelector('picture'), words = left.lastChild, said = words.data;
  const toss = Object.assign(document.createElement('button'), { type: 'button', title: 'Toss the screw' });
  toss.setAttribute('aria-label', 'Toss the leftover screw');
  screw.querySelector('img').alt = '';
  screw.before(toss);
  toss.append(screw);
  left.setAttribute('aria-live', 'polite');
  toss.addEventListener('click', () => {
    words.data = words.data === said ? 'Keep it. It fits something.' : said;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    screw.getAnimations().forEach((one) => one.cancel());
    screw.animate([
      { transform: 'none', easing: 'cubic-bezier(.2, .6, .4, 1)' },
      { transform: 'translateY(-34px) rotate(200deg)', easing: 'cubic-bezier(.6, 0, .8, .4)' },
      { transform: 'rotate(360deg)', easing: 'ease-out' },
      { transform: 'translateY(-3px) rotate(360deg)', easing: 'ease-in' },
      { transform: 'rotate(360deg)' },
    ].map((frame, i) => ({ ...frame, offset: [0, .42, .8, .9, 1][i] })), 620);
  });
}

for (const send of document.querySelectorAll('.send')) {
  const label = send.textContent;
  send.addEventListener('click', async (e) => {
    // Without either of these the link stays what it is without scripts: an email to yourself.
    if (!navigator.share && !navigator.clipboard) return;
    e.preventDefault();
    const url = send.dataset.url ?? document.querySelector('link[rel=canonical]').href;
    try {
      if (navigator.share) return await navigator.share({ title: 'nurb', url });
      await navigator.clipboard.writeText(url);
      send.textContent = 'Link copied. Open it on your computer.';
      setTimeout(() => { send.textContent = label; }, 4000);
    } catch (error) {
      if (error.name !== 'AbortError') location.href = send.href;
    }
  });
  send.setAttribute('aria-live', 'polite');
}

// A browser may show a download only as a small arrow, so the page says what comes next, in place of what it said to get here.
for (const get of document.querySelectorAll('.big-btn[href*="/latest/download/"]')) {
  const line = get.closest('.words')?.querySelector('.price') ?? get.closest('.ask')?.querySelector('.lead');
  if (!line) continue;
  line.setAttribute('role', 'status');
  get.addEventListener('click', () => {
    // An AppImage has to be allowed to run first.
    const open = get.classList.contains('on-linux') ? '<a class="link" href="/linux">Here’s how to open it on Linux.</a>' : 'Open the file when it’s there.';
    line.innerHTML = `Your browser is getting nurb now. ${open} Until then, think of the first thing you’ll make.`;
  });
}

// Each clip plays once when it comes into view and stops on its last frame, where a button
// plays it again. With reduced motion it waits for that button from the start.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
for (const clip of document.querySelectorAll('.clip video')) {
  const play = Object.assign(document.createElement('button'), { type: 'button', className: 'btn ink sm play', textContent: 'Play', hidden: !still });
  clip.after(play);
  clip.addEventListener('ended', () => { play.textContent = 'Play again'; play.hidden = false; });
  clip.addEventListener('play', () => { play.hidden = true; });
  const start = () => clip.play().catch(() => { play.hidden = false; });
  play.addEventListener('click', start);
  if (!still) new IntersectionObserver(([seen], watch) => {
    if (seen.isIntersecting) { watch.disconnect(); start(); }
  }, { threshold: .6 }).observe(clip);
}

// A starter is a finished part inside the app: on a computer each one is a link that opens it there, and the note
// above the shelves says so.
if (!matchMedia('(hover: none) and (pointer: coarse)').matches) {
  for (const thing of document.querySelectorAll('[data-starter]')) {
    const name = thing.querySelector('h3');
    name.innerHTML = `<a href="nurb://starter/${thing.dataset.starter}">${name.innerHTML}</a>`;
  }
  for (const note of document.querySelectorAll('.starters')) note.textContent = 'The words in quotes are what you could write to nurb. The ones marked Starter open in nurb, ready to change.';
}
