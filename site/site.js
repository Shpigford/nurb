// What every page shares: the menu on a small screen, and the link a phone sends along.
const menu = document.getElementById('menu');
menu?.addEventListener('click', (e) => {
  if (e.target.closest('a') && menu.matches(':popover-open')) menu.hidePopover();
});

for (const send of document.querySelectorAll('.send')) {
  const url = document.querySelector('link[rel=canonical]').href;
  const label = send.textContent;
  send.addEventListener('click', async (e) => {
    // Without either of these the link stays what it is without scripts: an email to yourself.
    if (!navigator.share && !navigator.clipboard) return;
    e.preventDefault();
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
