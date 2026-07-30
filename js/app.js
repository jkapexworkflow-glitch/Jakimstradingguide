// ---------------------------------------------------------------------------
// app.js — router + page renderers + interactions for Project APEX.
// Vanilla JS, no build step, hash-based routing (works as a plain static
// file on Cloudflare Pages with zero server config).
// ---------------------------------------------------------------------------

const DATA = APEX_DATA;
const BOOKS = DATA.books;
const TOPICS = DATA.topics;
const $app = () => document.getElementById('app');

/* ---------------------------- helpers ---------------------------- */

function esc(s){ return (s||'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function byId(id){ return BOOKS.find(b => b.id === id); }
function byTopic(slug){ return TOPICS.find(t => t.slug === slug); }
function booksForTopic(slug){ return BOOKS.filter(b => b.topics.includes(slug)); }
function ytId(url){ const m = (url||'').match(/[?&]v=([^&]+)/); return m ? m[1] : ''; }
function ytThumb(url){ const id = ytId(url); return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : ''; }
function nextBook(b){ return BOOKS.find(x => x.num === b.num + 1); }
function prevBook(b){ return BOOKS.find(x => x.num === b.num - 1); }

function tierPill(tierKey, optional){
  const label = tierKey.charAt(0) + tierKey.slice(1).toLowerCase();
  return `<span class="tier-pill ${tierKey.toLowerCase()}">${label}${optional ? ' · Optional' : ''}</span>`;
}
function topicChip(slug){
  const t = byTopic(slug);
  if(!t) return '';
  return `<a class="topic-chip" href="#/topic/${slug}">${esc(t.name)}</a>`;
}
function candleDivider(n){
  n = n || 14;
  let s = '<div class="candle-divider" aria-hidden="true">';
  for(let i=0;i<n;i++){ const h = 6 + Math.round(Math.sin(i*1.3)*6) + 6; s += `<i style="height:${h}px"></i>`; }
  return s + '</div>';
}
function breadcrumbs(items){
  return `<nav class="breadcrumbs" aria-label="Breadcrumb">${items.map((it,i) =>
    i < items.length-1 ? `<a href="${it.href}">${esc(it.label)}</a><span aria-hidden="true">/</span>` : `<span aria-current="page">${esc(it.label)}</span>`
  ).join(' ')}</nav>`;
}

function bookCard(b){
  const bookmarked = Store.isBookmarked(b.id);
  return `<a class="card" href="#/book/${b.id}" data-book-card="${b.id}">
    <div class="flex" style="justify-content:space-between;align-items:flex-start;">
      ${tierPill(b.tierKey, b.optional)}
      <button class="icon-btn bookmark-toggle" data-bookmark="${b.id}" aria-pressed="${bookmarked}" aria-label="${bookmarked?'Remove bookmark':'Bookmark this book'}" style="width:30px;height:30px;">
        ${icon(bookmarked?'bookmarkFill':'bookmark')}
      </button>
    </div>
    <h3>${b.num}. ${esc(b.title)}</h3>
    <p class="text-faint" style="font-size:.82rem;margin-bottom:8px;">${esc(b.author)} · ${esc(b.year)}</p>
    <p>${esc(b.primaryTopic)}</p>
    <div class="card-foot">
      ${b.topics.slice(0,2).map(topicChip).join('')}
    </div>
  </a>`;
}

function videoCard(v, ctx){
  const id = ytId(v.url);
  const thumb = ytThumb(v.url);
  return `<div class="video-card">
    <div class="video-frame-wrap" data-yt-slot="${id}">
      ${id ? `<div class="video-lazy" style="background-image:url('${thumb}');background-size:cover;background-position:center" data-yt-load="${id}">
        <button class="play-btn" aria-label="Play video: ${esc(v.title)}">${icon('play')}</button>
      </div>` : `<div class="video-lazy"><span class="text-faint">No verified link — see sourcing note below</span></div>`}
    </div>
    <div class="video-meta">
      <h4>${esc(v.title)}</h4>
      <div class="chan">${esc(v.channel)}${v.duration ? ' · ' + esc(v.duration) : ''}${ctx ? ' · from <a href="#/book/'+ctx.id+'" style="color:var(--teal)">'+esc(ctx.title)+'</a>' : ''}</div>
      ${v.why ? `<p class="why"><b>Why it's here:</b> ${esc(v.why)}</p>` : ''}
      ${v.reinforces ? `<p class="why text-faint"><b>Reinforces:</b> ${esc(v.reinforces)}</p>` : ''}
      ${v.sourcingNote ? `<div class="callout warn" style="margin-top:10px;"><div class="callout-title">Sourcing note</div><p>${esc(v.sourcingNote)}</p></div>` : ''}
    </div>
  </div>`;
}

/* ---------------------------- pages ---------------------------- */

function pageHome(){
  const tierCounts = {};
  BOOKS.forEach(b => tierCounts[b.tierKey] = (tierCounts[b.tierKey]||0)+1);
  const featured = [byId('b01-japanese-candlestick-charting-techniques'), byId('b09-the-wyckoff-methodology-in-depth'), byId('b10-ict-mentorship-curriculum-free-educational-material-')].filter(Boolean);
  const totalVideos = BOOKS.reduce((n,b)=>n+b.videos.length,0);

  return `
  <section class="hero">
    <svg class="candle-strip" viewBox="0 0 1200 180" preserveAspectRatio="none">${heroCandles()}</svg>
    <div class="hero-inner">
      <div class="eyebrow">Project APEX · Institutional Trading Knowledge Portal</div>
      <h1>Thirteen books. One coherent path from candlestick to composite operator.</h1>
      <p class="lede">A structured, four-tier curriculum reorganized for reading, watching, searching, and practicing — grounding modern Smart Money Concepts and ICT execution vocabulary in the classical and theoretical literature it actually descends from.</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="#/roadmap">${icon('map')} View the roadmap</a>
        <a class="btn btn-ghost" href="#/books">${icon('book')} Browse the library</a>
      </div>
      <div class="flex gap-12" style="margin-top:34px;flex-wrap:wrap;">
        ${statChip(BOOKS.length, 'core books')}
        ${statChip(4, 'learning tiers')}
        ${statChip(totalVideos, 'verified video companions')}
        ${statChip(TOPICS.length, 'topic hubs')}
      </div>
    </div>
  </section>

  <div class="wrap page-pad">
    <div class="callout info">
      <div class="callout-title">Sourcing disclosure</div>
      <p>${esc(DATA.sourcingDisclosure.paragraphs[1])} <a href="#/resources" style="color:var(--teal);font-weight:600;">Read the full disclosure →</a></p>
    </div>

    <div class="section-head" style="margin-top:40px;">
      <h2>The four-tier curriculum</h2>
      <a class="see-all" href="#/roadmap">Full roadmap ${icon('arrowRight')}</a>
    </div>
    <div class="grid grid-4">
      ${DATA.roadmap.map(t => `
        <a class="card" href="#/roadmap">
          <span class="tier-pill ${t.tier.toLowerCase()}">${t.label}</span>
          <h3 style="margin-top:10px;">${tierCounts[t.tier]||0} books</h3>
          <p>${esc(t.gained.slice(0,90))}…</p>
        </a>`).join('')}
    </div>

    ${candleDivider()}

    <div class="section-head">
      <h2>Start here</h2>
      <a class="see-all" href="#/books">All books ${icon('arrowRight')}</a>
    </div>
    <div class="grid grid-3">${featured.map(bookCard).join('')}</div>

    ${candleDivider()}

    <div class="section-head">
      <h2>Learn by topic</h2>
      <a class="see-all" href="#/topics">All ${TOPICS.length} topics ${icon('arrowRight')}</a>
    </div>
    <div class="grid grid-4">
      ${TOPICS.slice(0,8).map(t => `
        <a class="card" href="#/topic/${t.slug}">
          <div class="topic-icon">${icon(t.icon)}</div>
          <h3>${esc(t.name)}</h3>
          <p style="font-size:.82rem;">${booksForTopic(t.slug).length} linked books</p>
        </a>`).join('')}
    </div>
  </div>`;
}
function statChip(n, label){
  return `<div style="min-width:120px;"><div class="mono" style="font-size:1.6rem;font-weight:700;color:var(--gold);">${n}</div><div class="text-faint" style="font-size:.78rem;">${label}</div></div>`;
}
function heroCandles(){
  let out = '';
  const colors = ['var(--teal)','var(--gold)'];
  for(let i=0;i<60;i++){
    const x = i*20+4;
    const seed = Math.sin(i*12.9898)*43758.5453; const rnd = seed - Math.floor(seed);
    const h = 20 + rnd*90; const y = 180-h; const wickH = h + rnd*30;
    out += `<line x1="${x+5}" y1="${180-wickH}" x2="${x+5}" y2="180" stroke="${colors[i%2]}" stroke-width="1" opacity=".5"/>`;
    out += `<rect x="${x}" y="${y}" width="10" height="${h}" fill="${colors[i%2]}" opacity=".35"/>`;
  }
  return out;
}

function pageRoadmap(){
  return `<div class="wrap page-pad">
    ${breadcrumbs([{label:'Home',href:'#/'},{label:'Learning Roadmap'}])}
    <h1>The Four-Tier Curriculum Roadmap</h1>
    <p class="lede text-dim">The library is organized into four sequential tiers rather than a flat list. Each tier states what a learner should know beforehand, what they will gain, and which books belong to it.</p>

    ${DATA.roadmap.map(t => `
      <div class="tier-block ${t.tier.toLowerCase()}">
        <div class="tier-num">TIER ${DATA.roadmap.indexOf(t)+1} OF 4</div>
        <h2>${esc(t.label)}</h2>
        <p><b class="text-dim">Prerequisite:</b> ${esc(t.prereq)}</p>
        <p><b class="text-dim">Skills gained:</b> ${esc(t.gained)}</p>
        <div class="grid grid-3" style="margin-top:16px;">
          ${t.bookNums.map(n => bookCard(BOOKS.find(b=>b.num===n))).join('')}
        </div>
      </div>`).join('')}

    <div class="two-col" style="margin-top:20px;">
      <div>
        <h2>Recommended Video Viewing Order</h2>
        <p class="text-dim" style="font-size:.9rem;">Watch the primary Market Mechanics episodes in this numeric order regardless of which book section they're attached to — the series builds cumulatively.</p>
        <ol class="check-list" style="list-style:decimal;padding-left:20px;">
          ${DATA.videoOrder.map(v => `<li style="display:list-item;border:none;padding:4px 0;"><b class="mono" style="color:var(--gold);">${v.ep}</b> — ${esc(v.label)}</li>`).join('')}
        </ol>
      </div>
      <div>
        <h2>Six-Month Study Schedule</h2>
        <p class="text-dim" style="font-size:.9rem;">Assumes 5–7 hrs/week of combined reading, video study, chart practice, and journaling.</p>
        <table>
          <thead><tr><th>Mo.</th><th>Focus</th><th>Milestone</th></tr></thead>
          <tbody>
            ${DATA.schedule.map(s => `<tr><td class="mono">${s.month}</td><td>${esc(s.focus)}<br><span class="text-faint">${esc(s.books)}</span></td><td>${esc(s.milestone)}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  </div>`;
}

function pageTopicsIndex(){
  return `<div class="wrap page-pad">
    ${breadcrumbs([{label:'Home',href:'#/'},{label:'Topics'}])}
    <h1>Learn by Topic</h1>
    <p class="lede text-dim">Every concept in the library, regrouped so you can study by subject rather than by book — useful once you've done a first pass through the reading order and want to cross-reference how the same idea is treated across authors.</p>
    <div class="grid grid-3">
      ${TOPICS.map(t => `
        <a class="card" href="#/topic/${t.slug}">
          <div class="topic-icon">${icon(t.icon)}</div>
          <h3>${esc(t.name)}</h3>
          <p>${esc(t.intro)}</p>
          <div class="card-foot"><span class="badge-count">${booksForTopic(t.slug).length} books linked</span></div>
        </a>`).join('')}
    </div>
  </div>`;
}

function pageTopic(slug){
  const t = byTopic(slug);
  if(!t) return pageNotFound();
  const books = booksForTopic(slug);
  const videos = books.flatMap(b => b.videos.map(v => ({...v, ctx:b})));
  const concepts = [...new Set(books.flatMap(b => b.keyConcepts))];
  const idx = TOPICS.indexOf(t);
  const prevT = TOPICS[(idx-1+TOPICS.length)%TOPICS.length];
  const nextT = TOPICS[(idx+1)%TOPICS.length];

  return `<div class="wrap page-pad">
    ${breadcrumbs([{label:'Home',href:'#/'},{label:'Topics',href:'#/topics'},{label:t.name}])}
    <div class="flex gap-12" style="align-items:center;margin-bottom:4px;">
      <div class="topic-icon" style="margin:0;">${icon(t.icon)}</div>
      <h1 style="margin:0;">${esc(t.name)}</h1>
    </div>
    <p class="lede text-dim">${esc(t.intro)}</p>

    <h2 style="margin-top:34px;">Key concepts</h2>
    <div>${concepts.map(c => `<span class="topic-chip" style="cursor:default;">${esc(c)}</span>`).join('')}</div>

    <h2 style="margin-top:34px;">Recommended books for this topic</h2>
    <div class="grid grid-3">${books.map(bookCard).join('')}</div>

    <div class="section-head" style="margin-top:34px;">
      <h2>Video companion</h2>
      ${videos.length ? `<a class="see-all" href="#/videos?topic=${slug}">Open in Video Library ${icon('arrowRight')}</a>` : ''}
    </div>
    <div class="grid" style="grid-template-columns:1fr;max-width:720px;">
      ${videos.length ? videos.map(v => videoCard(v, v.ctx)).join('') : `<p class="text-faint">No videos directly tagged — see the linked books above.</p>`}
    </div>

    <div class="flex" style="justify-content:space-between;margin-top:50px;border-top:1px solid var(--border);padding-top:20px;">
      <a href="#/topic/${prevT.slug}" class="btn btn-ghost">${icon('arrowRight')} ${esc(prevT.name)}</a>
      <a href="#/topic/${nextT.slug}" class="btn btn-ghost">${esc(nextT.name)} ${icon('arrowRight')}</a>
    </div>
  </div>`;
}

function pageBooks(params){
  const tier = params.get('tier');
  const topic = params.get('topic');
  let list = BOOKS;
  if(tier) list = list.filter(b => b.tierKey === tier);
  if(topic) list = list.filter(b => b.topics.includes(topic));
  const tiers = ['FOUNDATION','INTERMEDIATE','ADVANCED','PROFESSIONAL'];

  return `<div class="wrap page-pad">
    ${breadcrumbs([{label:'Home',href:'#/'},{label:'Books Library'}])}
    <h1>Books Library</h1>
    <p class="lede text-dim">All 13 core texts, audited and reorganized across four tiers. Filter by tier to plan your next read.</p>
    <div class="filter-bar" role="group" aria-label="Filter by tier">
      <button class="filter-chip ${!tier?'active':''}" data-filter-tier="">All (${BOOKS.length})</button>
      ${tiers.map(tk => `<button class="filter-chip ${tier===tk?'active':''}" data-filter-tier="${tk}">${tk.charAt(0)+tk.slice(1).toLowerCase()} (${BOOKS.filter(b=>b.tierKey===tk).length})</button>`).join('')}
    </div>
    <div class="grid grid-3">${list.map(bookCard).join('') || `<div class="empty-state">No books match this filter.</div>`}</div>
  </div>`;
}

function pageBookDetail(id){
  const b = byId(id);
  if(!b) return pageNotFound();
  const nb = nextBook(b), pb = prevBook(b);
  const totalObjectives = b.workbook.objectives.length;
  const progress = Store.bookProgress(b.id, totalObjectives);
  const bookmarked = Store.isBookmarked(b.id);
  const completed = Store.getCompletedBooks().has(b.id);
  const note = Store.getNote(b.id);

  return `<div class="wrap page-pad">
    ${breadcrumbs([{label:'Home',href:'#/'},{label:'Books Library',href:'#/books'},{label:b.title}])}

    <div class="book-hero">
      <div class="book-cover">
        <div>
          <div class="num mono">№ ${String(b.num).padStart(2,'0')} / 13</div>
          ${tierPill(b.tierKey, b.optional)}
        </div>
        <div>
          <div class="ttl">${esc(b.title)}</div>
          <div class="auth">${esc(b.author)} · ${esc(b.year)}</div>
        </div>
      </div>
      <div>
        <h1>${esc(b.title)}</h1>
        <p class="lede text-dim">${esc(b.whyMatters)}</p>
        <div class="meta-row">
          <span><b>Difficulty</b> ${esc(b.difficulty)}</span>
          <span><b>Reading time</b> ${esc(b.readingTime)}</span>
          <span><b>Primary topic</b> ${esc(b.primaryTopic)}</span>
        </div>
        <div>${b.topics.map(topicChip).join('')}</div>
        <div class="flex gap-12" style="margin-top:18px;flex-wrap:wrap;">
          <button class="btn ${bookmarked?'btn-primary':'btn-ghost'}" data-bookmark="${b.id}">${icon(bookmarked?'bookmarkFill':'bookmark')} ${bookmarked?'Bookmarked':'Bookmark'}</button>
          <button class="btn btn-ghost" data-mark-complete="${b.id}">${icon('check')} ${completed?'Marked complete':'Mark as complete'}</button>
        </div>
        <div style="margin-top:16px;max-width:320px;">
          <div class="flex" style="justify-content:space-between;font-size:.78rem;color:var(--text-faint);margin-bottom:4px;">
            <span>Workbook progress</span><span data-progress-label="${b.id}">${progress}%</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div>
        </div>
      </div>
    </div>

    <div class="tabs" role="tablist">
      ${['Overview','Study Workbook','Videos','My Notes'].map((t,i) => `<button class="tab-btn ${i===0?'active':''}" data-tab="${i}" role="tab" aria-selected="${i===0}">${t}</button>`).join('')}
    </div>

    <div class="tab-panel active" data-panel="0">
      <h3>Core Lessons</h3>
      <ul>${b.coreLessons.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>
      <h3>Key Concepts</h3>
      <div>${b.keyConcepts.map(c=>`<span class="topic-chip" style="cursor:default;">${esc(c)}</span>`).join('')}</div>
      <div class="two-col" style="margin-top:20px;">
        <div>
          <h3>Institutional Relevance</h3>
          <p>${esc(b.institutionalRelevance)}</p>
        </div>
        <div>
          <h3>Strengths & Weaknesses</h3>
          <p><b class="text-dim">Strengths:</b> ${esc(b.strengths)}</p>
          <p><b class="text-dim">Weaknesses:</b> ${esc(b.weaknesses)}</p>
        </div>
      </div>
      <h3>Who Should Read This</h3>
      <p>${esc(b.whoShouldRead)}</p>
      <div class="callout">
        <div class="callout-title">Practical application</div>
        <p>${esc(b.practicalApplication)}</p>
      </div>
      <div class="callout info">
        <div class="callout-title">Relationship to The Trading Geek's teaching style</div>
        <p>${esc(b.tgRelationship)}</p>
      </div>
      ${renderRelated(b)}
    </div>

    <div class="tab-panel" data-panel="1">
      <h3>Learning Objectives <span class="badge-count">${totalObjectives} items · track progress</span></h3>
      <ul class="check-list">
        ${b.workbook.objectives.map((o,i) => `<li>
          <input type="checkbox" id="obj-${b.id}-${i}" data-check-book="${b.id}" data-check-idx="${i}" ${Store.getChecks(b.id)[i]?'checked':''}>
          <label for="obj-${b.id}-${i}" class="${Store.getChecks(b.id)[i]?'done':''}">${esc(o)}</label>
        </li>`).join('')}
      </ul>
      <h3>Key Takeaways</h3>
      <ul>${b.workbook.takeaways.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
      <h3>Common Mistakes</h3>
      <ul>${b.workbook.mistakes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
      <h3>Revision Questions</h3>
      <ul>${b.workbook.questions.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
      <h3>Suggested Practical Exercises</h3>
      <ul>${b.workbook.exercises.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
      <div class="two-col" style="margin-top:10px;">
        <div class="callout">
          <div class="callout-title">Trading journal assignment</div>
          <p>${esc(b.workbook.journal)}</p>
          <a href="#/journal" class="btn btn-ghost" style="margin-top:6px;">${icon('journal')} Log an entry</a>
        </div>
        <div class="callout">
          <div class="callout-title">Chart practice assignment</div>
          <p>${esc(b.workbook.chart)}</p>
        </div>
      </div>
    </div>

    <div class="tab-panel" data-panel="2">
      ${b.videos.length ? b.videos.map(v => videoCard(v)).join('') : `<p class="text-faint">No verified video for this book — see sourcing note above and use the book itself as primary source.</p>`}
    </div>

    <div class="tab-panel" data-panel="3">
      <h3>Personal notes</h3>
      <p class="text-faint" style="font-size:.82rem;">Saved locally in this browser only — not uploaded anywhere.</p>
      <textarea class="notes-area" data-notes-book="${b.id}" placeholder="Your notes on ${esc(b.title)}…">${esc(note)}</textarea>
    </div>

    <div class="flex" style="justify-content:space-between;margin-top:50px;border-top:1px solid var(--border);padding-top:20px;">
      ${pb ? `<a href="#/book/${pb.id}" class="btn btn-ghost">${icon('arrowRight')} ${pb.num}. ${esc(pb.title)}</a>` : '<span></span>'}
      ${nb ? `<a href="#/book/${nb.id}" class="btn btn-ghost">${nb.num}. ${esc(nb.title)} ${icon('arrowRight')}</a>` : '<span></span>'}
    </div>
  </div>`;
}
function renderRelated(b){
  const related = BOOKS.filter(x => x.id !== b.id && x.topics.some(t => b.topics.includes(t))).slice(0,4);
  if(!related.length) return '';
  return `<h3 style="margin-top:30px;">Related books</h3>
    <div class="related-books-strip">${related.map(bookCard).join('')}</div>`;
}

function pageVideos(params){
  const topic = params.get('topic');
  let scoped = BOOKS.flatMap(b => b.videos.map(v => ({...v, book: b})));
  if(topic) scoped = scoped.filter(e => e.book.topics.includes(topic));
  const preChannelTotal = scoped.length;
  const channelCounts = {};
  scoped.forEach(e => { if(e.channel) channelCounts[e.channel] = (channelCounts[e.channel]||0) + 1; });
  const channels = Object.keys(channelCounts);
  const channel = params.get('channel');
  const entries = channel ? scoped.filter(e => e.channel === channel) : scoped;

  return `<div class="wrap page-pad">
    ${breadcrumbs([{label:'Home',href:'#/'},{label:'Video Library'}])}
    <h1>Video Library</h1>
    <p class="lede text-dim">Every verified video companion in the curriculum, in one searchable library. Concentrated on The Trading Geek / Brad Goh per the study directive, with supplementary picks from other verified educators. See the <a href="#/resources" style="color:var(--teal);">sourcing disclosure</a> before relying on any single creator's claims.</p>
    <div class="filter-bar">
      <button class="filter-chip ${!channel?'active':''}" data-filter-channel="">All channels (${preChannelTotal})</button>
      ${channels.map(c => `<button class="filter-chip ${channel===c?'active':''}" data-filter-channel="${esc(c)}">${esc(c)} (${channelCounts[c]})</button>`).join('')}
    </div>
    <div class="grid" style="grid-template-columns:repeat(2,1fr);max-width:1100px;">
      ${entries.map(e => videoCard(e, e.book)).join('') || `<div class="empty-state">No videos match this filter.</div>`}
    </div>
  </div>`;
}

function pageJournal(){
  const entries = Store.getJournalEntries();
  const journalTopic = byTopic('trading-journal');
  const assignments = BOOKS.map(b => ({book:b, text:b.workbook.journal})).filter(x=>x.text);

  return `<div class="wrap page-pad">
    ${breadcrumbs([{label:'Home',href:'#/'},{label:'Trading Journal'}])}
    <h1>Trading Journal</h1>
    <p class="lede text-dim">${esc(journalTopic.intro)}</p>

    <div class="two-col">
      <div>
        <h2>Log a new entry</h2>
        <form id="journal-form">
          <div style="margin-bottom:12px;">
            <label class="text-faint" style="font-size:.78rem;">Related book</label>
            <select id="jf-book" style="width:100%;padding:10px;background:var(--bg);border:1px solid var(--border);border-radius:8px;color:var(--text);">
              <option value="">— General / not book-specific —</option>
              ${BOOKS.map(b=>`<option value="${b.id}">${b.num}. ${esc(b.title)}</option>`).join('')}
            </select>
          </div>
          <div style="margin-bottom:12px;">
            <label class="text-faint" style="font-size:.78rem;">Setup / pattern tag</label>
            <input id="jf-tag" type="text" placeholder="e.g. order block, spring, OTE" style="width:100%;padding:10px;background:var(--bg);border:1px solid var(--border);border-radius:8px;color:var(--text);">
          </div>
          <div style="margin-bottom:12px;">
            <label class="text-faint" style="font-size:.78rem;">Notes</label>
            <textarea id="jf-notes" class="notes-area" placeholder="Context, outcome, what confirmed or invalidated the setup…"></textarea>
          </div>
          <button class="btn btn-primary" type="submit">${icon('journal')} Save entry</button>
        </form>
      </div>
      <div>
        <h2>Per-book journal assignments</h2>
        <div style="max-height:420px;overflow-y:auto;padding-right:4px;">
          ${assignments.map(a => `<div class="callout" style="margin-bottom:10px;">
            <div class="callout-title">${a.book.num}. ${esc(a.book.title)}</div>
            <p style="font-size:.86rem;">${esc(a.text)}</p>
          </div>`).join('')}
        </div>
      </div>
    </div>

    <h2 style="margin-top:40px;">Your entries <span class="badge-count">${entries.length}</span></h2>
    <div id="journal-entries">
      ${entries.length ? entries.map(journalEntryRow).join('') : `<div class="empty-state">No entries yet — log your first trade above.</div>`}
    </div>
  </div>`;
}
function journalEntryRow(e){
  const b = e.book ? byId(e.book) : null;
  return `<div class="card" style="margin-bottom:10px;">
    <div class="flex" style="justify-content:space-between;">
      <span class="mono text-faint" style="font-size:.78rem;">${new Date(parseInt(e.id.slice(1))).toLocaleString()}</span>
      <button class="icon-btn" data-delete-journal="${e.id}" aria-label="Delete entry" style="width:28px;height:28px;">${icon('x')}</button>
    </div>
    ${b ? `<p class="text-faint" style="font-size:.82rem;margin:6px 0 0;">${esc(b.title)}</p>` : ''}
    ${e.tag ? `<span class="topic-chip">${esc(e.tag)}</span>` : ''}
    <p style="margin-top:8px;">${esc(e.notes)}</p>
  </div>`;
}

function pageResources(){
  return `<div class="wrap page-pad">
    ${breadcrumbs([{label:'Home',href:'#/'},{label:'Resources'}])}
    <h1>Resources & Bibliography</h1>

    <div class="callout warn">
      <div class="callout-title">${esc(DATA.sourcingDisclosure.title)}</div>
      ${DATA.sourcingDisclosure.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}
    </div>

    <h2 style="margin-top:36px;">Recommended Reading Order</h2>
    <table>
      <thead><tr><th>#</th><th>Book</th><th>Tier</th><th>Sequence</th></tr></thead>
      <tbody>
        ${[...BOOKS].sort((a,b)=>a.num-b.num).map(b => `<tr>
          <td class="mono">${b.num}</td>
          <td><a href="#/book/${b.id}" style="color:var(--text);font-weight:600;">${esc(b.title)}</a></td>
          <td>${tierPill(b.tierKey)}</td>
          <td class="text-faint">${b.num===1?'First':'After: '+esc(BOOKS.find(x=>x.num===b.num-1).title)}</td>
        </tr>`).join('')}
      </tbody>
    </table>

    <h2 style="margin-top:36px;">Bibliography — Books</h2>
    <ol>${[...BOOKS].sort((a,b)=>a.num-b.num).map(b=>`<li>${esc(b.author)}. <i>${esc(b.title)}</i>. ${esc(b.year)}.</li>`).join('')}</ol>

    <h2 style="margin-top:24px;">Bibliography — Video Sources (by channel)</h2>
    <ul>${DATA.bibliographyVideos.map(v=>`<li>${esc(v)}</li>`).join('')}</ul>
  </div>`;
}

function pageAbout(){
  return `<div class="wrap page-pad">
    ${breadcrumbs([{label:'Home',href:'#/'},{label:'About'}])}
    <h1>About Project APEX</h1>
    <p class="lede text-dim">Project APEX is a complete, self-contained study companion for mastering the institutional-style trading approach popularized by The Trading Geek (Brad Goh) — Smart Money Concepts, ICT-derived order flow and liquidity theory, Wyckoff logic, and professional risk/psychology discipline — while grounding that style in the classical and theoretical literature it descends from.</p>
    <h2>What this platform contains</h2>
    <ul>
      <li>A fully audited 13-book core library, organized across 4 learning tiers</li>
      <li>A complete per-book study workbook (objectives, takeaways, mistakes, questions, exercises, journal and chart assignments)</li>
      <li>A verified video companion for every book, concentrated on The Trading Geek / Brad Goh with supplementary picks</li>
      <li>A recommended reading order and a recommended video-viewing order</li>
      <li>A structured 6-month study schedule</li>
      <li>A full bibliography of every book and video source used</li>
      <li>Local, private progress tracking: bookmarks, workbook checklists, personal notes, and a trading journal — nothing leaves your browser</li>
    </ul>
    <h2>Origin</h2>
    <p>This platform was generated from <i>Project_APEX_Institutional_Trading_Library.docx</i> — a 37-page study library and video companion built earlier in this project's history — reorganized here into a searchable, interactive knowledge portal per the Website Transformation Directive. No educational content from the source document was omitted; it was regrouped by topic and by book, and given real interaction (progress tracking, search, embedded video, a journal) that a static document can't offer.</p>
    <h2>A note on independent study</h2>
    <p>This is educational material, not financial advice. Trading involves substantial risk of loss. The curriculum's concentration on one video creator (The Trading Geek / Brad Goh) is disclosed in full on the <a href="#/resources" style="color:var(--teal);">Resources page</a> — read it before treating any single source as authoritative.</p>
  </div>`;
}

function pageNotFound(){
  return `<div class="wrap page-pad empty-state">
    <h1>Page not found</h1>
    <p>That page doesn't exist yet.</p>
    <a class="btn btn-primary" href="#/">${icon('arrowRight')} Back home</a>
  </div>`;
}

/* ---------------------------- router ---------------------------- */

const ROUTES = [
  { re: /^\/?$/, page: () => pageHome() },
  { re: /^\/roadmap$/, page: () => pageRoadmap() },
  { re: /^\/topics$/, page: () => pageTopicsIndex() },
  { re: /^\/topic\/([\w-]+)$/, page: (m) => pageTopic(m[1]) },
  { re: /^\/books$/, page: (m, params) => pageBooks(params) },
  { re: /^\/book\/([\w-]+)$/, page: (m) => pageBookDetail(m[1]) },
  { re: /^\/videos$/, page: (m, params) => pageVideos(params) },
  { re: /^\/journal$/, page: () => pageJournal() },
  { re: /^\/resources$/, page: () => pageResources() },
  { re: /^\/about$/, page: () => pageAbout() },
];

function currentPathAndParams(){
  const raw = location.hash.slice(1) || '/';
  const [path, qs] = raw.split('?');
  return { path, params: new URLSearchParams(qs || '') };
}

function render(){
  const { path, params } = currentPathAndParams();
  let html = null;
  for(const r of ROUTES){
    const m = path.match(r.re);
    if(m){ html = r.page(m, params); break; }
  }
  if(html === null) html = pageNotFound();
  $app().innerHTML = html;
  window.scrollTo({top:0, behavior:'instant' in window ? 'instant' : 'auto'});
  updateActiveNav(path);
  attachPageHandlers();
  announceRoute(path);
}

function updateActiveNav(path){
  document.querySelectorAll('nav.main-nav a').forEach(a => {
    const href = a.getAttribute('href').slice(1);
    a.classList.toggle('active', href === path || (href !== '/' && path.startsWith(href)));
    if(a.classList.contains('active')) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  });
}
function announceRoute(path){
  const live = document.getElementById('route-announcer');
  if(live) live.textContent = 'Navigated to ' + (path === '/' ? 'Home' : path.replace(/[\/-]/g,' ').trim());
}

/* ---------------------------- page-level interactions ---------------------------- */

function attachPageHandlers(){
  // Bookmark toggles
  $app().querySelectorAll('[data-bookmark]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const id = btn.getAttribute('data-bookmark');
      const now = Store.toggleBookmark(id);
      showToast(now ? 'Bookmarked' : 'Bookmark removed');
      render();
    });
  });

  // Mark complete
  $app().querySelectorAll('[data-mark-complete]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-mark-complete');
      const now = Store.toggleCompleted(id);
      showToast(now ? 'Marked as complete 🎉' : 'Unmarked');
      render();
    });
  });

  // Tabs
  $app().querySelectorAll('.tab-btn').forEach(tb => {
    tb.addEventListener('click', () => {
      const idx = tb.getAttribute('data-tab');
      $app().querySelectorAll('.tab-btn').forEach(x=>{ x.classList.remove('active'); x.setAttribute('aria-selected','false'); });
      $app().querySelectorAll('.tab-panel').forEach(x=>x.classList.remove('active'));
      tb.classList.add('active'); tb.setAttribute('aria-selected','true');
      $app().querySelector(`.tab-panel[data-panel="${idx}"]`).classList.add('active');
    });
  });

  // Objective checkboxes
  $app().querySelectorAll('[data-check-book]').forEach(cb => {
    cb.addEventListener('change', () => {
      const bookId = cb.getAttribute('data-check-book');
      const idx = cb.getAttribute('data-check-idx');
      Store.setCheck(bookId, idx, cb.checked);
      const label = cb.nextElementSibling;
      if(label) label.classList.toggle('done', cb.checked);
      const total = byId(bookId).workbook.objectives.length;
      const pct = Store.bookProgress(bookId, total);
      const bar = document.querySelector('.progress-fill');
      const lbl = document.querySelector(`[data-progress-label="${bookId}"]`);
      if(bar) bar.style.width = pct + '%';
      if(lbl) lbl.textContent = pct + '%';
    });
  });

  // Notes autosave (debounced)
  $app().querySelectorAll('[data-notes-book]').forEach(ta => {
    let t;
    ta.addEventListener('input', () => {
      clearTimeout(t);
      t = setTimeout(() => { Store.setNote(ta.getAttribute('data-notes-book'), ta.value); showToast('Notes saved'); }, 700);
    });
  });

  // Filters — tier (books page)
  $app().querySelectorAll('[data-filter-tier]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tier = btn.getAttribute('data-filter-tier');
      location.hash = '#/books' + (tier ? `?tier=${tier}` : '');
    });
  });
  // Filters — channel (videos page)
  $app().querySelectorAll('[data-filter-channel]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ch = btn.getAttribute('data-filter-channel');
      location.hash = '#/videos' + (ch ? `?channel=${encodeURIComponent(ch)}` : '');
    });
  });

  // Lazy-load YouTube embeds
  $app().querySelectorAll('[data-yt-load]').forEach(el => {
    el.addEventListener('click', () => {
      const id = el.getAttribute('data-yt-load');
      const wrap = el.closest('[data-yt-slot]');
      wrap.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1" title="YouTube video player" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    });
  });

  // Journal form
  const jf = document.getElementById('journal-form');
  if(jf){
    jf.addEventListener('submit', (e) => {
      e.preventDefault();
      const book = document.getElementById('jf-book').value;
      const tag = document.getElementById('jf-tag').value.trim();
      const notes = document.getElementById('jf-notes').value.trim();
      if(!notes){ showToast('Add a note before saving'); return; }
      Store.addJournalEntry({ book: book || null, tag, notes, date: new Date().toISOString() });
      showToast('Journal entry saved');
      render();
    });
  }
  $app().querySelectorAll('[data-delete-journal]').forEach(btn => {
    btn.addEventListener('click', () => { Store.deleteJournalEntry(btn.getAttribute('data-delete-journal')); render(); });
  });
}

/* ---------------------------- global chrome: header, theme, search, scroll ---------------------------- */

const NAV_ITEMS = [
  ['#/', 'Home'], ['#/roadmap', 'Roadmap'], ['#/topics', 'Topics'],
  ['#/books', 'Books'], ['#/videos', 'Videos'], ['#/journal', 'Journal'],
  ['#/resources', 'Resources'], ['#/about', 'About'],
];

function buildHeader(){
  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `
    <div class="header-inner">
      <a class="brand" href="#/">
        <svg class="brand-mark" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linecap="round"><path d="M6 3v3M6 8v13M18 6v3M18 11v10"/><rect x="4" y="6" width="4" height="8" rx="1" fill="var(--gold)" stroke="none"/><rect x="16" y="3" width="4" height="8" rx="1" fill="var(--teal)" stroke="none"/></svg>
        <span>PROJECT APEX<small>Institutional Trading Portal</small></span>
      </a>
      <nav class="main-nav" aria-label="Primary">
        ${NAV_ITEMS.map(([h,l]) => `<a href="${h}">${l}</a>`).join('')}
      </nav>
      <div class="header-actions">
        <button class="search-trigger" id="search-open" aria-haspopup="dialog">
          ${icon('search')} Search… <kbd>⌘K</kbd>
        </button>
        <button class="icon-btn" id="theme-toggle" aria-label="Toggle color theme">${icon('moon')}</button>
      </div>
    </div>`;
  document.body.prepend(header);
}

function buildFooter(){
  const footer = document.createElement('footer');
  footer.innerHTML = `
    <div class="wrap">
      <div class="footer-grid">
        <div>
          <h4>Project APEX</h4>
          <p class="text-faint" style="max-width:34ch;font-size:.86rem;">An institutional trading knowledge portal built from a 13-book curated curriculum and its video companion.</p>
        </div>
        <div><h4>Learn</h4>
          <a href="#/roadmap">Roadmap</a><a href="#/books">Books</a><a href="#/topics">Topics</a><a href="#/videos">Videos</a>
        </div>
        <div><h4>Practice</h4>
          <a href="#/journal">Trading Journal</a><a href="#/resources">Study Schedule</a>
        </div>
        <div><h4>Reference</h4>
          <a href="#/resources">Bibliography</a><a href="#/about">About</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>Educational content only — not financial advice.</span>
        <span>Built with a static-first, no-backend architecture. Deployed on Cloudflare Pages.</span>
      </div>
    </div>`;
  document.body.appendChild(footer);
}

function initTheme(){
  const saved = Store.getTheme();
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  const theme = saved || (prefersLight ? 'light' : 'dark');
  applyTheme(theme);
  document.getElementById('theme-toggle').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  });
}
function applyTheme(theme){
  document.documentElement.setAttribute('data-theme', theme);
  Store.setTheme(theme);
  const btn = document.getElementById('theme-toggle');
  if(btn) btn.innerHTML = theme === 'dark' ? icon('moon') : icon('sun');
}

