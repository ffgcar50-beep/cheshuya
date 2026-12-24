(() => {
  'use strict';
  const original = 'https://ffgcar50-beep.github.io/cheshuya/';
  const officialHost = 'ffgcar50-beep.github.io';
  const allowedPreviewHosts = new Set([
    'localhost', '127.0.0.1', '[::1]'
  ]);
  function needsNotice(address) {
    // A removable provenance hint for HTML copies, not access control.
    // No requests, analytics, storage, fingerprinting or feature restrictions.
    if(!address || !['http:','https:'].includes(address.protocol)) return false;
    const host=address.hostname;
    const path=address.pathname;
    if(allowedPreviewHosts.has(host)) return false;
    if(host===officialHost && (path==='/cheshuya' || path.startsWith('/cheshuya/'))) return false;
    return true;
  }
  if(typeof module==='object' && module.exports)module.exports={needsNotice};
  if(typeof document==='undefined' || !needsNotice(window.location))return;
  const note=document.createElement('aside');
  note.className='origin-note';
  note.setAttribute('aria-label','Адрес оригинальной публикации');
  const message=document.createElement('p');
  message.append(document.createTextNode('Неофициальный адрес. Оригинал атласа: '));
  const link=document.createElement('a');
  link.href=original;
  link.textContent=original;
  message.append(link);
  const close=document.createElement('button');
  close.type='button';
  close.textContent='Скрыть';
  close.setAttribute('aria-label','Скрыть уведомление об адресе оригинала');
  close.addEventListener('click',()=>note.remove());
  note.append(message,close);
  document.body.prepend(note);
})();
