// Bookshelf: reads books.json and draws the shelf. Edit books.json to add books; nothing here needs to change.
(() => {
  const TONES = ['kashmir', 'cactus', 'koi', 'mist'];
  const ORDER = ['Read', 'Reading', 'Want to read'];      // order of the filter buttons (any other status is added after these)
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tone = b => {
    let h = 0;
    for (const ch of b.title) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return TONES[h % TONES.length];
  };
  const monthYear = d => {
    const m = /^(\d{4})-(\d{2})/.exec(d || '');
    return m ? new Date(+m[1], +m[2] - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : '';
  };
  const hasRating = b => typeof b.rating === 'number' && b.rating > 0;
  const stars = r => `<span class="stars" role="img" aria-label="${r} out of 5">
      <span class="back" aria-hidden="true">★★★★★</span><span class="front" aria-hidden="true" style="width:${Math.max(0, Math.min(5, r)) / 5 * 100}%">★★★★★</span></span>`;

  const SORTS = {
    recent: (a, b) => (b.finished || '').localeCompare(a.finished || '') || a.title.localeCompare(b.title),
    rating: (a, b) => (b.rating || 0) - (a.rating || 0) || a.title.localeCompare(b.title),
    title:  (a, b) => a.title.localeCompare(b.title),
    author: (a, b) => (a.author || '').localeCompare(b.author || '') || a.title.localeCompare(b.title)
  };

  fetch('books.json', { cache: 'no-cache' }).then(r => r.json()).then(books => {
    const shelf = document.getElementById('shelf'), bar = document.getElementById('shelf-filters');
    const count = document.getElementById('count'), search = document.getElementById('search');
    const sort = document.getElementById('sort'), statsEl = document.getElementById('stats');

    const statuses = [...new Set(books.map(b => b.status))].sort((a, b) => {
      const ia = ORDER.indexOf(a), ib = ORDER.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    const filters = ['All', ...statuses];
    let active = 'All';

    const read = books.filter(b => b.status === 'Read');
    const rated = books.filter(hasRating);
    const avg = rated.length ? (rated.reduce((s, b) => s + b.rating, 0) / rated.length).toFixed(1) : null;
    statsEl.textContent = [
      read.length + ' read',
      books.filter(b => b.status === 'Reading').length ? books.filter(b => b.status === 'Reading').length + ' reading' : '',
      books.filter(b => b.status === 'Want to read').length ? books.filter(b => b.status === 'Want to read').length + ' to read' : '',
      avg ? 'average rating ' + avg : ''
    ].filter(Boolean).join(' · ');

    function draw() {
      const q = search.value.trim().toLowerCase();
      const shown = books
        .filter(b => (active === 'All' || b.status === active) && (!q || [b.title, b.author].join(' ').toLowerCase().includes(q)))
        .sort(SORTS[sort.value]);
      shelf.innerHTML = shown.length ? shown.map(b => `
        <article class="book tone-${tone(b)}">
          <div class="top"><span>${esc(monthYear(b.finished))}</span><span class="chip">${esc(b.status)}</span></div>
          <div>
            <h2>${esc(b.title)}</h2>
            <p class="author">${esc(b.author)}</p>
            ${b.note ? `<p class="note">${esc(b.note)}</p>` : ''}
          </div>
          <div class="foot">
            ${hasRating(b) ? stars(b.rating) : '<span></span>'}
            ${b.post ? `<a class="review" href="post.html?p=${encodeURIComponent(b.post)}">Read my thoughts</a>` : ''}
          </div>
        </article>`).join('') : '<p class="empty">No books match that. Clear the search or pick another shelf.</p>';
      count.textContent = shown.length + (shown.length === 1 ? ' book' : ' books');
      bar.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === active));
    }

    bar.innerHTML = filters.map(t => `<button type="button" data-t="${esc(t)}">${esc(t)}</button>`).join('');
    bar.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { active = b.dataset.t; draw(); } });
    search.addEventListener('input', draw);
    sort.addEventListener('change', draw);
    draw();
  }).catch(() => {
    document.getElementById('shelf').innerHTML = '<p class="empty">The bookshelf could not be loaded. Check that books.json exists and is valid.</p>';
  });
})();
