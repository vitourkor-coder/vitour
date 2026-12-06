(() => {
  'use strict';
  const data = window.VITOUR_DATA;
  const params = new URLSearchParams(window.location.search);
  const get = id => document.getElementById(id);
  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const menu = document.querySelector('.menu-toggle');
  const nav = get('main-nav');
  const closeMenu = () => { menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); };
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  document.addEventListener('click', event => {
    if (!event.target.closest('.header-inner')) closeMenu();
  });
  if (!data) return;
  const canonical = value => value.toUpperCase().replace(/ZR/g, 'R').replace(/[×*]/g, 'X').replace(/[^A-Z0-9+]/g, '');
  const setValue = (id, value) => { if (get(id)) get(id).value = value; };
  if (get('lineup-grid')) {
    const group = params.get('group') || '';
    const query = (params.get('q') || '').trim();
    setValue('lineup-group', group); setValue('lineup-query', query);
    let count = 0;
    document.querySelectorAll('.product-card').forEach(card => {
      const visible = (!group || card.dataset.group === group) && canonical(card.dataset.name).includes(canonical(query));
      card.hidden = !visible;
      if (visible) count++;
    });
    get('lineup-count').textContent = `${count}개 Pattern`;
    get('lineup-empty').hidden = count !== 0;
  }
  if (!get('size-form')) return;
  const group = params.get('group') || '';
  const pattern = params.get('pattern') || '';
  const inch = params.get('inch') || '';
  const query = (params.get('q') || '').trim();
  setValue('size-group', group); setValue('size-pattern', pattern);
  setValue('size-inch', inch); setValue('size-query', query);
  const updatePatternOptions = () => {
    const selectedGroup = get('size-group').value;
    for (const option of get('size-pattern').options) {
      const product = data.products.find(p => p.slug === option.value);
      option.hidden = !!(selectedGroup && product && product.group !== selectedGroup);
      option.disabled = option.hidden;
    }
  };
  get('size-group').addEventListener('change', () => {
    updatePatternOptions();
    const selected = get('size-pattern').selectedOptions[0];
    if (selected?.disabled) get('size-pattern').value = '';
  });
  updatePatternOptions();
  const needle = canonical(query);
  const matches = data.sizes.filter(row => {
    const digitsOnly = /^\d+$/.test(query);
    const queryMatch = !needle || (digitsOnly ? row.size.replace(/\D/g, '').includes(query) : canonical(row.raw).includes(needle));
    return (!group || row.group === group) && (!pattern || row.slug === pattern) && (!inch || row.inch === inch) && queryMatch;
  });
  const pageSize = 24;
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  const requestedPage = Number(params.get('page'));
  const page = Number.isFinite(requestedPage) ? Math.min(pages, Math.max(1, Math.floor(requestedPage))) : 1;
  const start = (page - 1) * pageSize;
  const current = matches.slice(start, start + pageSize);
  const tbody = get('size-rows');
  tbody.replaceChildren();
  const fragment = document.createDocumentFragment();
  for (const row of current) {
    const tr = el('tr');
    const modelCell = el('td');
    const modelLink = el('a', row.pattern);
    modelLink.href = `product-${row.slug}.html`;
    modelCell.append(modelLink);
    const sizeCell = el('td'); sizeCell.append(el('strong', row.size));
    const detailsCell = el('td', row.details);
    const explanationCell = el('td', undefined, 'spec-explanation');
    for (const part of row.explanation || ['표기 설명 확인 필요']) {
      explanationCell.append(el('span', part));
    }
    tr.append(modelCell, sizeCell, detailsCell, explanationCell); fragment.append(tr);
  }
  tbody.append(fragment);
  get('size-table').hidden = matches.length === 0;
  get('size-empty').hidden = matches.length !== 0;
  get('result-count').textContent = `${matches.length}개 항목`;
  get('search-summary').textContent = matches.length ? `${start + 1}–${Math.min(start + pageSize, matches.length)} / ${matches.length}개 항목${query ? ` · 검색어: ${query}` : ''}` : `검색 결과가 없습니다.${query ? ` 검색어: ${query}` : ''}`;
  const product = data.products.find(p => p.slug === pattern);
  if (product) {
    get('result-title').textContent = product.name;
    const summary = get('pattern-summary'); summary.hidden = false; summary.className = 'pattern-summary';
    const image = el('img'); image.src = `assets/images/${product.image}`; image.alt = product.name + ' 대표 이미지';
    const text = el('div'); text.append(el('p', product.label, 'eyebrow'), el('h3', product.name), el('p', product.desc));
    const link = el('a', '제품 상세'); link.href = `product-${product.slug}.html`;
    summary.append(image, text, link);
  }
  const pager = get('pagination');
  const pageLink = (value, label) => {
    const next = new URLSearchParams(params); next.set('page', String(value));
    for (const [key, val] of [...next.entries()]) if (!val) next.delete(key);
    const link = el('a', label || String(value)); link.href = 'sizes.html?' + next.toString();
    if (value === page) link.setAttribute('aria-current', 'page');
    if (!label) link.setAttribute('aria-label', `${value}페이지`);
    return link;
  };
  if (matches.length && pages > 1) {
    if (page > 1) pager.append(pageLink(page - 1, '이전'));
    const shown = [...new Set([1, ...Array.from({length: 5}, (_, i) => page - 2 + i), pages])].filter(n => n >= 1 && n <= pages).sort((a,b) => a-b);
    let last = 0;
    for (const number of shown) {
      if (last && number - last > 1) pager.append(el('span', '…'));
      pager.append(pageLink(number)); last = number;
    }
    if (page < pages) pager.append(pageLink(page + 1, '다음'));
  }
})();
