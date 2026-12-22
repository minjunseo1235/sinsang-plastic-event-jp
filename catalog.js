'use strict';

const debugSession = new URLSearchParams(location.search).has('gtm_debug');
function recordCampaignEvent(payload) {
  window.dataLayer.push(payload);
  if (debugSession) console.info('[SINSANG dataLayer]', payload.event, payload.cta_location || '');
}
recordCampaignEvent({event: 'landing_page_view'});
document.addEventListener('click', event => {
  const link = event.target.closest('a[data-line-cta]');
  if (link) recordCampaignEvent({event: 'line_consult_click', cta_location: link.dataset.lineCta});
}, true);

const gallery = document.querySelector('.gallery');
const cards = Array.from(gallery.querySelectorAll('.card'));
const filterbar = document.querySelector('.filterbar');
const resultCount = document.getElementById('result-count');
filterbar.hidden = false;
filterbar.addEventListener('click', event => {
  const button = event.target.closest('button[data-filter]');
  if (!button) return;
  const filter = button.dataset.filter;
  for (const option of filterbar.querySelectorAll('button')) {
    option.setAttribute('aria-pressed', String(option === button));
  }
  let matches = 0;
  for (const card of cards) {
    card.hidden = filter !== 'all' && filter !== card.dataset.category;
    if (!card.hidden) matches++;
  }
  resultCount.textContent = (filter === 'all' ? '全' : button.textContent + ' · ') + matches + '件';
});

const dialog = document.getElementById('poster-dialog');
if (typeof dialog.showModal === 'function') {
  const image = dialog.querySelector('.dialog-img');
  const consult = dialog.querySelector('[data-line-cta]');
  gallery.addEventListener('click', event => {
    const poster = event.target.closest('.poster-link');
    if (!poster || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const card = poster.closest('.card');
    const title = card.querySelector('h3').textContent;
    image.src = poster.href;
    image.alt = title + 'の料金ポスター';
    dialog.querySelector('.dialog-title').textContent = title;
    dialog.querySelector('.group-label').textContent = card.querySelector('.group-label').textContent;
    dialog.querySelector('.dialog-price').textContent = card.querySelector('.card-price').textContent;
    dialog.querySelector('.dialog-note').textContent = card.querySelector('.card-note').innerText;
    consult.href = card.querySelector('.card-cta').href;
    consult.setAttribute('aria-label', title + 'について日本語でLINE相談');
    dialog.showModal();
  });
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}
