// What every page shares: the menu on a small screen, and the link a phone sends along.
const menu = document.getElementById('menu');
menu?.addEventListener('click', (e) => {
  if (e.target.closest('a') && menu.matches(':popover-open')) menu.hidePopover();
});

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

// A starter is a finished part inside the app. From the release that answers nurb://starter/<name> on, set this to
// true: each one becomes a link that opens it, and the note above the shelves says so.
const STARTERS_OPEN = false;
if (STARTERS_OPEN && !matchMedia('(hover: none) and (pointer: coarse)').matches) {
  for (const thing of document.querySelectorAll('[data-starter]')) {
    const name = thing.querySelector('h3');
    name.innerHTML = `<a href="nurb://starter/${thing.dataset.starter}">${name.innerHTML}</a>`;
  }
  for (const note of document.querySelectorAll('.starters')) note.textContent = 'The ones marked Starter open in nurb, ready to change.';
}
