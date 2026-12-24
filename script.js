document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ==========================================
  // ELISE'S DESKTOP — MAIN CONTROLS
  // ==========================================

  const SELF_SN = 'SainT_cumsALOT666';
  let topZ = 50;
  let dragState = null;
  let activeDmUser = null;

  const byId = (id) => document.getElementById(id);

  // ==========================================
  // MENU BAR LIVE CLOCK
  // ==========================================

  function updateMenuClock() {
    const clock = byId('menubar-clock');
    if (!clock) return;

    const now = new Date();
    const weekday = now.toLocaleDateString('en-US', { weekday: 'short' });
    const month = now.toLocaleDateString('en-US', { month: 'short' });
    const day = now.getDate();
    const time = now.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    clock.textContent = `${weekday} ${month} ${day}  ${time}`;
  }

  updateMenuClock();
  setInterval(updateMenuClock, 1000);

  // ==========================================
  // WINDOW MANAGEMENT
  // ==========================================

  // Keep topZ above any initial inline/CSS z-index on .window elements
  document.querySelectorAll('.window').forEach((win) => {
    const computedZ = parseInt(window.getComputedStyle(win).zIndex, 10);
    if (!Number.isNaN(computedZ) && computedZ >= topZ) {
      topZ = computedZ;
    }
  });

  function focusWindow(win) {
    if (!win) return;

    topZ += 1;
    win.style.zIndex = String(topZ);

    const title = win.querySelector('.title');
    const activeApp = byId('active-app-name');

    if (title && activeApp) {
      activeApp.textContent = title.textContent.split('—')[0].trim();
    }
  }

  function openPreview(src, title = 'Preview') {
    if (!src) return;
    const img = byId('preview-img');
    const heading = byId('preview-title');
    if (img) img.src = src;
    if (heading) heading.textContent = `${title} — Preview`;
    openWindow('win-preview');
  }

  function openWindow(id) {
    const win = byId(id);
    if (!win) return;

    win.classList.remove('hidden');
    win.style.display = '';
    focusWindow(win);
  }

  function closeWindow(id) {
    const win = byId(id);
    if (!win) return;

    win.classList.add('hidden');
    win.style.display = '';
  }

  function dismissInvite(targetWindow) {
    const overlay = byId('invite-overlay');

    if (overlay) {
      overlay.classList.add('hidden');
      overlay.style.display = 'none';
    }

    openWindow(targetWindow);
  }
  // ==========================================
  // INVITATION SCREEN
  // ==========================================

  byId('btn-accept')?.addEventListener('click', () => {
    dismissInvite('win-chatroom');

    const badge = byId('aim-badge');
    if (badge) badge.style.display = 'none';
  });

  byId('btn-decline')?.addEventListener('click', () => {
    dismissInvite('win-finder');
  });

  // ==========================================
  // DESKTOP CLICK EVENTS
  // ==========================================

  document.addEventListener('click', (event) => {
    const openButton = event.target.closest('[data-open]');

    if (openButton) {
      openWindow(openButton.dataset.open);
      return;
    }

    const closeButton = event.target.closest('[data-close]');

    if (closeButton) {
      closeWindow(closeButton.dataset.close);
      return;
    }

    const clickedWindow = event.target.closest('.window');

    if (clickedWindow) {
      focusWindow(clickedWindow);
    }
  });

  // ==========================================
  // DRAGGABLE WINDOWS
  // ==========================================

  document.addEventListener('pointerdown', (event) => {
    const titlebar = event.target.closest('[data-drag]');

    if (!titlebar || event.target.closest('button')) return;

    const win = byId(titlebar.dataset.drag);
    if (!win || win.classList.contains('hidden')) return;

    focusWindow(win);

    const rect = win.getBoundingClientRect();

    dragState = {
      win,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
    };

    titlebar.setPointerCapture?.(event.pointerId);
  });

  document.addEventListener('pointermove', (event) => {
    if (!dragState) return;

    const { win, offsetX, offsetY } = dragState;

    const maxLeft = window.innerWidth - 100;
    const maxTop = window.innerHeight - 70;

    const left = Math.max(0, Math.min(maxLeft, event.clientX - offsetX));
    const top = Math.max(24, Math.min(maxTop, event.clientY - offsetY));

    win.style.left = left + 'px';
    win.style.top = top + 'px';
    win.style.transform = 'none';
  });

  document.addEventListener('pointerup', () => {
    dragState = null;
  });

  document.addEventListener('pointercancel', () => {
    dragState = null;
  });

  // ==========================================
  // SAFARI BROWSER & SEARCH HISTORY (STANDALONE)
  // ==========================================

  (() => {
    'use strict';

    const BROWSER_HISTORY_KEY = 'elise_panther_browser_history_v1';

    const byId = (id) => document.getElementById(id);

    const defaultBrowserHistoryQueries = [
      'lebanese restaurants near me',
      'how to get cigarette smell out of clothes',
      'what does it mean when someone avoids kissing you',
      'how to make smoky eye make up last all night',
      'Cruel Intentions soundtrack tracklist',
      'vintage rings online',
      'how to make your hair look flat',
      'best dark nail polish',
      'The Virgin Suicides soundtrack',
      'The Cure Lovesong lyrics',
      'best perfume woody notes',
      'can you be in love with your bestfriend',
      'how to remove hickeys',
      'hickeys vs mosquito bite',
      'how to remove lipstick from a white shirt',
      'signs someone is falling out of love',
      'can you love someone and still resent them',
      'how to make mixed CD for someone',
      'alternative fashion magazine 2004',
      'chain necklace silver vintage',
    ];

    const browserBookmarks = [
      'MySpace',
      'LiveJournal',
      'Urban Outfittters',
      'PJ Harvey Official Website',
      'Sleater-Kinney Official Website',
      'VH1',
      'Google Images',
      'Photobucket',
      'The New York Times',
      'AllMusic',
      'eBay',
      'IMDb',
    ];

    const bookmarkDetails = {
      MySpace:
        '<h3>MySpace</h3><p>Top 8 locked. Last profile update by 99per_cent_Angel at 4:12 PM.</p>',
      LiveJournal:
        '<h3>LiveJournal</h3><p>Friends-only entry: "don’t leave the camera on after midnight."</p>',
      'Urban Outfittters':
        '<h3>Urban Outfittters</h3><p>Saved: corduroy skirt, sheer tights, silver layered chain.</p>',
      'PJ Harvey Official Website':
        '<h3>PJ Harvey</h3><p>Uh Huh Her tour dates & archive press notes.</p>',
      'Sleater-Kinney Official Website':
        '<h3>Sleater-Kinney</h3><p>Discography & lyrics index.</p>',
      VH1: '<h3>VH1</h3><p>Top 20 Countdown — late night reruns.</p>',
      'Google Images':
        '<h3>Google Images</h3><p>Cached thumbnails: vintage rings, 2004 editorial scans.</p>',
      Photobucket:
        '<h3>Photobucket</h3><p>Album /elise_oct04 — 3 private uploads.</p>',
      'The New York Times':
        '<h3>The New York Times</h3><p>Arts & metro briefs archive.</p>',
      AllMusic: '<h3>AllMusic</h3><p>Soundtrack credits & user reviews.</p>',
      eBay: '<h3>eBay</h3><p>Watchlist: sterling silver vintage ring (ends tonight).</p>',
      IMDb: '<h3>IMDb</h3><p>Cast trivia & soundtrack listings.</p>',
    };

    const searchDetails = {
      'lebanese restaurants near me':
        '<h3>Sherlock Local — Lebanese</h3><p>Cedar Table (14th St) — mezze, garlic toum, pita. Bookmarked for late dinner after the ball.</p>',
      'how to get cigarette smell out of clothes':
        '<h3>Quick Fix</h3><p>Hang garments outside to air out, mist lightly with fabric spray, or wash cold with baking soda. Do not trap smoke in the closet.</p>',
      'what does it mean when someone avoids kissing you':
        '<h3>Thread Archive</h3><p>Usually distance, guilt, or trying not to cross a line they already regret crossing. Check if their texts got shorter too.</p>',
      'how to make smoky eye make up last all night':
        '<h3>Beauty Notes</h3><p>Set cream kohl with matte charcoal shadow, blot lids first, and keep cotton swabs handy for under-eye fallout.</p>',
      'cruel intentions soundtrack tracklist':
        '<h3>Cruel Intentions (OST)</h3><p>Placebo — "Every You Every Me", Blur — "Coffee & TV", Fatboy Slim — "Praise You", The Verve — "Bitter Sweet Symphony".</p>',
      'vintage rings online':
        '<h3>Saved Listings</h3><p>Sterling band with oxidized engraving; tarnished silver signet (seller notes minor surface scratches).</p>',
      'how to make your hair look flat':
        '<h3>Styling Tip</h3><p>Smooth crown with a boar-bristle brush, skip root volume mousse, and pin the sides tight while damp.</p>',
      'best dark nail polish':
        '<h3>Swatches</h3><p>Deep oxblood, espresso brown, and glossy pitch black — two thin coats so it dries before leaving.</p>',
      'the virgin suicides soundtrack':
        '<h3>The Virgin Suicides (OST)</h3><p>Air — "Playground Love", Heart — "Magic Man", Todd Rundgren — "Hello It’s Me".</p>',
      'the cure lovesong lyrics':
        '<h3>The Cure — Lovesong</h3><p>Whenever I’m alone with you, you make me feel like I am home again...</p>',
      'best perfume woody notes':
        '<h3>Fragrance Index</h3><p>Dry cedar, smoked vetiver, and sandalwood — lingers longer on wool coats than on skin.</p>',
      'can you be in love with your bestfriend':
        '<h3>Forum Cache</h3><p>Yes, right up until one person starts reading every glance like a confession.</p>',
      'how to remove hickeys':
        '<h3>Care Guide</h3><p>Cold compress in the first 24 hours, then warm cloth later to help bruising fade. Concealer with a peach base helps.</p>',
      'hickeys vs mosquito bite':
        '<h3>Comparison</h3><p>Mosquito bites raise and itch fast; hickeys sit flat or mottled purple-red from broken capillaries.</p>',
      'how to remove lipstick from a white shirt':
        '<h3>Stain Log</h3><p>Blot from the outside in with micellar water or makeup remover before rinsing cold — hot water sets pigment.</p>',
      'signs someone is falling out of love':
        '<h3>Notes</h3><p>Delayed replies, dodging plans, and turning every small question into an argument.</p>',
      'can you love someone and still resent them':
        '<h3>Archive</h3><p>People hold both at once all the time, especially when loyalty outlasts honesty.</p>',
      'how to make mixed CD for someone':
        '<h3>CD-R Guide</h3><p>Keep it under 80 minutes, front-load two familiar tracks, and leave a quiet closer for the drive home.</p>',
      'alternative fashion magazine 2004':
        '<h3>Issue Index</h3><p>Oversized knits, thrift leather, smudged liner, and grainy flash editorials.</p>',
      'chain necklace silver vintage':
        '<h3>Catalog</h3><p>Box chain and curb links with lobster clasp; check hallmark stamps near the tag.</p>',
    };

    function escapeHtml(value) {
      return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    const browserPages = {
      'about:home': {
        title: 'Start Page',
        query: 'about:home',
        html: `<h3>Bookmarks</h3><ul>${browserBookmarks
          .map(
            (name) =>
              `<li><a href="#" data-nav="bookmark:${encodeURIComponent(
                name
              )}">${escapeHtml(name)}</a></li>`
          )
          .join('')}</ul>`,
      },
      'search:snapshot 11': {
        title: 'Search: snapshot 11',
        query: 'snapshot 11',
        html: '<h3>Cached Results (10/31/04)</h3><p><strong>Pictures/Snapshot 11.gif</strong> — Modified 11:16 PM. Referenced in DM by 99per_cent_Angel.</p>',
      },
      'search:lion chat': {
        title: 'Search: lion chat',
        query: 'lion chat',
        html: '<h3>Forum Archive</h3><p>Thread locked after amazzzingGrace joined. Check Mail for invite headers.</p>',
      },
      'search:trash 6pm': {
        title: 'Search: trash 6pm',
        query: 'trash 6pm',
        html: '<h3>Local Index</h3><p>deleted_chat.txt recovered on 10/30/04.</p>',
      },
    };

    function ensureBookmarkPage(target) {
      const name = decodeURIComponent(target.replace(/^bookmark:/, ''));
      if (!browserPages[target]) {
        browserPages[target] = {
          title: name,
          query: name,
          html:
            bookmarkDetails[name] ||
            `<h3>${escapeHtml(
              name
            )}</h3><p>10/31/04 local archive snapshot — cached bookmark view.</p>`,
        };
      }
      return target;
    }

    function ensureSearchPage(query) {
      const clean = query.trim();
      const lower = clean.toLowerCase();
      const slug = `search:${lower}`;
      if (!browserPages[slug]) {
        browserPages[slug] = {
          title: `Search: ${clean}`,
          query: clean,
          html:
            searchDetails[lower] ||
            `<h3>Cached Search Results</h3><p><strong>Query:</strong> ${escapeHtml(
              clean
            )}</p><p>10/31/04 local archive snapshot — no live external results available.</p>`,
        };
      }
      return slug;
    }

    function buildSeedHistory() {
      return defaultBrowserHistoryQueries.map((query, index) => {
        const target = ensureSearchPage(query);
        const minute = String(33 - Math.min(index, 30)).padStart(2, '0');
        return {
          target,
          label: `Search: ${query}`,
          time: `5:${minute} PM`,
        };
      });
    }

    function loadBrowserHistory() {
      try {
        const raw = localStorage.getItem(BROWSER_HISTORY_KEY);
        if (raw === null) {
          const seeded = buildSeedHistory();
          localStorage.setItem(BROWSER_HISTORY_KEY, JSON.stringify(seeded));
          return seeded;
        }
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          parsed.forEach((entry) => {
            if (entry?.target?.startsWith('bookmark:')) {
              ensureBookmarkPage(entry.target);
            } else if (entry?.target?.startsWith('search:')) {
              ensureSearchPage(entry.target.replace(/^search:/, ''));
            }
          });
          return parsed;
        }
        const seeded = buildSeedHistory();
        localStorage.setItem(BROWSER_HISTORY_KEY, JSON.stringify(seeded));
        return seeded;
      } catch {
        return buildSeedHistory();
      }
    }

    let browserHistory = loadBrowserHistory();
    let navStack = ['about:home'];
    let navIndex = 0;

    function saveBrowserHistory() {
      try {
        localStorage.setItem(
          BROWSER_HISTORY_KEY,
          JSON.stringify(browserHistory)
        );
      } catch {}
    }

    function updateNavButtons() {
      const backBtn = byId('browser-back');
      const forwardBtn = byId('browser-forward');
      if (backBtn) backBtn.disabled = navIndex <= 0;
      if (forwardBtn) forwardBtn.disabled = navIndex >= navStack.length - 1;
    }

    function renderBrowserHistory(activeTarget = null) {
      const list = byId('browser-history-list');
      if (!list) return;
      list.innerHTML = '';

      if (!browserHistory.length) {
        list.innerHTML = '<p style="color:#64748b">No history yet.</p>';
        return;
      }

      browserHistory.forEach((entry) => {
        const row = document.createElement('div');
        row.className =
          'history-entry' + (entry.target === activeTarget ? ' active' : '');

        const label = document.createElement('div');
        label.textContent = entry.label;

        const time = document.createElement('time');
        time.textContent = entry.time;

        row.append(label, time);
        row.addEventListener('click', () =>
          navigateBrowser(entry.target, false)
        );
        list.appendChild(row);
      });
    }

    function resolveTarget(rawInput) {
      const trimmed = rawInput.trim();
      if (!trimmed) return 'about:home';
      if (trimmed.startsWith('bookmark:')) return ensureBookmarkPage(trimmed);
      if (browserPages[trimmed]) return trimmed;

      const lower = trimmed.toLowerCase();
      const matchKey = Object.keys(browserPages).find(
        (k) => k.startsWith('search:') && k.includes(lower)
      );
      if (matchKey) return matchKey;

      return ensureSearchPage(trimmed);
    }

    function navigateBrowser(target, recordHistory = true) {
      const resolved = target.startsWith('bookmark:')
        ? ensureBookmarkPage(target)
        : target.startsWith('search:')
        ? ensureSearchPage(target.replace(/^search:/, ''))
        : target;
      const page = browserPages[resolved] || browserPages['about:home'];
      const viewport = byId('browser-viewport');
      const urlInput = byId('browser-url');
      const titleEl = byId('browser-title');

      if (viewport) viewport.innerHTML = page.html;
      if (urlInput) urlInput.value = page.query;
      if (titleEl) titleEl.textContent = `Safari — ${page.title}`;

      if (recordHistory) {
        navStack = navStack.slice(0, navIndex + 1);
        navStack.push(resolved);
        navIndex = navStack.length - 1;

        browserHistory.unshift({
          target: resolved,
          label: resolved.startsWith('bookmark:')
            ? page.title
            : `Search: ${page.query}`,
          time: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        });
        browserHistory = browserHistory.slice(0, 40);
        saveBrowserHistory();
      }

      updateNavButtons();
      renderBrowserHistory(resolved);
    }

    function initSafari() {
      const form = byId('browser-form');
      if (!form || form.dataset.safariBound === 'true') return;
      form.dataset.safariBound = 'true';

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = byId('browser-url');
        if (!input) return;
        navigateBrowser(resolveTarget(input.value), true);
      });

      byId('browser-back')?.addEventListener('click', () => {
        if (navIndex <= 0) return;
        navIndex--;
        navigateBrowser(navStack[navIndex], false);
      });

      byId('browser-forward')?.addEventListener('click', () => {
        if (navIndex >= navStack.length - 1) return;
        navIndex++;
        navigateBrowser(navStack[navIndex], false);
      });

      byId('browser-history-toggle')?.addEventListener('click', () => {
        byId('browser-history-panel')?.classList.toggle('hidden');
      });

      byId('browser-clear-history')?.addEventListener('click', () => {
        browserHistory = [];
        saveBrowserHistory();
        renderBrowserHistory(navStack[navIndex] || null);
      });

      byId('browser-viewport')?.addEventListener('click', (e) => {
        const link = e.target.closest('[data-nav]');
        if (!link) return;
        e.preventDefault();
        navigateBrowser(link.dataset.nav, true);
      });

      renderBrowserHistory('about:home');
      navigateBrowser('about:home', false);
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initSafari, { once: true });
    } else {
      initSafari();
    }
  })();

  // ==========================================
  // MULTI-NOTE TEXTEDIT
  // ==========================================

  const defaultNotes = [
    {
      name: 'notes_2.txt',
      text: "Oct 31, 2004 — 5:30 PM\n\nDon't forget to check the Photo Booth clips before anyone else sees them. -Anya",
    },
    {
      name: 'project_notes.txt',
      text: 'Keep the Photo Booth clips backed up.',
    },
    {
      name: 'anyfasgdhfgsg.txt',
      text: 'i just want to say that...',
    },
    {
      name: 'meeting.txt',
      text: 'when will this end',
    },
    {
      name: 'lions_meeting_oct_14.txt',
      text: 'Oct 14, 2004 — 4:32 PM\n\nWinter formal participation still pending. Finalize choreography by Friday. Remind everyone about uniforms. We have discussed the formation changes three times already. Please stop changing things.',
    },
    {
      name: 'things_i_dont_understand.txt',
      text: "Oct 15, 2004 — 11:18 PM\n\nPeople who apologize just to end an argument. People who say they don't care but remember every little thing. People who expect honesty but get offended when they receive it.",
    },
    {
      name: 'films_to_watch.txt',
      text: 'Oct 16, 2004\n\nThe Virgin Suicides\nLost in Translation\nThirteen\nGhost World\nSecretary\nBefore Sunrise\nThe Dreamers\n\nWatch these when I have an entire afternoon to myself.',
    },
    {
      name: 'things_to_buy.txt',
      text: "Oct 17, 2004\n\nBlack eyeliner. Silver rings. Burgundy nail polish. New camera film. PJ Harvey CD. Black tights. Birthday present for Mom. Don't spend everything at Urban Outfitters.",
    },
    {
      name: 'songs_for_the_car.txt',
      text: 'Oct 18, 2004\n\nGlory Box — Portishead\nThis Is Love — PJ Harvey\nAva Adore — The Smashing Pumpkins\nCriminal — Fiona Apple\nLovesong — The Cure\n#1 Crush — Garbage\n\nBurn a new CD. No repeated artists this time.',
    },
    {
      name: 'random_observations.txt',
      text: "Oct 19, 2004 — 10:46 PM\n\nSome people are only nice when they're being watched. You can tell a lot about someone by the way they talk about people who aren't around. Being wanted and being understood are two different things.",
    },
    {
      name: 'reminders.txt',
      text: 'Oct 20, 2004\n\nCall Sarah.\nReturn the borrowed CD.\nPick up black tights.\nBuy film before Saturday.\nAsk Coach about Friday.\nMom needs the car by eight.\nCall Grandma.',
    },
    {
      name: 'questions.txt',
      text: "Oct 21, 2004 — 12:14 AM\n\nWhy is it easier to tell strangers the truth?\nCan you be happy for someone and still be hurt by them?\nHow do you know when you're asking for too much?\nWhy do people wait until they're about to lose something before they appreciate it?",
    },
    {
      name: 'dont_forget.txt',
      text: "Oct 22, 2004\n\nDon't make excuses for people.\nStop checking.\nRemember what actually happened, not what you hoped happened.\nDon't confuse attention with affection.",
    },
    {
      name: 'untitled_3.txt',
      text: "Oct 23, 2004 — 1:07 AM\n\nI don't think being difficult to understand is the same as being complicated. Sometimes I don't want an explanation. I want someone to have thought about it before they hurt me.",
    },
    {
      name: 'weekend_plans.txt',
      text: "Oct 24, 2004\n\nSaturday: rehearsal, return library books, find somewhere to eat after practice. Sunday: family lunch. Maybe go into the city if I can borrow the car. Don't tell everyone about the plans yet.",
    },
    {
      name: 'photography.txt',
      text: 'Oct 25, 2004\n\nBuy 35mm film. Check the old photographs. Ask about getting the last roll developed. Take more pictures of ordinary things. They usually turn out better than the ones you plan.',
    },
    {
      name: 'private.txt',
      text: "Oct 26, 2004 — 11:52 PM\n\nI remember things people probably don't even remember saying. I wish I didn't sometimes.",
    },
    {
      name: 'a.txt',
      text: 'philippians 1:3',
    },
  ];

  function loadSavedNotes() {
    try {
      const raw = localStorage.getItem(NOTES_STORAGE_KEY);
      if (!raw) return [...defaultNotes];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length
        ? parsed
        : [...defaultNotes];
    } catch {
      return [...defaultNotes];
    }
  }

  const notesStore = loadSavedNotes();
  let activeNoteIndex = 0;

  function saveNotes() {
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notesStore));
    } catch {}
  }

  function renderNotesList() {
    const list = byId('notes-list');
    if (!list) return;
    list.innerHTML = '';

    notesStore.forEach((note, idx) => {
      const row = document.createElement('div');
      row.className = 'note-row' + (idx === activeNoteIndex ? ' active' : '');
      row.textContent = note.name;
      row.addEventListener('click', () => openNoteByIndex(idx, false));
      list.appendChild(row);
    });
  }

  function openNoteByIndex(index, shouldOpenWindow = true) {
    const note = notesStore[index];
    if (!note) return;

    activeNoteIndex = index;
    if (byId('notes-title')) {
      byId('notes-title').textContent = `${note.name} — TextEdit`;
    }
    if (byId('notes-area')) {
      byId('notes-area').value = note.text;
    }
    renderNotesList();
    if (shouldOpenWindow) openWindow('win-notes');
  }

  function openOrCreateNote(name, text = '') {
    const existingIndex = notesStore.findIndex((n) => n.name === name);
    if (existingIndex !== -1) {
      if (text && !notesStore[existingIndex].text) {
        notesStore[existingIndex].text = text;
        saveNotes();
      }
      openNoteByIndex(existingIndex, true);
      return;
    }

    notesStore.unshift({ name, text });
    saveNotes();
    openNoteByIndex(0, true);
  }

  byId('notes-area')?.addEventListener('input', (event) => {
    if (!notesStore[activeNoteIndex]) return;
    notesStore[activeNoteIndex].text = event.target.value;
    saveNotes();
  });

  byId('notes-new-btn')?.addEventListener('click', () => {
    const num = notesStore.length + 1;
    openOrCreateNote(`note_${num}.txt`, '');
  });

  renderNotesList();
  openNoteByIndex(0, false);

  // ==========================================
  // AIM CHAT & PRIVATE MESSAGES (DMs)
  // ==========================================

  const dmConversations = {
    '99per_cent_Angel': [
      { from: '99per_cent_Angel', cls: 'purple', text: 'hey' },
      {
        from: '99per_cent_Angel',
        cls: 'purple',
        text: 'are u actually alone in ur room rn?',
      },
      {
        from: SELF_SN,
        cls: 'hotpink',
        text: 'yeah why are u acting so weird tonight',
      },
      {
        from: '99per_cent_Angel',
        cls: 'purple',
        text: 'stop acting dumb u know why',
      },
      {
        from: '99per_cent_Angel',
        cls: 'purple',
        text: 'i told u not to leave the webcam running last night',
      },
      { from: SELF_SN, cls: 'hotpink', text: 'i deleted it!!' },
      {
        from: '99per_cent_Angel',
        cls: 'purple',
        text: 'no u didnt. i literally saw Snapshot 11 in ur folder earlier',
      },
      {
        from: SELF_SN,
        cls: 'hotpink',
        text: "wait how the hell do u even know what's in my folder",
      },
      {
        from: '99per_cent_Angel',
        cls: 'purple',
        text: "because i'm trying to save BOTH of our asses Elise",
      },
      {
        from: '99per_cent_Angel',
        cls: 'purple',
        text: 'if Brit or Katie sees that timestamp we are dead',
      },
      { from: SELF_SN, cls: 'hotpink', text: "you're scaring me rn" },
      {
        from: '99per_cent_Angel',
        cls: 'purple',
        text: "good. stay in the private chat and DON'T say anything about last night",
      },
      {
        from: '99per_cent_Angel',
        cls: 'purple',
        text: 'and wipe ur trash before 6pm. seriously.',
      },
      {
        from: '99per_cent_Angel',
        cls: 'purple',
        text: 'do NOT open Snapshot 11 while everyone is watching',
      },
      {
        from: '99per_cent_Angel',
        cls: 'purple',
        text: 'join the private chat when u can. c u later',
      },
    ],

    SeNdKaTiENuDeZ6969: [
      { from: 'SeNdKaTiENuDeZ6969', cls: 'purple', text: 'yo elise' },
      {
        from: 'SeNdKaTiENuDeZ6969',
        cls: 'purple',
        text: 'u actually believe this haunted chatroom bullshit??',
      },
      {
        from: SELF_SN,
        cls: 'hotpink',
        text: "no lmao they're just freaking themselves out",
      },
      { from: 'SeNdKaTiENuDeZ6969', cls: 'purple', text: 'fr. wait though' },
      {
        from: 'SeNdKaTiENuDeZ6969',
        cls: 'purple',
        text: 'why is anya being so quiet in the main chat',
      },
      { from: SELF_SN, cls: 'hotpink', text: 'idk probably lagging' },
      {
        from: 'SeNdKaTiENuDeZ6969',
        cls: 'purple',
        text: "nah she's definitely hiding smth. i'm gonna ask her",
      },
    ],

    itsBriTny: [
      {
        from: 'itsBriTny',
        cls: 'blue',
        text: 'did u see what Maddie just typed??',
      },
      { from: SELF_SN, cls: 'hotpink', text: 'she is literally spiraling' },
      {
        from: 'itsBriTny',
        cls: 'blue',
        text: 'lowkey scared tho. are we still meeting later?',
      },
    ],

    lilballetbaby: [
      {
        from: 'lilballetbaby',
        cls: 'pink',
        text: 'elise pls tell me u heard that too',
      },
      {
        from: 'lilballetbaby',
        cls: 'pink',
        text: 'she just popped up in the room out of nowhere',
      },
    ],
  };

  function appendChatLine(log, sender, cls, text) {
    const paragraph = document.createElement('p');
    const username = document.createElement('span');
    username.className = `sn ${cls}`;
    username.textContent = `${sender}:`;

    paragraph.appendChild(username);
    paragraph.appendChild(document.createTextNode(' ' + text));
    log.appendChild(paragraph);
    log.scrollTop = log.scrollHeight;
  }

  function openDM(username) {
    activeDmUser = username;
    const title = byId('dm-title');
    const log = byId('dm-log');
    const input = byId('dm-input');

    if (title) title.textContent = `${username} — Instant Message`;
    if (input) input.placeholder = `Message ${username} as ${SELF_SN}...`;
    if (!log) return;

    log.innerHTML = '';
    const msgs = dmConversations[username] || [
      {
        from: 'System',
        cls: 'navy',
        text: `No previous messages with ${username}.`,
      },
    ];

    msgs.forEach((m) => appendChatLine(log, m.from, m.cls, m.text));
    openWindow('win-dm');
  }

  document.querySelectorAll('.buddy-item').forEach((item) => {
    const name = item.textContent.trim();
    if (!name || name === SELF_SN || item.classList.contains('self')) return;
    item.addEventListener('click', () => openDM(name));
  });

  byId('chat-form')?.addEventListener('submit', (event) => {
    event.preventDefault();

    const input = byId('chat-input');
    const log = byId('chat-log');

    if (!input || !log) return;

    const message = input.value.trim();
    if (!message) return;

    appendChatLine(log, SELF_SN, 'hotpink', message);

    input.value = '';
    input.focus();
  });

  byId('dm-form')?.addEventListener('submit', (event) => {
    event.preventDefault();

    const input = byId('dm-input');
    const log = byId('dm-log');

    if (!input || !log || !activeDmUser) return;

    const message = input.value.trim();
    if (!message) return;

    appendChatLine(log, SELF_SN, 'hotpink', message);

    if (!dmConversations[activeDmUser]) dmConversations[activeDmUser] = [];
    dmConversations[activeDmUser].push({
      from: SELF_SN,
      cls: 'hotpink',
      text: message,
    });

    input.value = '';
    input.focus();
  });

  // ==========================================
  // FINDER FOLDER CONTENTS
  // ==========================================

  const folders = {
    documents: [
      {
        name: 'project folder',
        icon: '📁',
        label: 'label-red',
        doc: 'project_notes.txt',
        text: '...',
      },
      {
        name: 'reminders',
        icon: '📄',
        label: 'label-blue',
        doc: 'letter.txt',
        text: 'Check Trash before 6 PM.',
      },
      {
        name: 'meeting notes',
        icon: '📄',
        label: 'label-green',
        doc: 'meeting.txt',
        text: "Do not mention Lion's Private Chat. 3:58 PM — Rehearsal schedule discussed again. No final decision. We have already discussed this twice.",
      },
      {
        name: 'notes.txt',
        icon: '📝',
        open: 'win-notes',
      },
    ],
    documents: [
      // School
      {
        name: 'English_Essay_Final.doc',
        icon: '📄',
        label: 'label-blue',
        doc: 'English_Essay_Final.doc',
        text: '[School] English_Essay_Final.doc — Final draft due before period 3.',
      },
      {
        name: 'History_Notes_October.doc',
        icon: '📄',
        label: 'label-blue',
        doc: 'History_Notes_October.doc',
        text: '[School] History_Notes_October.doc — Review chapter 7 timeline.',
      },
      {
        name: 'Lions_Meeting_Minutes_10-14-04.doc',
        icon: '📄',
        label: 'label-blue',
        doc: 'Lions_Meeting_Minutes_10-14-04.doc',
        text: '[School] Lions_Meeting_Minutes_10-14-04.doc — Quorum noted; budget pending.',
      },
      {
        name: 'Dance_Team_Attendance.xls',
        icon: '📊',
        label: 'label-green',
        doc: 'Dance_Team_Attendance.xls',
        text: '[School] Dance_Team_Attendance.xls — Fall practices logged.',
      },
      {
        name: 'The_Crucible_Reading_Notes.doc',
        icon: '📄',
        label: 'label-blue',
        doc: 'The_Crucible_Reading_Notes.doc',
        text: '[School] The_Crucible_Reading_Notes.doc — Act III motifs & annotations.',
      },
      {
        name: 'College_Prospects.doc',
        icon: '📄',
        label: 'label-blue',
        doc: 'College_Prospects.doc',
        text: '[School] College_Prospects.doc — Campus tour dates & essay prompts.',
      },

      // Lions
      {
        name: 'Winter_Formal_Choreography.doc',
        icon: '📄',
        label: 'label-red',
        doc: 'Winter_Formal_Choreography.doc',
        text: '[Lions] Winter_Formal_Choreography.doc — Opening formation cues.',
      },
      {
        name: 'Pep_Rally_Setlist.doc',
        icon: '📄',
        label: 'label-red',
        doc: 'Pep_Rally_Setlist.doc',
        text: '[Lions] Pep_Rally_Setlist.doc — 3-minute medley order.',
      },
      {
        name: 'Lions_Meeting_Minutes.doc',
        icon: '📄',
        label: 'label-red',
        doc: 'Lions_Meeting_Minutes.doc',
        text: '[Lions] Lions_Meeting_Minutes.doc — Locker check reminders.',
      },
      {
        name: 'Uniform_Requirements.doc',
        icon: '📄',
        label: 'label-red',
        doc: 'Uniform_Requirements.doc',
        text: '[Lions] Uniform_Requirements.doc — Tights, hair pins, no extra jewelry.',
      },
      {
        name: 'Rehearsal_Schedule_October.doc',
        icon: '📄',
        label: 'label-red',
        doc: 'Rehearsal_Schedule_October.doc',
        text: '[Lions] Rehearsal_Schedule_October.doc — Gym B after 4:00 PM.',
      },

      // Personal
      {
        name: 'journal_09-28-04.doc',
        icon: '📓',
        label: 'label-green',
        doc: 'journal_09-28-04.doc',
        text: '[Personal] journal_09-28-04.doc — Late entry; don’t leave the camera on.',
      },
      {
        name: 'things_i_wont_say.doc',
        icon: '📓',
        label: 'label-green',
        doc: 'things_i_wont_say.doc',
        text: '[Personal] things_i_wont_say.doc — Unsent drafts.',
      },
      {
        name: 'letters_never_sent.doc',
        icon: '✉️',
        label: 'label-green',
        doc: 'letters_never_sent.doc',
        text: '[Personal] letters_never_sent.doc — Archived.',
      },
      {
        name: 'birthday_list.doc',
        icon: '📄',
        label: 'label-green',
        doc: 'birthday_list.doc',
        text: '[Personal] birthday_list.doc — October & November reminders.',
      },
      {
        name: 'important_dates.doc',
        icon: '📄',
        label: 'label-green',
        doc: 'important_dates.doc',
        text: '[Personal] important_dates.doc — 10/30, 10/31, 6:00 PM check.',
      },
      { name: 'notes.txt', icon: '📝', open: 'win-notes' },

      // Music
      {
        name: 'mix_cd_01_tracklist.doc',
        icon: '💿',
        label: 'label-blue',
        doc: 'mix_cd_01_tracklist.doc',
        text: '[Music] mix_cd_01_tracklist.doc — 74 mins, CD-R burned.',
      },
      {
        name: 'songs_for_driving.doc',
        icon: '💿',
        label: 'label-blue',
        doc: 'songs_for_driving.doc',
        text: '[Music] songs_for_driving.doc — Night highway queue.',
      },
      {
        name: 'songs_i_cant_listen_to.doc',
        icon: '💿',
        label: 'label-blue',
        doc: 'songs_i_cant_listen_to.doc',
        text: '[Music] songs_i_cant_listen_to.doc — Skip.',
      },
      {
        name: 'PJ_Harvey_Favorites.doc',
        icon: '💿',
        label: 'label-blue',
        doc: 'PJ_Harvey_Favorites.doc',
        text: '[Music] PJ_Harvey_Favorites.doc — B-sides & live cuts.',
      },
      {
        name: 'untitled_playlist.wpl',
        icon: '🎵',
        label: 'label-blue',
        doc: 'untitled_playlist.wpl',
        text: '[Music] untitled_playlist.wpl — Local playlist export.',
      },

      // Pictures
      {
        name: 'elise.jpg',
        icon: '🖼️',
        doc: 'elise.jpg',
        text: '[Pictures] elise.jpg — Cached thumbnail preview placeholder.',
      },
      {
        name: 'IMG_2041.jpg',
        icon: '🖼️',
        doc: 'IMG_2041.jpg',
        text: '[Pictures] IMG_2041.jpg — Cached thumbnail preview placeholder.',
      },
      {
        name: 'girls_night.jpg',
        icon: '🖼️',
        doc: 'girls_night.jpg',
        text: '[Pictures] girls_night.jpg — Cached thumbnail preview placeholder.',
      },
      {
        name: 'silver_jewelry.jpg',
        icon: '🖼️',
        doc: 'silver_jewelry.jpg',
        text: '[Pictures] silver_jewelry.jpg — Cached thumbnail preview placeholder.',
      },
      {
        name: 'film_photography.jpg',
        icon: '🖼️',
        doc: 'film_photography.jpg',
        text: '[Pictures] film_photography.jpg — Cached thumbnail preview placeholder.',
      },
      {
        name: 'dont_delete.jpg',
        icon: '🖼️',
        label: 'label-red',
        doc: 'dont_delete.jpg',
        text: '[Pictures] dont_delete.jpg — Cached thumbnail preview placeholder.',
      },

      // Miscellaneous
      {
        name: 'Map_to_Sarahs_House.doc',
        icon: '🗺️',
        doc: 'Map_to_Sarahs_House.doc',
        text: '[Misc] Map_to_Sarahs_House.doc — Take the side street past the diner.',
      },
      {
        name: 'Lebanese_Recipes.doc',
        icon: '📄',
        doc: 'Lebanese_Recipes.doc',
        text: '[Misc] Lebanese_Recipes.doc — Garlic toum, tabbouleh, pita.',
      },
      {
        name: 'Film_List_2004.doc',
        icon: '🎬',
        doc: 'Film_List_2004.doc',
        text: '[Misc] Film_List_2004.doc — Rewatch notes & OST picks.',
      },
      {
        name: 'Vintage_Shopping_Links.doc',
        icon: '📄',
        doc: 'Vintage_Shopping_Links.doc',
        text: '[Misc] Vintage_Shopping_Links.doc — Saved thrift & auction tabs.',
      },
      {
        name: 'Christmas_Gift_Ideas.doc',
        icon: '📄',
        doc: 'Christmas_Gift_Ideas.doc',
        text: '[Misc] Christmas_Gift_Ideas.doc — Draft list.',
      },
    ],

    pictures: [
      {
        name: 'Snapshot 7',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/fa/c5/92/fac592465907c7b113585cfee3f88b26.jpg',
      },
      {
        name: '01',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/4c/b4/9f/4cb49f38365ab7215fea0f441979630f.jpg',
      },
      {
        name: 'Snapshot 1',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/50/ac/5f/50ac5f11a6537f54757f3a8356e85cb4.jpg',
      },
      {
        name: 'Snapshot 2',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/e6/de/ef/e6deef302c3ac63a91a20ea3fece4088.jpg',
      },
      {
        name: 'Snapshot 3',
        icon: '🖼️',
        src: 'https://i.pinimg.com/1200x/2d/50/5e/2d505efe6e035e44daec466ec2d8f20c.jpg',
      },
      {
        name: 'Snapshot 4',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/0d/3f/e8/0d3fe846182f10b6a861d53004a2b53c.jpg',
      },
      {
        name: 'Snapshot 5',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/a3/90/8a/a3908afe84f57a88d1596dae016557ee.jpg',
      },
      {
        name: '02',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/87/16/1d/87161dfe043076a0f6fe9b238c691af3.jpg',
      },
      {
        name: '03',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/31/04/cb/3104cb3146e99f52a2e1c000580fb269.jpg',
      },
      {
        name: '04',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/5b/4b/57/5b4b5784b4d9d7010d74488f19f802e5.jpg',
      },
      {
        name: '05',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/6c/c4/dd/6cc4ddc76bd4f5b2ff77740a2434238a.jpg',
      },
      {
        name: '06',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/d6/71/63/d67163e81466b6211fa551da99ae7729.jpg',
      },
      {
        name: '07',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/35/2b/a3/352ba3ea1dacbabf7c21f493ab55bf96.jpg',
      },
      {
        name: '08',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/60/73/d4/6073d4abcd9dc7ddab69a4ebc2dd218c.jpg',
      },
      {
        name: '09',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/7a/db/1e/7adb1e9736acea8675a4ea6061238c40.jpg',
      },
      {
        name: '10',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/5e/75/3c/5e753c0cbbce39bc91fc9f3d668fa4e8.jpg',
      },
      {
        name: 'cam 1',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/f0/d4/c9/f0d4c970332680bad047f0e7ebedba1f.jpg',
      },
      {
        name: 'cam 2',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/38/98/7d/38987de50a6573055a849349175c274b.jpg',
      },
      {
        name: 'cam 3',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/73/c7/3a/73c73a5fa5fb3b861a2db812271c5fb8.jpg',
      },
      {
        name: 'cam 4',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/d6/e5/8a/d6e58a92ce5cd982192f2251d1ea8acf.jpg',
      },
      {
        name: 'a.l.',
        icon: '🖼️',
        src: 'https://i.pinimg.com/1200x/28/b6/07/28b607f0019d7d2f0d6642b0a15cf2a0.jpg',
      },
      {
        name: '222.',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/55/01/66/550166b176556fc73a28e8d71f10c9b2.jpg',
      },
      {
        name: 'asndasy.',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/b7/3a/48/b73a4815c2147bbc5e8f461a96de4a45.jpg',
      },
      {
        name: '11.',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/48/92/c9/4892c964f36365cacdb5634adc3f59a2.jpg',
      },
      {
        name: 'ip.img1.',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/cf/13/70/cf1370bd6c76338eb3752a6ca092793b.jpg',
      },
      {
        name: 'ip.img2.',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/5b/8b/a7/5b8ba7471dc8fc98c0fe96f099a0a7ea.jpg',
      },
      {
        name: 'ip.img3.',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/fc/83/86/fc838670d7d3a1fe3e68000916f3dc53.jpg',
      },
      {
        name: 'ip.img4.',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/38/d4/6c/38d46c8e85f78005d666386481eb1930.jpg',
      },
      {
        name: 'ip.img5.',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/86/fb/00/86fb0050caac5946a0bf2a51cbb0da58.jpg',
      },
      {
        name: 'ip.img6.',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/57/71/8d/57718d33b45a27988c5e274b970ed100.jpg',
      },
      {
        name: 'DIGC001.',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/b2/8c/9d/b28c9d375a45519f7045d1435c4b477e.jpg',
      },
      {
        name: 'DIGC002.',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/35/8e/3e/358e3e3b6167d164e402f1da2e0a5de8.jpg',
      },
      {
        name: 'DIGC003.',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/71/f8/0b/71f80b77346214798331158d59f5e0b5.jpg',
      },
      {
        name: 'DIGC004.',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/0c/55/f8/0c55f8ba1a3f87ac6cd4c452546b8c17.jpg',
      },
      {
        name: 'DIGC005.',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/40/51/48/405148966f028c21e8bf5fa28001b723.jpg',
      },
      {
        name: 'DIGC006.',
        icon: '🖼️',
        src: 'https://i.pinimg.com/736x/0f/d3/28/0fd32829bc6e5a470860ef36f0240ccd.jpg',
      },
      {
        name: 'Snapshot 11',
        icon: '🎞️',
        src: 'https://i.pinimg.com/originals/08/45/fd/0845fd4427937d2530da561f44708f10.gif',
      },
    ],
    trash: [
      {
        name: 'deleted_chat.txt',
        icon: '📄',
        label: 'label-red',
        doc: 'deleted_chat.txt',
        text: '[Recovered 10/30/04]\n99per_cent_Angel: C u at the comfrot room?',
      },
    ],
  };

  function openDocument(name, text = '') {
    const titleEl = byId('docviewer-title');
    const bodyEl = byId('docviewer-body');
    if (titleEl) titleEl.textContent = `${name} — Document`;
    if (bodyEl) bodyEl.textContent = text;
    openWindow('win-docviewer');
  }

  function renderFolder(folderName) {
    const grid = byId('finder-grid');
    if (!grid) return;

    const items = folders[folderName] || folders.documents;

    if (byId('finder-title')) {
      byId('finder-title').textContent =
        folderName.charAt(0).toUpperCase() + folderName.slice(1);
    }

    if (byId('finder-status')) {
      byId(
        'finder-status'
      ).textContent = `${items.length} items, 22.2 GB available`;
    }

    grid.innerHTML = '';

    document.querySelectorAll('.sb-item').forEach((item) => {
      item.classList.toggle('active', item.dataset.folder === folderName);
    });

    items.forEach((item) => {
      const element = document.createElement('div');
      element.className = 'f-item';

      const icon = document.createElement('div');
      icon.className = 'f-icon';
      icon.textContent = item.icon;

      const name = document.createElement('span');
      name.className = 'f-name ' + (item.label || '');
      name.textContent = item.name;

      element.append(icon, name);

      element.addEventListener('click', (event) => {
        event.stopPropagation();

        if (item.src) {
          openPreview(item.src, item.name);
          return;
        }

        if (item.open) {
          openWindow(item.open);
          return;
        }

        if (item.doc) {
          openDocument(item.doc, item.text || '');
        }
      });

      grid.appendChild(element);
    });
  }

  document.querySelectorAll('.sb-item').forEach((item) => {
    item.addEventListener('click', () => {
      renderFolder(item.dataset.folder);
    });
  });

  renderFolder('documents');

  // ==========================================
  // MAIL APPLICATION
  // ==========================================

  const emails = [
    {
      from: '99per_cent_Angel',
      subject: "Lion's Private Chat",
      body: 'Join me in this Chat before everyone starts freaking out.',
    },
    {
      from: '99per_cent_Angel',
      subject: 'Hi?',
      body: 'Hey. Missed u.',
    },
    {
      from: 'SeNdKaTiENuDeZ6969',
      subject: 'WYA',
      body: 'Meeting later 4 the ball',
    },
    {
      from: 'itsBriTny',
      subject: 'halloween tonight',
      body: 'Are we still meeting up later? Everyone in the chat is acting weird.',
    },
  ];

  const mailList = byId('mail-list');

  function selectMail(index) {
    const email = emails[index];
    if (!email) return;

    const reader = byId('mail-reader');

    if (reader) {
      reader.textContent =
        `From: ${email.from}\n` + `Subject: ${email.subject}\n\n` + email.body;
    }

    document.querySelectorAll('.mail-row').forEach((row, i) => {
      row.classList.toggle('active', i === index);
    });
  }

  if (mailList) {
    mailList.innerHTML = '';

    emails.forEach((email, index) => {
      const row = document.createElement('div');
      row.className = 'mail-row';
      row.textContent = `${email.from} — ${email.subject}`;

      row.addEventListener('click', () => {
        selectMail(index);
      });

      mailList.appendChild(row);
    });

    selectMail(0);
  }

  // ==========================================
  // MUSIC STATION (iTunes — Audio Playlist)
  // ==========================================

  const tracks = [
    {
      title: 'Breakaway (X Factor UK)',
      artist: 'Kelly Clarkson',
      src: 'https://music.apple.com/us/song/breakaway/275765378',
    },
    {
      title: 'Bring Me To Life',
      artist: 'Evanescence',
      src: 'https://music.apple.com/us/album/bring-me-to-life-synthesis-single/1710206460',
    },
    {
      title: 'All The Things She Said',
      artist: 't.A.T.u.',
      src: 'https://example.com/track-2.mp3',
    },
    {
      title: 'Girlfriend',
      artist: 'Avril Lavigne',
      src: 'https://example.com/track-2.mp3',
    },
    {
      title: 'Perfume',
      artist: 'Britney Spears',
      src: 'https://example.com/track-2.mp3',
    },
    {
      title: 'Slumber Party',
      artist: 'Ashnikko',
      src: 'https://example.com/track-3.mp3',
    },
    {
      title: 'Girls Like Girls',
      artist: 'Hayley Kiyoko',
      src: 'https://example.com/track-4.mp3',
    },
    {
      title: "Lover, You Should've Come Over",
      artist: 'Jeff Buckley',
      src: 'https://example.com/track-5.mp3',
    },
    {
      title: 'High and Dry',
      artist: 'Radiohead',
      src: 'https://example.com/track-6.mp3',
    },
    {
      title: 'Promiscuous',
      artist: 'Nelly Furtado',
      src: 'https://example.com/track-7.mp3',
    },
    {
      title: 'Womanizer',
      artist: 'Britney Spears',
      src: 'https://example.com/track-8.mp3',
    },
    {
      title: 'Like a G6',
      artist: 'Far East Movement',
      src: 'https://example.com/track-9.mp3',
    },
    {
      title: 'Good Girls Go Bad',
      artist: 'Cobra Starship',
      src: 'https://example.com/track-10.mp3',
    },
    {
      title: 'SOS',
      artist: 'Rihanna',
      src: 'https://example.com/track-11.mp3',
    },
    {
      title: 'Maneater',
      artist: 'Nelly Furtado',
      src: 'https://example.com/track-12.mp3',
    },
    {
      title: 'I Kissed a Girl',
      artist: 'Katy Perry',
      src: 'https://example.com/track-13.mp3',
    },
    {
      title: 'Thinking of You',
      artist: 'Katy Perry',
      src: 'https://example.com/track-14.mp3',
    },
    {
      title: 'Party in the U.S.A.',
      artist: 'Miley Cyrus',
      src: 'https://example.com/track-15.mp3',
    },
    {
      title: 'Oops (Oh My)',
      artist: 'Tweet feat. Missy Elliott',
      src: 'https://example.com/track-16.mp3',
    },
    {
      title: 'Toxic',
      artist: 'Britney Spears',
      src: 'https://example.com/track-17.mp3',
    },
  ];

  const musicAudio = byId('music-audio');
  const musicTitle = byId('music-title');
  const musicArtist = byId('music-artist');
  const musicPlaylist = byId('music-playlist');
  const musicPlayBtn = byId('music-play');
  let currentTrackIndex = 0;

  function renderPlaylist() {
    if (!musicPlaylist) return;
    musicPlaylist.innerHTML = '';

    tracks.forEach((track, index) => {
      const row = document.createElement('div');
      row.className =
        'music-track' + (index === currentTrackIndex ? ' active' : '');
      row.textContent = `${track.title} — ${track.artist}`;
      row.addEventListener('click', () => loadTrack(index, true));
      musicPlaylist.appendChild(row);
    });
  }

  function loadTrack(index, shouldPlay = false) {
    const track = tracks[index];
    if (!track || !musicAudio) return;

    currentTrackIndex = index;
    musicAudio.src = track.src;
    if (musicTitle) musicTitle.textContent = track.title;
    if (musicArtist) musicArtist.textContent = track.artist;
    renderPlaylist();

    if (shouldPlay) {
      musicAudio.play().catch(() => {});
      if (musicPlayBtn) musicPlayBtn.textContent = 'Pause';
    }
  }

  musicPlayBtn?.addEventListener('click', () => {
    if (!musicAudio) return;
    if (musicAudio.paused) {
      musicAudio.play().catch(() => {});
      musicPlayBtn.textContent = 'Pause';
    } else {
      musicAudio.pause();
      musicPlayBtn.textContent = 'Play';
    }
  });

  byId('music-prev')?.addEventListener('click', () => {
    const nextIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
    loadTrack(nextIndex, true);
  });

  byId('music-next')?.addEventListener('click', () => {
    const nextIndex = (currentTrackIndex + 1) % tracks.length;
    loadTrack(nextIndex, true);
  });

  musicAudio?.addEventListener('ended', () => {
    const nextIndex = (currentTrackIndex + 1) % tracks.length;
    loadTrack(nextIndex, true);
  });

  renderPlaylist();
  loadTrack(0, false);

  // ==========================================
  // PHOTO BOOTH — REAL WEBCAM
  // ==========================================

  let cameraStream = null;
  const pbVideo = byId('pb-video');
  const pbImg = byId('pb-main-img');
  const pbCanvas = byId('pb-canvas');
  const pbStrip = byId('pb-strip');

  async function startCamera() {
    if (!pbVideo) return;
    pbImg?.classList.add('hidden');
    pbVideo.classList.remove('hidden');

    if (cameraStream) return;

    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
      pbVideo.srcObject = cameraStream;
    } catch (err) {
      alert('Camera access denied or unavailable. Check browser permissions.');
    }
  }

  function stopCamera() {
    if (!cameraStream) return;
    cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
    if (pbVideo) pbVideo.srcObject = null;
  }

  document.querySelectorAll('[data-open="win-photobooth"]').forEach((btn) => {
    btn.addEventListener('click', () => startCamera());
  });

  document.querySelectorAll('[data-close="win-photobooth"]').forEach((btn) => {
    btn.addEventListener('click', () => stopCamera());
  });

  byId('pb-live-btn')?.addEventListener('click', () => startCamera());

  byId('pb-snap-btn')?.addEventListener('click', () => {
    if (!pbVideo || !pbCanvas || !pbStrip || !cameraStream) return;

    pbCanvas.width = pbVideo.videoWidth || 460;
    pbCanvas.height = pbVideo.videoHeight || 220;
    const ctx = pbCanvas.getContext('2d');
    ctx.save();
    ctx.translate(pbCanvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(pbVideo, 0, 0, pbCanvas.width, pbCanvas.height);
    ctx.restore();

    const dataUrl = pbCanvas.toDataURL('image/png');
    const count = pbStrip.children.length + 1;

    const thumb = document.createElement('div');
    thumb.className = 'pb-thumb';
    thumb.dataset.src = dataUrl;
    thumb.innerHTML = `<img src="${dataUrl}" alt="Snapshot ${count}" /><span>${count}</span>`;
    pbStrip.appendChild(thumb);
    pbStrip.scrollLeft = pbStrip.scrollWidth;
  });

  pbStrip?.addEventListener('click', (event) => {
    const thumb = event.target.closest('.pb-thumb');
    if (!thumb) return;

    event.preventDefault();
    event.stopPropagation();

    const src =
      thumb.dataset.src || thumb.querySelector('img')?.getAttribute('src');
    const label = thumb.querySelector('span')?.textContent?.trim();
    openPreview(src, label ? `Snapshot ${label}` : 'Snapshot');
  });

  // ==========================================
  // INITIAL DESKTOP STATE
  // ==========================================

  document.querySelectorAll('.window').forEach((win) => {
    if (!win.classList.contains('hidden')) {
      focusWindow(win);
    }
  });
});
if (item.note) {
  openOrCreateNote(item.note, item.text || '');
}
(() => {
  'use strict';

  const DESIGN_WIDTH = 1280;

  function fitMobileDesktop() {
    const stage =
      document.getElementById('desktop-stage') ||
      document.querySelector('.desktop-scale-stage') ||
      document.querySelector('.desktop');
    if (!stage) return;

    if (window.innerWidth > 900) {
      stage.style.width = '';
      stage.style.height = '';
      stage.style.transform = '';
      stage.style.transformOrigin = '';
      return;
    }

    const scale = window.innerWidth / DESIGN_WIDTH;
    const heightNeeded = Math.ceil(window.innerHeight / scale);

    stage.style.width = `${DESIGN_WIDTH}px`;
    stage.style.height = `${heightNeeded}px`;
    stage.style.transformOrigin = 'top left';
    stage.style.transform = `scale(${scale})`;
  }

  window.addEventListener('resize', fitMobileDesktop, { passive: true });
  window.addEventListener('orientationchange', fitMobileDesktop, { passive: true });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fitMobileDesktop, { once: true });
  } else {
    fitMobileDesktop();
  }
})();