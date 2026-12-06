(() => {
  'use strict';
  const dialog = document.getElementById('rating-guide-dialog');
  const trigger = document.getElementById('rating-guide-open');
  const close = document.getElementById('rating-guide-close');
  if (!dialog || !trigger || !close) return;
  trigger.addEventListener('click', () => {
    if (dialog.open) return;
    dialog.showModal();
    document.documentElement.classList.add('rating-modal-open');
    dialog.querySelector('.rating-dialog-body').scrollTop = 0;
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('rating-modal-open');
    trigger.focus({preventScroll: true});
  });
})();