function initScrollChrome(){
  const bar = document.getElementById('scroll-progress');
  const topBtn = document.getElementById('scroll-top-btn');
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    bar.style.width = (isFinite(scrolled) ? scrolled : 0) + '%';
    topBtn.classList.toggle('show', h.scrollTop > 500);
  }, { passive: true });
  topBtn.addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));
}

let toastTimer;
function showToast(msg){
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ---------------------------- search ---------------------------- */

function buildSearchIndex(){
  const idx = [];
  BOOKS.forEach(b => idx.push({ type:'Book', title:b.title, desc:b.author+' · '+b.primaryTopic, route:`#/book/${b.id}`,
    hay:[b.title,b.author,b.primaryTopic,...b.keyConcepts,...b.coreLessons].join(' ').toLowerCase() }));
  TOPICS.forEach(t => idx.push({ type:'Topic', title:t.name, desc:t.intro, route:`#/topic/${t.slug}`,
    hay:[t.name,t.intro].join(' ').toLowerCase() }));
  BOOKS.forEach(b => b.videos.forEach(v => idx.push({ type:'Video', title:v.title, desc:v.channel+' · from '+b.title, route:`#/book/${b.id}`,
    hay:[v.title,v.channel,b.title].join(' ').toLowerCase() })));
  return idx;
}
let SEARCH_INDEX = null;
function runSearch(q){
  if(!SEARCH_INDEX) SEARCH_INDEX = buildSearchIndex();
  q = q.trim().toLowerCase();
  if(!q) return [];
  return SEARCH_INDEX.filter(e => e.hay.includes(q)).slice(0,30);
}

function initSearch(){
  const overlay = document.getElementById('search-overlay');
  const input = document.getElementById('search-input');
  const results = document.getElementById('search-results');
  const open = () => { overlay.classList.add('open'); input.value=''; renderResults([]); setTimeout(()=>input.focus(),10); };
  const close = () => overlay.classList.remove('open');

  document.getElementById('search-open').addEventListener('click', open);
  overlay.addEventListener('click', (e) => { if(e.target === overlay) close(); });
  document.addEventListener('keydown', (e) => {
    if((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='k'){ e.preventDefault(); open(); }
    else if(e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA'){ e.preventDefault(); open(); }
    else if(e.key === 'Escape') close();
  });
  input.addEventListener('input', () => renderResults(runSearch(input.value)));

  function renderResults(list){
    if(!list.length){
      results.innerHTML = input.value.trim() ? `<div class="search-empty">No results for "${esc(input.value)}"</div>` : `<div class="search-empty">Search books, topics, videos, and concepts…</div>`;
      return;
    }
    results.innerHTML = list.map(r => `<a class="search-result" href="${r.route}">
      <div class="r-type">${r.type}</div>
      <div class="r-title">${esc(r.title)}</div>
      <div class="r-desc">${esc(r.desc)}</div>
    </a>`).join('');
    results.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
  }
}

/* ---------------------------- boot ---------------------------- */

function boot(){
  buildHeader();
  buildFooter();
  initTheme();
  initScrollChrome();
  initSearch();
  window.addEventListener('hashchange', render);
  render();
}
document.addEventListener('DOMContentLoaded', boot);
