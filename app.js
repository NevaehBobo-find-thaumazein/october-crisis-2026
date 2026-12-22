/* ==========================================================================
   Psychoanalysis of Group TV — Minimalist BFMTV Broadcast War Room
   F12-Safe Non-Destructive DOM + Direct Edit Mode + Giant SVG Arc Gauges
   ========================================================================== */

(function () {
  'use strict';

  const ARC_LEN = Math.PI * 88; // ~276.46 for semicircular arc r=88

  const FACTIONS_6 = [
    {
      id: 'students', num: '01', name: '高中生代表', side: 'protest', weight: 1,
      superego: '迫使政府正面承諾補足師資與校舍經費，讓教室不再空著。',
      pressure: '未成年人缺乏政治話語權，純粹和平請願極易被體制無視。',
      theory: '【情境論】主體性受阻下，暴力成為被看見的最後手段。'
    },
    {
      id: 'cfdt', num: '02', name: '改良派工會 (CFDT)', side: 'protest', weight: 1,
      superego: '爭取公務員解凍薪資，且「必須與街頭暴力明確切割」。',
      pressure: '街頭失控若不表態切割，會立刻喪失社會大眾支持。',
      theory: '【路線分歧】溫和切割與街頭破壞並存將導致運動正當性撕裂。'
    },
    {
      id: 'cgt', num: '03', name: '激進派工會 (CGT)', side: 'protest', weight: 1,
      superego: '透過全國跨業大罷工力挺學生，逼迫政府撤回緊縮預算。',
      pressure: '政府若寸步不讓，基層會員將質疑罷工無效。',
      theory: '【夜間性的超我】議會制衡薄弱下，走上街頭成為制度化施壓管道。'
    },
    {
      id: 'radicals', num: '04', name: '黃背心／激進派', side: 'protest', weight: 1,
      superego: '不信任體制內敷衍協商，必須製造震撼迫使巴黎菁英妥協。',
      pressure: '行動一旦失控，極易成為媒體與政客轉移焦點的替罪羊。',
      theory: '【替罪羊機制】暴力畫面讓結構性問題被簡化為單一歸因。'
    },
    {
      id: 'government', num: '05', name: '馬克宏政府', side: 'state', weight: 1,
      superego: '死守 2027 緊縮預算底線，絕不能在秩序上顯露軟弱。',
      pressure: '過度強硬將引爆跨階層大匯流與輿論反彈。',
      theory: '【道德盲視】預算表刪減 1,588 教職只是一行數字，卻化作無師教室。'
    },
    {
      id: 'police', num: '06', name: '鎮暴軍警', side: 'state', weight: 1,
      superego: '絕對服從國家命令、迅速恢復街頭秩序。',
      pressure: '面對縱火與同袍受傷，極易滑向「過剩服從」。',
      theory: '【代理人心態與去個人化】面罩與指令稀釋責任感，少年被簡化為威脅。'
    }
  ];

  const MERGED_STATE_FACTION = {
    id: 'state_merged', num: '05', name: '政府與鎮暴軍警', side: 'state', weight: 2,
    superego: '守住 2027 緊縮預算底線，同時迅速恢復街頭秩序、絕不示弱。',
    pressure: '過度強硬將引爆輿論反彈，且高壓局勢下極易滑向過剩服從。',
    theory: '【過剩服從與惡的平庸性】照章守住預算與秩序，傷害在一般程序裡完成。'
  };

  const EFFECTS = {
    protest: {
      1: { concession: 2, legitimacy: 5, collapse: 0 },
      2: { concession: 12, legitimacy: -5, collapse: 15 },
      3: { concession: 5, legitimacy: -20, collapse: 25 },
      4: { concession: -10, legitimacy: -35, collapse: 35 }
    },
    state: {
      1: { concession: 0, legitimacy: -5, collapse: 0 },
      2: { concession: 5, legitimacy: 0, collapse: 5 },
      3: { concession: -5, legitimacy: 5, collapse: 20 },
      4: { concession: -10, legitimacy: 15, collapse: 30 }
    }
  };

  const ROUNDS = [
    {
      num: 1,
      date: '8 月底 — 9 月底',
      title: '封校浪潮與 9/29 全國大罷工',
      brief: '馬約特省罷課蔓延至全法高中封校，賽納-聖但尼省 2/3 學校缺師資；9/29 公部門發動 150 場以上大罷工，逾百人被捕。',
      ticker: [
        '【8月底】馬約特省罷課蔓延至全法高中封校',
        '【9/29】公部門全國大罷工，全法逾 150 場示威、百人被捕',
        '【焦點】聖但尼市長：「暴力在某些情況下是可以被允許的。」'
      ]
    },
    {
      num: 2,
      date: '10 月上半',
      title: '少年重傷與拘留 7,950 人',
      brief: '工會與學生串連遊行擴大，累計拘留 7,950 人（85.2% 未成年），朗斯與圖爾爆發少年重傷，各工會路線分歧浮現。',
      ticker: [
        '【10/14】全國累計拘留 7,950 人，85.2% 為未成年人',
        '【傷亡】朗斯 15 歲少年斷手、圖爾 16 歲少年右眼失明',
        '【分歧】CGT 力挺前線，CFDT 主張溫和協商與切割暴力'
      ]
    },
    {
      num: 3,
      date: '10 月 17 日',
      title: '55 萬人上街、利摩日市政廳起火',
      brief: '全國 55 萬人湧上街頭，利摩日歷史市政廳起火，警方單日發射 2.2 萬枚催淚彈；新世界樂團在煙霧中合奏，政客開始指認替罪羊。',
      ticker: [
        '【10/17】全法 55 萬人上街，利摩日歷史市政廳起火',
        '【警方】單日發射 22,000 枚催淚彈；新世界樂團在煙霧中合奏 20 分鐘',
        '【替罪羊】暴力畫面傳開後，各方政客搶著指認歸咎對象'
      ]
    }
  ];

  const PREP_TICKER = [
    '【核心提問】暴力是否具有正當性？如果有的話會需要被規範嗎？如果沒有的話，在和平抗爭無效的情況之下，我們又該如何爭取自己的訴求呢？',
    '【背景】法國教育支出占 GDP 6%，卻因居住隔離與資源不均引發全法抗爭'
  ];

  const ENDINGS = {
    A: {
      code: 'A', tag: '結局 A · 暴力螺旋',
      headline: '巴黎陷入無盡宵禁：暴力螺旋吞噬訴求',
      deck: '全法主要城市進入夜間宵禁，替罪羊言論四起，缺師資與薪資訴求被濃煙淹沒。',
      lead: [
        '連續三波衝突使街頭徹底失序，公眾同情度跌破臨界點，原本的教育與勞工訴求完全失焦。',
        '政府順勢推動嚴厲收網法案；在政治喧囂背後，郊區教室裡依然沒有補齊老師。'
      ],
      psych: '<strong>吉拉爾《替罪羊》× 金巴多《路西法效應》</strong>：雙方在正義之名下彼此去人性化，最終由最缺乏聲音的邊緣群體承擔代價。'
    },
    B: {
      code: 'B', tag: '結局 B · 歷史性妥協',
      headline: '歷史性妥協：緊縮預算撤回，但裂痕猶存',
      deck: '精準的經濟阻斷與高漲社會正當性迫使愛麗舍宮重啟談判，成功避開大規模流血。',
      lead: [
        '抗議陣營將壓力鎖定於經濟命脈而非街頭破壞，迫使政府在失去民意支撐前撤回刪減條款。',
        '如同共和國廣場上的新世界樂團，群眾證明了另一種合奏可能——但深層結構裂痕仍待修補。'
      ],
      psych: '<strong>佛洛姆「積極自由」× 群體認同</strong>：透過共同訴求與節制協作形成強大施壓，而非滑向毀滅螺旋。'
    },
    C: {
      code: 'C', tag: '結局 C · 無聲僵局',
      headline: '無聲的僵局：教室裡依然沒有老師',
      deck: '抗議方始終維持克制，政府寸步不讓，緊縮預算照常過關，問題原地踏步。',
      lead: [
        '和平請願贏得口頭讚許，卻未能撼動財政底線。動員逐漸散去，預算刪減依舊生效。',
        '被壓抑的無力感在郊區校園持續發酵，成為下一場風暴的伏筆。'
      ],
      psych: '<strong>情境論 × 鮑曼「道德盲視」</strong>：體制反覆已讀不回，迫使被排除者追問——和平真的有用嗎？'
    },
    D: {
      code: 'D', tag: '結局 D · 貼近真實歷史',
      headline: '撕裂的共和國：流血換來的微薄讓步',
      deck: '衝突擴大後政府僅微調低階薪資，同時推動「破壞者付費」與 691 號法案立法收網。',
      lead: [
        '最貼近 2026 真實歷史的結局：政府象徵性讓步、工會認定誠意不足，嚴法讓群體逐漸散去。',
        '矛頭從教室轉向移民再轉向富豪，但「缺老師」的根本問題依然懸而未決。'
      ],
      psych: '<strong>鄂蘭「惡的平庸性」× 過剩服從</strong>：沒有人覺得自己在作惡，每個人都在執行自己的超我，卻共同走向撕裂。'
    }
  };

  // -------------------- STATE --------------------

  const state = {
    mode: 6,
    screen: 'broadcast',
    round: 1,
    concession: 0,
    legitimacy: 75,
    collapse: 10,
    lastDelta: { concession: 0, legitimacy: 0, collapse: 0 },
    choices: {},
    issuedCards: new Set(),
    history: [],
    firstRedLine: null,
    liveAlerts: [],
    muted: false,
    editMode: false,
    boardBuiltForMode: null,
    introTimer: { total: 90, remaining: 90, running: false, intervalId: null },
    timer: { total: 60, remaining: 60, running: false, intervalId: null },
    activeDossierId: null,
    activeQrRoleId: null,
    qrBaseUrl: '',
    roomCode: '',
    syncedRoles: new Set()
  };

  let syncBus = null;

  // -------------------- AUDIO --------------------

  const AudioEngine = {
    ctx: null,
    ensureCtx() {
      if (state.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    },
    playClick() {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.045);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    },
    playTick() {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(920, now);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    },
    playTimeUp() {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      [587.33, 440].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.18);
        gain.gain.setValueAtTime(0.14, now + i * 0.18);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.18 + 0.35);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + i * 0.18);
        osc.stop(now + i * 0.18 + 0.36);
      });
    },
    playBroadcastSting() {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      [330, 440, 659.25].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.065);
        gain.gain.setValueAtTime(0.09, now + i * 0.065);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.26);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + i * 0.065);
        osc.stop(now + i * 0.065 + 0.28);
      });
    },
    playAlarm() {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(540, now + i * 0.24);
        osc.frequency.linearRampToValueAtTime(370, now + i * 0.24 + 0.18);
        gain.gain.setValueAtTime(0.11, now + i * 0.24);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.24 + 0.2);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + i * 0.24);
        osc.stop(now + i * 0.24 + 0.21);
      }
    }
  };

  // -------------------- HELPERS --------------------

  const $ = (id) => document.getElementById(id);
  const clamp = (v, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(v)));
  const formatSigned = (n) => (n > 0 ? `+${n}%` : n < 0 ? `${n}%` : '0%');
  const formatClock = (sec) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  function getActiveFactions() {
    return state.mode === 5 ? [...FACTIONS_6.slice(0, 4), MERGED_STATE_FACTION] : FACTIONS_6;
  }

  // -------------------- DIRECT EDIT TEXT MODE (PERSISTED IN LOCALSTORAGE + F12 SUPPORT) --------------------

  const CUSTOM_TEXT_KEY = 'oct2026_custom_texts_v1';
  const EDITABLE_SELECTOR = [
    '.bfm-logo-main', '.bfm-main-headline', '.bfm-headline-sub', '.bfm-alerte-item',
    '.bc-panel-title', '.bc-role-name', '.bc-role-side',
    '.tl-badge', '.tl-time', '.tl-card strong',
    '.wr-event-headline', '.wr-event-brief', '.event-date', '.round-chip',
    '.hg-title', '.hg-status-line', '.fc-name', '.level-btn',
    '.rs-headline', '.res-outcome-item',
    '.hero-headline', '.np-headline', '.np-deck', '.np-lead-text', '.np-psych-box', '.np-quote-box'
  ].join(', ');

  function loadCustomTexts() {
    try {
      return JSON.parse(localStorage.getItem(CUSTOM_TEXT_KEY) || '{}');
    } catch (e) {
      return {};
    }
  }

  function saveCustomText(key, value) {
    try {
      const store = loadCustomTexts();
      store[key] = value;
      localStorage.setItem(CUSTOM_TEXT_KEY, JSON.stringify(store));
    } catch (e) {}
  }

  function getEditKey(el, idx) {
    if (el.id === 'eventTitle') return `round_${state.round}_title`;
    if (el.id === 'eventBriefLine') return `round_${state.round}_brief`;
    if (el.id === 'eventDate') return `round_${state.round}_date`;
    if (el.id) return `id_${el.id}`;
    const roleBtn = el.closest('[data-qr-role]');
    if (roleBtn) return `qr_${roleBtn.dataset.qrRole}_${el.className}`;
    const card = el.closest('[data-card-faction]');
    if (card) {
      const lv = el.dataset && el.dataset.lv ? `_lv${el.dataset.lv}` : '';
      return `fc_${card.dataset.cardFaction}_${el.className}${lv}`;
    }
    return `el_${el.tagName}_${idx}`;
  }

  function applySavedCustomTexts() {
    const store = loadCustomTexts();
    const nodes = document.querySelectorAll(EDITABLE_SELECTOR);
    nodes.forEach((el, idx) => {
      const key = getEditKey(el, idx);
      if (store[key] !== undefined) {
        el.textContent = store[key];
      }
    });
  }

  function saveAllEditableTexts() {
    const store = loadCustomTexts();
    const nodes = document.querySelectorAll(EDITABLE_SELECTOR);
    nodes.forEach((el, idx) => {
      if (el.dataset.edited === '1') {
        const key = getEditKey(el, idx);
        store[key] = el.textContent;
        delete el.dataset.edited;
      }
    });
    try {
      localStorage.setItem(CUSTOM_TEXT_KEY, JSON.stringify(store));
    } catch (e) {}
  }

  function toggleEditMode() {
    state.editMode = !state.editMode;
    document.body.classList.toggle('edit-text-mode', state.editMode);

    const nodes = document.querySelectorAll(EDITABLE_SELECTOR);
    if (state.editMode) {
      nodes.forEach((el, idx) => {
        el.setAttribute('contenteditable', 'true');
        el.setAttribute('spellcheck', 'false');
        el.oninput = () => {
          el.dataset.edited = '1';
          saveCustomText(getEditKey(el, idx), el.textContent);
        };
      });
    } else {
      saveAllEditableTexts();
      nodes.forEach((el) => {
        el.removeAttribute('contenteditable');
        el.oninput = null;
      });
    }

    ['btnEditText', 'btnEditTextIntro'].forEach((id) => {
      const btn = $(id);
      if (!btn) return;
      btn.classList.toggle('active-toggle', state.editMode);
      btn.textContent = state.editMode ? '✓ 完成並儲存' : '✎ 改字';
    });
  }

  // -------------------- INTRO 01:30 COUNTDOWN --------------------

  function renderIntroTimer() {
    const rem = state.introTimer.remaining;
    $('introTimerDisplay').textContent = formatClock(rem);
    $('introTimerBox').classList.toggle('urgent', rem <= 10 && rem > 0);
    $('introLiveDot').classList.toggle('running', state.introTimer.running);
    $('introTimerBtnIcon').textContent = state.introTimer.running ? '⏸' : '▶';
    $('introTimerBtnLabel').textContent = state.introTimer.running ? '暫停' : '1:30';
  }

  function stopIntroTimer() {
    if (state.introTimer.intervalId) {
      clearInterval(state.introTimer.intervalId);
      state.introTimer.intervalId = null;
    }
    state.introTimer.running = false;
    renderIntroTimer();
  }

  function resetIntroTimer() {
    stopIntroTimer();
    state.introTimer.remaining = state.introTimer.total;
    renderIntroTimer();
  }

  function toggleIntroTimer() {
    if (state.introTimer.running) { stopIntroTimer(); return; }
    if (state.introTimer.remaining <= 0) state.introTimer.remaining = state.introTimer.total;
    state.introTimer.running = true;
    renderIntroTimer();
    state.introTimer.intervalId = setInterval(() => {
      state.introTimer.remaining = Math.max(0, state.introTimer.remaining - 1);
      renderIntroTimer();
      if (state.introTimer.remaining <= 5 && state.introTimer.remaining > 0) AudioEngine.playTick();
      else if (state.introTimer.remaining === 0) { AudioEngine.playTimeUp(); stopIntroTimer(); }
    }, 1000);
  }

  // -------------------- QR CODE & BROADCAST ROLE GRID --------------------

  function getDefaultBaseUrl() {
    try {
      const url = new URL(window.location.href);
      const dir = url.pathname.replace(/[^/]*$/, '');
      if (url.protocol === 'file:') return `file://${dir}`.replace(/\/$/, '');
      return `${url.origin}${dir}`.replace(/\/$/, '');
    } catch (e) {
      return '';
    }
  }

  function getRoleUrl(roleId) {
    const base = (state.qrBaseUrl || getDefaultBaseUrl()).replace(/\/$/, '');
    const qs = `role=${roleId}&room=${encodeURIComponent(state.roomCode)}`;
    return base ? `${base}/role.html?${qs}` : `role.html?${qs}`;
  }

  function initRoomCode() {
    try {
      let code = localStorage.getItem('oct2026_room');
      if (!code) {
        code = 'r' + Math.random().toString(36).slice(2, 8);
        localStorage.setItem('oct2026_room', code);
      }
      state.roomCode = code;
    } catch (e) {
      state.roomCode = 'r' + Math.random().toString(36).slice(2, 8);
    }
  }

  function buildContributionMap(snap) {
    const map = {};
    if (!snap || !snap.breakdown) return map;
    snap.breakdown.forEach((b) => {
      map[b.id] = { lv: b.lv, c: b.c, l: b.l, x: b.x };
    });
    return map;
  }

  function buildCumulativeContributions() {
    const totals = {};
    state.history.forEach((snap) => {
      snap.breakdown.forEach((b) => {
        if (!totals[b.id]) totals[b.id] = { c: 0, l: 0, x: 0, maxLv: 0 };
        totals[b.id].c += b.c;
        totals[b.id].l += b.l;
        totals[b.id].x += b.x;
        totals[b.id].maxLv = Math.max(totals[b.id].maxLv, b.lv);
      });
    });
    return totals;
  }

  function broadcastRoomState(resetChoices = false) {
    if (!syncBus) return;
    let phase = 'lobby';
    if (state.screen === 'result') phase = 'result';
    else if (state.screen === 'warroom') phase = 'round';
    else if (state.screen === 'finale') phase = 'finale';

    const lastSnap = state.history.length > 0 ? state.history[state.history.length - 1] : null;
    const ending = phase === 'finale' ? evaluateEnding() : null;
    const payload = {
      phase,
      round: state.round,
      resetChoices: Boolean(resetChoices),
      metrics: {
        concession: state.concession,
        legitimacy: state.legitimacy,
        collapse: state.collapse
      },
      delta: { ...state.lastDelta },
      historyCount: state.history.length,
      lastRound: lastSnap ? lastSnap.round : 0,
      lastContrib: buildContributionMap(lastSnap),
      totalContrib: buildCumulativeContributions(),
      triggers: lastSnap ? lastSnap.triggers.map((t) => t.title) : [],
      endingTag: ending ? ending.tag : '',
      endingHeadline: ending ? ending.headline : '',
      endingDeck: ending ? ending.deck : '',
      ts: Date.now()
    };

    syncBus.publish('state', payload, true);
  }

  function initSyncBus() {
    if (!window.SyncBus) return;

    const updateStatusUI = (status) => {
      const live = status === 'connected';
      const label = live ? '手機同步' : '連線中';
      ['syncStatusIntro', 'syncStatusStudio'].forEach((id) => {
        const el = $(id);
        if (el) el.classList.toggle('live', live);
      });
      if ($('syncStatusIntroText')) $('syncStatusIntroText').textContent = label;
      if ($('syncStatusStudioText')) $('syncStatusStudioText').textContent = label;
    };

    syncBus = window.SyncBus.create(
      state.roomCode,
      (status) => {
        updateStatusUI(status);
        if (status === 'connected') {
          broadcastRoomState(false);
        }
      },
      (topic, data) => {
        if (!topic.startsWith('pick/') || !data || typeof data !== 'object') return;
        const lv = Number(data.lv);
        const pickRound = Number(data.round || state.round);
        if (lv < 1 || lv > 4) return;
        if (pickRound !== state.round) return;

        let targetId = data.role;
        if (state.mode === 5 && (targetId === 'government' || targetId === 'police')) {
          targetId = 'state_merged';
        }
        const valid = getActiveFactions().some((f) => f.id === targetId);
        if (!valid) return;

        state.choices[targetId] = lv;
        state.syncedRoles.add(targetId);
        AudioEngine.playClick();

        if (state.screen === 'warroom') {
          ensureFactionBoardBuilt();
          syncFactionBoardState();
          updateResolveButton();
        }
      }
    );

    syncBus.subscribe('pick/+');
  }

  function renderBroadcastRoleGrid() {
    const grid = $('broadcastRoleGrid');
    if (!grid) return;

    // Minimalist: ONLY QR code + side badge + bold Role Title
    grid.innerHTML = FACTIONS_6.map((f) => {
      const url = getRoleUrl(f.id);
      const qrSvg = window.MiniQR ? window.MiniQR.toSVG(url, 2) : '';
      const sideClass = f.side === 'state' ? 'state-side' : 'protest-side';
      return `
        <button class="bc-role-btn ${sideClass}" data-qr-role="${f.id}">
          <div class="bc-qr-wrap">${qrSvg}</div>
          <div class="bc-role-info">
            <div class="bc-role-meta">
              <span class="bc-role-num">#${f.num}</span>
              <span class="bc-role-side">${f.side === 'state' ? '國家機器' : '抗議陣營'}</span>
            </div>
            <div class="bc-role-name">${f.name}</div>
          </div>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('[data-qr-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.editMode) return;
        AudioEngine.playClick();
        openQrZoomModal(btn.dataset.qrRole);
      });
    });
  }

  function openQrZoomModal(roleId) {
    const f = FACTIONS_6.find((x) => x.id === roleId);
    if (!f) return;
    state.activeQrRoleId = roleId;
    const url = getRoleUrl(roleId);

    $('qrZoomSide').textContent = f.side === 'state' ? '國家機器 · ÉTAT' : '抗議陣營 · MOUVEMENT';
    $('qrZoomTitle').textContent = `${f.num}. ${f.name}`;
    $('qrZoomUrl').textContent = url;
    $('btnOpenRolePage').href = `role.html?role=${roleId}&room=${encodeURIComponent(state.roomCode)}`;
    $('qrZoomSvg').innerHTML = window.MiniQR ? window.MiniQR.toSVG(url, 3) : '';
    $('modalQrZoom').hidden = false;
  }

  function openQrConfigModal() {
    $('inputQrBaseUrl').value = state.qrBaseUrl;
    $('qrPreviewSample').textContent = getRoleUrl('students');
    $('modalQrConfig').hidden = false;
  }

  // -------------------- ATMOSPHERE, STEPPER & TICKER --------------------

  function updateAtmosphere() {
    const c = state.collapse;
    let level = 'calm', label = '事態穩定';
    if (c >= 70) { level = 'critical'; label = '全面失控警報'; }
    else if (c >= 35) { level = 'alert'; label = '衝突升溫警戒'; }
    document.body.dataset.tension = level;
    document.body.dataset.screen = state.screen;
    $('tensionLabel').textContent = label;
  }

  function updateStepper() {
    document.querySelectorAll('.step-pill').forEach((pill) => {
      const step = pill.dataset.step;
      pill.classList.remove('active', 'done');
      if (state.screen === 'prep' && step === 'prep') pill.classList.add('active');
      else if (state.screen === 'warroom' || state.screen === 'result') {
        if (step === 'prep') pill.classList.add('done');
        else if (Number(step) === state.round) pill.classList.add('active');
        else if (Number(step) < state.round) pill.classList.add('done');
      } else if (state.screen === 'finale') {
        if (step === 'finale') pill.classList.add('active');
        else pill.classList.add('done');
      }
    });
  }

  function updateTicker() {
    let items = [];
    if (state.screen === 'prep') items = PREP_TICKER;
    else if (state.screen === 'warroom' || state.screen === 'result') items = [...state.liveAlerts, ...ROUNDS[state.round - 1].ticker];
    else if (state.screen === 'finale') items = [`【頭版】${evaluateEnding().headline}`, ...state.liveAlerts];

    const track = $('tickerTrack');
    if (!track || items.length === 0) return;
    track.innerHTML = items
      .map((t) => `<span class="ticker-item ${t.startsWith('【緊急】') || t.startsWith('【頭版】') ? 'flash-alert' : ''}">${t}</span>`)
      .join('');
  }

  function showScreen(name) {
    state.screen = name;
    const isBroadcast = name === 'broadcast';
    $('screenBroadcast').classList.toggle('active', isBroadcast);
    $('studioShell').classList.toggle('active', !isBroadcast);

    if (!isBroadcast) {
      stopIntroTimer();
      document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
      if (name === 'prep') $('screenPrep').classList.add('active');
      if (name === 'warroom') $('screenWarroom').classList.add('active');
      if (name === 'result') $('screenResult').classList.add('active');
      if (name === 'finale') $('screenFinale').classList.add('active');
    } else {
      stopTimer();
    }

    updateAtmosphere();
    updateStepper();
    updateTicker();
    broadcastRoomState(false);
  }

  // -------------------- PREP SCREEN --------------------

  function renderPrepDossiers() {
    const grid = $('prepFactionGrid');
    const factions = getActiveFactions();
    grid.innerHTML = factions.map((f) => {
      const issued = state.issuedCards.has(f.id);
      const sideClass = f.side === 'state' ? 'state-side' : 'protest-side';
      const spanClass = state.mode === 5 && f.id === 'state_merged' ? 'merged-note' : '';
      return `
        <button class="dossier-card ${sideClass} ${spanClass}" data-dossier="${f.id}">
          <div class="dossier-card-top">
            <span class="dossier-num">#${f.num}</span>
            <span class="dossier-side-pill">${f.side === 'state' ? '國家機器' : '抗議陣營'}</span>
          </div>
          <div class="dossier-title">${f.name}</div>
          ${issued ? '<span class="issued-stamp">已領取 ✓</span>' : ''}
        </button>
      `;
    }).join('');

    grid.querySelectorAll('[data-dossier]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.editMode) return;
        AudioEngine.playClick();
        openDossierModal(btn.dataset.dossier);
      });
    });

    $('printSheet').innerHTML = factions.map((f) => `
      <div class="print-card">
        <h3>#${f.num} ${f.name}</h3>
        <p><strong>★ 秘密超我：</strong>${f.superego}</p>
        <p><strong>⚠ 情境壓力：</strong>${f.pressure}</p>
        <p>${f.theory}</p>
      </div>
    `).join('');
  }

  function openDossierModal(factionId) {
    const f = getActiveFactions().find((x) => x.id === factionId) || FACTIONS_6.find((x) => x.id === factionId);
    if (!f) return;
    state.activeDossierId = factionId;
    $('dossierSideTag').textContent = f.side === 'state' ? '國家機器' : '抗議陣營';
    $('dossierName').textContent = `${f.num}. ${f.name}`;
    $('dossierSuperego').textContent = f.superego;
    $('dossierPressure').textContent = f.pressure;
    $('dossierTheory').textContent = f.theory;
    $('modalDossier').hidden = false;
  }

  // -------------------- WAR ROOM (HERO GAUGES + F12-SAFE LEVEL N DECK) --------------------

  function renderWarRoom(updateRoundHeader = true) {
    if (updateRoundHeader) {
      const roundObj = ROUNDS[state.round - 1];
      const store = loadCustomTexts();
      $('roundChip').textContent = `ROUND ${roundObj.num} / 3`;
      $('eventDate').textContent = store[`round_${roundObj.num}_date`] || roundObj.date;
      $('eventTitle').textContent = store[`round_${roundObj.num}_title`] || roundObj.title;
      if ($('eventBriefLine')) {
        $('eventBriefLine').textContent = store[`round_${roundObj.num}_brief`] || roundObj.brief;
      }
    }

    renderGauges();
    ensureFactionBoardBuilt();
    applySavedCustomTexts();
    syncFactionBoardState();
    updateRedLineTracker();
    updateResolveButton();
    updateAtmosphere();
    updateStepper();
    updateTicker();
    broadcastRoomState(false);
  }

  function setArc(elId, pct) {
    const el = $(elId);
    if (!el) return;
    const offset = ARC_LEN * (1 - clamp(pct) / 100);
    el.style.strokeDasharray = ARC_LEN.toFixed(2);
    el.style.strokeDashoffset = offset.toFixed(2);
  }

  function renderGauges() {
    $('valConcession').textContent = state.concession;
    $('barConcession').style.width = `${state.concession}%`;
    setArc('arcConcession', state.concession);

    $('valLegitimacy').textContent = state.legitimacy;
    $('barLegitimacy').style.width = `${state.legitimacy}%`;
    setArc('arcLegitimacy', state.legitimacy);

    $('valCollapse').textContent = state.collapse;
    $('barCollapse').style.width = `${state.collapse}%`;
    setArc('arcCollapse', state.collapse);

    const setDelta = (elId, val, invert = false) => {
      const el = $(elId);
      if (state.history.length === 0 || val === 0) {
        el.textContent = '';
        el.className = 'hg-delta';
        return;
      }
      el.textContent = formatSigned(val);
      const isGood = invert ? val < 0 : val > 0;
      el.className = `hg-delta ${isGood ? 'pos' : 'neg'}`;
    };

    setDelta('deltaConcession', state.lastDelta.concession, false);
    setDelta('deltaLegitimacy', state.lastDelta.legitimacy, false);
    setDelta('deltaCollapse', state.lastDelta.collapse, true);

    // Trend chips under each linear meter
    const renderTrend = (elId, key, startVal) => {
      const chips = [`<span class="trend-chip">R0 ${startVal}%</span>`];
      state.history.forEach((h) => {
        chips.push(`→ <span class="trend-chip">R${h.round} ${h.after[key]}%</span>`);
      });
      $(elId).innerHTML = chips.join(' ');
    };

    renderTrend('trendConcession', 'concession', 0);
    renderTrend('trendLegitimacy', 'legitimacy', 75);
    renderTrend('trendCollapse', 'collapse', 10);

    updateGaugeStatusTexts();
  }

  function updateGaugeStatusTexts() {
    const c = state.concession;
    const l = state.legitimacy;
    const x = state.collapse;

    let cText = '愛麗舍宮態度強硬，對和平訴求近乎已讀不回';
    if (c >= 60) cText = '政府被迫退讓，正研議撤回緊縮並回應訴求';
    else if (c >= 40) cText = '政府承受龐大談判壓力，內部出現鬆動跡象';
    else if (c >= 15) cText = '總理府釋出微調風聲，仍死守緊縮預算底線';

    let lText = '社會耐性耗盡，抗議方極易被貼上暴民與替罪羊標籤';
    if (l >= 70) lText = '社會目前對學生與老師較為包容，輿論普遍同情';
    else if (l >= 50) lText = '輿論仍偏同情，但已開始擔憂街頭秩序失控';
    else if (l >= 35) lText = '民意明顯分歧，媒體焦點逐漸轉向街頭衝突';

    let xText = '街頭整體平靜，衝突尚控制在體制內範圍';
    if (x >= 75) xText = '全國陷入高度動盪，催淚瓦斯與宵禁風險全面引爆';
    else if (x >= 60) xText = '街頭高壓失控，軍警執法逼近過剩服從臨界點';
    else if (x >= 25) xText = '封校與罷工擴大，部分城市出現局部衝突與戒備';

    if ($('statusConcession')) $('statusConcession').textContent = cText;
    if ($('statusLegitimacy')) $('statusLegitimacy').textContent = lText;
    if ($('statusCollapse')) $('statusCollapse').textContent = xText;
  }

  // Build faction cards DOM ONCE per mode so F12 text edits are never overwritten!
  function ensureFactionBoardBuilt() {
    if (state.boardBuiltForMode === state.mode) return;
    state.boardBuiltForMode = state.mode;

    const grid = $('warroomFactionGrid');
    const factions = getActiveFactions();

    grid.innerHTML = factions.map((f) => {
      const sideClass = f.side === 'state' ? 'state-side' : 'protest-side';
      const spanClass = state.mode === 5 && f.id === 'state_merged' ? 'merged-span' : '';
      return `
        <div class="faction-card ${sideClass} ${spanClass}" data-card-faction="${f.id}">
          <div class="fc-head">
            <div class="fc-title-group">
              <span class="fc-idx">#${f.num}</span>
              <span class="fc-name">${f.name}</span>
              ${f.weight > 1 ? '<span class="fc-weight-tag">×2</span>' : ''}
            </div>
            <span class="fc-status" data-status-faction="${f.id}">待選</span>
          </div>
          <div class="level-btn-row">
            <button class="level-btn" data-faction="${f.id}" data-lv="1">Level 1</button>
            <button class="level-btn" data-faction="${f.id}" data-lv="2">Level 2</button>
            <button class="level-btn" data-faction="${f.id}" data-lv="3">Level 3</button>
            <button class="level-btn" data-faction="${f.id}" data-lv="4">Level 4</button>
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('.level-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.editMode) return;
        const fId = btn.dataset.faction;
        const lv = Number(btn.dataset.lv);
        state.choices[fId] = lv;
        state.syncedRoles.delete(fId);
        AudioEngine.playClick();
        syncFactionBoardState();
        updateResolveButton();
      });
    });
  }

  // Non-destructive class/status sync (preserves all F12 text edits!)
  function syncFactionBoardState() {
    const factions = getActiveFactions();
    factions.forEach((f) => {
      const chosenLv = state.choices[f.id] || null;
      const card = document.querySelector(`[data-card-faction="${f.id}"]`);
      if (!card) return;

      card.classList.toggle('selected', Boolean(chosenLv));
      card.classList.toggle('crossed-redline', chosenLv >= 3);

      const statusEl = card.querySelector(`[data-status-faction="${f.id}"]`);
      if (statusEl) {
        const fromPhone = state.syncedRoles.has(f.id) && chosenLv;
        statusEl.textContent = chosenLv ? `${fromPhone ? '📱 ' : ''}Level ${chosenLv}` : '待選';
        statusEl.className = `fc-status ${chosenLv ? 'ready-lv' + chosenLv : ''} ${fromPhone ? 'from-phone' : ''}`;
      }

      card.querySelectorAll('.level-btn').forEach((btn) => {
        btn.classList.toggle('active', Number(btn.dataset.lv) === chosenLv);
      });
    });

    $('btnUndoRound').disabled = state.history.length === 0;
  }

  function updateResolveButton() {
    const factions = getActiveFactions();
    const count = factions.filter((f) => Boolean(state.choices[f.id])).length;
    const total = factions.length;

    $('selectionProgress').innerHTML = `已選 <strong>${count} / ${total}</strong>`;
    const btn = $('btnResolveRound');
    if (count === total) {
      btn.disabled = false;
      $('resolveBtnText').textContent = state.round === 3 ? '結算最終回合' : `結算第 ${state.round} 回合`;
    } else if (count >= 1) {
      btn.disabled = false;
      $('resolveBtnText').textContent = `結算第 ${state.round} 回合（未選以 Lv.1 計）`;
    } else {
      btn.disabled = true;
      $('resolveBtnText').textContent = '請先選擇至少 1 位';
    }
  }

  function updateRedLineTracker() {
    const tracker = $('redlineTracker');
    const text = $('redlineTrackerText');
    if (!state.firstRedLine) {
      tracker.classList.remove('crossed');
      text.textContent = '尚未跨過紅線';
    } else {
      tracker.classList.add('crossed');
      text.textContent = `R${state.firstRedLine.round} 首跨紅線：${state.firstRedLine.names.join('、')}`;
    }
  }

  // -------------------- WAR ROOM TIMER --------------------

  function renderTimer() {
    const rem = state.timer.remaining;
    const disp = $('timerDisplay');
    const bar = $('timerBar');
    disp.textContent = formatClock(rem);
    bar.style.width = `${(rem / state.timer.total) * 100}%`;
    const urgent = rem <= 10 && rem > 0;
    disp.classList.toggle('urgent', urgent);
    bar.classList.toggle('urgent', urgent);
    $('btnTimerToggle').textContent = state.timer.running ? '暫停' : '開始';
    $('btnTimerPreset').textContent = `${state.timer.total}s`;
  }

  function stopTimer() {
    if (state.timer.intervalId) { clearInterval(state.timer.intervalId); state.timer.intervalId = null; }
    state.timer.running = false;
    renderTimer();
  }

  function resetTimer() {
    stopTimer();
    state.timer.remaining = state.timer.total;
    renderTimer();
  }

  function toggleTimer() {
    if (state.timer.running) { stopTimer(); return; }
    if (state.timer.remaining <= 0) state.timer.remaining = state.timer.total;
    state.timer.running = true;
    renderTimer();
    state.timer.intervalId = setInterval(() => {
      state.timer.remaining = Math.max(0, state.timer.remaining - 1);
      renderTimer();
      if (state.timer.remaining <= 5 && state.timer.remaining > 0) AudioEngine.playTick();
      else if (state.timer.remaining === 0) { AudioEngine.playTimeUp(); stopTimer(); }
    }, 1000);
  }

  // -------------------- RESOLUTION & TRIGGERS --------------------

  function resolveCurrentRound() {
    stopTimer();
    const factions = getActiveFactions();
    const before = { concession: state.concession, legitimacy: state.legitimacy, collapse: state.collapse };
    let dC = 0, dL = 0, dX = 0;
    const breakdown = [];
    const crossers = [];

    factions.forEach((f) => {
      const lv = state.choices[f.id] || 1;
      state.choices[f.id] = lv;
      const eff = EFFECTS[f.side][lv];
      const w = f.weight;
      const c = eff.concession * w, l = eff.legitimacy * w, x = eff.collapse * w;
      dC += c; dL += l; dX += x;
      if (lv >= 3) crossers.push(f.name);
      breakdown.push({ id: f.id, name: f.name, lv, weight: w, c, l, x });
    });

    const triggers = [];
    const protestAllLv1 = ['students', 'cfdt', 'cgt', 'radicals'].every((id) => state.choices[id] === 1);
    const govChoice = state.mode === 5 ? state.choices.state_merged : state.choices.government;

    if (state.round === 1 && protestAllLv1 && govChoice === 1) {
      triggers.push({
        type: 'info',
        title: '【和平無效警告】政府已讀不回',
        desc: '政府已讀不回，讓步進度停滯，校園與基層憤怒值上升。'
      });
      state.liveAlerts.unshift('【緊急】和平無效：政府已讀不回，讓步進度停滯');
    }

    if (state.choices.cfdt === 1 && (state.choices.radicals >= 3 || state.choices.students >= 3)) {
      dL -= 10;
      triggers.push({
        type: 'warn',
        title: '【路線分裂事件】工會路線分歧（正當性 -10%）',
        desc: 'CFDT 選擇和平切割，但激進派／學生跨過破壞紅線。'
      });
      state.liveAlerts.unshift('【緊急】工會路線分歧！社會正當性額外 -10%');
    }

    const after = {
      concession: clamp(before.concession + dC),
      legitimacy: clamp(before.legitimacy + dL),
      collapse: clamp(before.collapse + dX)
    };

    const policeChoice = state.mode === 5 ? state.choices.state_merged : state.choices.police;
    let excessObedience = false;
    if (after.collapse >= 60 && policeChoice >= 3) {
      excessObedience = true;
      triggers.push({
        type: 'critical',
        title: '【過剩服從警報】現場進入高壓失控狀態',
        desc: '秩序崩潰值 ≥ 60% 且軍警高強度鎮壓，執法滑向過剩服從。'
      });
      state.liveAlerts.unshift('【緊急】過剩服從警報！現場進入高壓失控狀態');
    }

    const prevFirstRedLine = state.firstRedLine;
    if (!state.firstRedLine && crossers.length > 0) {
      state.firstRedLine = { round: state.round, names: crossers };
    }

    const snapshot = {
      round: state.round,
      choices: { ...state.choices },
      before,
      after,
      actualDelta: {
        concession: after.concession - before.concession,
        legitimacy: after.legitimacy - before.legitimacy,
        collapse: after.collapse - before.collapse
      },
      breakdown,
      triggers,
      prevFirstRedLine,
      prevAlertsCount: state.liveAlerts.length - triggers.length
    };

    state.history.push(snapshot);
    state.concession = after.concession;
    state.legitimacy = after.legitimacy;
    state.collapse = after.collapse;
    state.lastDelta = snapshot.actualDelta;

    renderGauges();
    updateAtmosphere();
    updateRedLineTracker();
    updateTicker();

    if (excessObedience) {
      const el = $('obedienceFlash');
      el.classList.remove('active');
      void el.offsetWidth;
      el.classList.add('active');
      AudioEngine.playAlarm();
    } else {
      AudioEngine.playBroadcastSting();
    }

    openResolutionScreen(snapshot, crossers);
  }

  function buildOutcomeNarrative(snap) {
    const protestRows = snap.breakdown.filter((b) => ['students', 'cfdt', 'cgt', 'radicals'].includes(b.id));
    const stateRows = snap.breakdown.filter((b) => ['government', 'police', 'state_merged'].includes(b.id));
    const maxProtestLv = Math.max(...protestRows.map((b) => b.lv), 1);
    const hasLv2 = protestRows.some((b) => b.lv === 2);
    const maxStateLv = Math.max(...stateRows.map((b) => b.lv), 1);

    const lines = [];

    if (maxProtestLv === 1) {
      lines.push({
        cls: 'warn',
        text: '抗議陣營全面維持體制內和平呼籲：形象獲得大眾肯定，但對政府幾乎沒有痛點，讓步進度停滯。'
      });
    } else if (maxProtestLv === 2) {
      lines.push({
        cls: '',
        text: '抗議方透過封校與跨業罷工製造明顯經濟痛點，在保住多數民意同情的同時，有效迫使政府正視訴求。'
      });
    } else if (maxProtestLv === 3) {
      lines.push({
        cls: 'warn',
        text: hasLv2
          ? '大規模罷工與街頭破壞同時爆發：雖瞬間搶佔全國媒體版面，但部分焚燒與毀物畫面讓社會正當性大幅流失。'
          : '街頭焚燒路障與破壞象徵物瞬間佔據新聞頭版，卻也讓抗議方容易被貼上「暴民」標籤，正當性急跌。'
      });
    } else if (maxProtestLv === 4) {
      lines.push({
        cls: 'danger',
        text: '街頭衝突跨過針對人的暴力紅線：社會大眾普遍震驚反感，政府為維護國家威信反而拒絕讓步，並獲得全面鎮壓藉口。'
      });
    }

    if (maxStateLv === 1) {
      lines.push({
        cls: '',
        text: '國家當局選擇口頭研議與冷處理，未做實質讓步，讓街頭與校園的不滿情緒持續累積。'
      });
    } else if (maxStateLv === 2) {
      lines.push({
        cls: '',
        text: '政府釋出有限度微調安撫並加強局部戒備，試圖在不鬆動預算底線的前提下替局勢降溫。'
      });
    } else if (maxStateLv === 3) {
      lines.push({
        cls: 'warn',
        text: '國家機器啟動大規模催淚彈驅離與拘留行動，秩序崩潰值急速攀升，社會對弱勢抗議者的同情反彈。'
      });
    } else if (maxStateLv === 4) {
      lines.push({
        cls: 'danger',
        text: '當局展開高強度球彈槍清場、宵禁與強硬立法收網，雖然壓制了讓步空間，卻引爆劇烈社會反彈與動盪。'
      });
    }

    return lines;
  }

  function openResolutionScreen(snap, crossersThisRound = []) {
    const rObj = ROUNDS[snap.round - 1];
    $('resRoundTag').textContent = `ROUND ${snap.round} 決策結果`;
    $('resRoundDate').textContent = rObj.date;
    $('resHeadline').textContent = rObj.title;

    $('resTriggers').innerHTML = snap.triggers
      .map((t) => `<div class="trigger-alert ${t.type}"><strong>${t.title}</strong><p>${t.desc}</p></div>`)
      .join('');

    const narrative = buildOutcomeNarrative(snap);
    $('resOutcomeNarrative').innerHTML = narrative
      .map((n) => `<div class="res-outcome-item ${n.cls}">${n.text}</div>`)
      .join('');

    const redlineEl = $('resRedlineBanner');
    if (crossersThisRound.length > 0) {
      redlineEl.hidden = false;
      redlineEl.innerHTML = `⚑ 本回合跨過暴力紅線（Level 3+）：<strong>${crossersThisRound.join('、')}</strong>`;
    } else {
      redlineEl.hidden = true;
    }

    $('btnProceedNextText').textContent =
      snap.round === 3
        ? '印製《2026 年 11 月特別頭版》'
        : `進入第 ${snap.round + 1} 回合（檢視最新三大指數）`;

    showScreen('result');
  }

  function proceedAfterResolution() {
    AudioEngine.playClick();
    if (state.round < 3) {
      state.round += 1;
      state.choices = {};
      state.syncedRoles.clear();
      resetTimer();
      showScreen('warroom');
      renderWarRoom(true);
    } else {
      renderFinale();
      showScreen('finale');
      AudioEngine.playBroadcastSting();
    }
  }

  function undoLastRound() {
    if (state.history.length === 0) return;

    const last = state.history.pop();
    state.round = last.round;
    state.concession = last.before.concession;
    state.legitimacy = last.before.legitimacy;
    state.collapse = last.before.collapse;
    state.choices = { ...last.choices };
    state.firstRedLine = last.prevFirstRedLine;

    if (state.liveAlerts.length > last.prevAlertsCount) {
      state.liveAlerts.splice(0, state.liveAlerts.length - last.prevAlertsCount);
    }
    state.lastDelta = state.history.length > 0
      ? state.history[state.history.length - 1].actualDelta
      : { concession: 0, legitimacy: 0, collapse: 0 };

    AudioEngine.playClick();
    showScreen('warroom');
    renderWarRoom(true);
  }

  // -------------------- FINALE & SUPEREGO --------------------

  function evaluateEnding() {
    const { concession, legitimacy, collapse } = state;
    if (collapse >= 75 && legitimacy < 40) return ENDINGS.A;
    if (concession >= 60 && legitimacy >= 50) return ENDINGS.B;
    if (concession < 40 && collapse < 50) return ENDINGS.C;
    return ENDINGS.D;
  }

  function computeFactionSuperegoPct(factionId) {
    const c = state.concession;
    const l = state.legitimacy;
    const x = state.collapse;

    let maxLv = 0;
    let lastLv = 0;
    state.history.forEach((h) => {
      const lv = h.choices[factionId] || 0;
      if (lv > maxLv) maxLv = lv;
      if (lv > 0) lastLv = lv;
    });

    const calc = (id) => {
      switch (id) {
        case 'students':
          return c * 1.4 + (l >= 45 ? 12 : 0) - (c < 10 ? 6 : 0);
        case 'cfdt':
          return c * 0.95 + Math.max(0, l - 25) * 0.65 - (maxLv >= 3 ? 35 : 0);
        case 'cgt':
          return c * 1.25 + (lastLv === 2 ? 18 : lastLv >= 3 ? 8 : 0);
        case 'radicals':
          return c * 0.8 + x * 0.58 - (l < 25 && c < 30 ? 25 : 0);
        case 'government':
          return (100 - c) * 0.65 + (100 - x) * 0.35;
        case 'police':
          return (100 - x) * 0.85 + (lastLv >= 2 && x < 60 ? 15 : 0);
        case 'state_merged':
          return ((100 - c) * 0.65 + (100 - x) * 0.35 + (100 - x) * 0.85 + (lastLv >= 2 && x < 60 ? 15 : 0)) / 2;
        default:
          return c;
      }
    };
    return clamp(calc(factionId));
  }

  function renderFinale() {
    const ending = evaluateEnding();
    $('npEndingTag').textContent = ending.tag;
    $('npEndingTag').className = `np-ending-tag ending-${ending.code}`;
    $('npHeadline').textContent = ending.headline;
    $('npDeck').textContent = ending.deck;
    $('npLeadText').innerHTML = ending.lead.map((p) => `<p>${p}</p>`).join('');
    $('npPsychText').innerHTML = `<p>${ending.psych}</p>`;

    // Render all active factions' Superego completion progress bars on the public Front Page
    const factions = getActiveFactions();
    $('npSuperegoBars').innerHTML = factions.map((f) => {
      const pct = computeFactionSuperegoPct(f.id);
      const tier = pct >= 70 ? 'high' : pct >= 35 ? 'mid' : 'low';
      return `
        <div class="np-sb-item">
          <div class="np-sb-row">
            <span class="np-sb-name">${f.num} ${f.name}</span>
            <span class="np-sb-pct ${tier}">${pct}%</span>
          </div>
          <div class="np-sb-track">
            <div class="np-sb-fill ${tier}" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    }).join('');

    $('npRedlineCallout').innerHTML = state.firstRedLine
      ? `<span>⚑ 首跨紅線（R${state.firstRedLine.round}）：<strong>${state.firstRedLine.names.join('、')}</strong></span>`
      : `<span>⚑ 本場三回合<strong>沒有任何陣營跨過 Level 3 紅線</strong></span>`;

    $('finalConcession').textContent = `${state.concession}%`;
    $('finalLegitimacy').textContent = `${state.legitimacy}%`;
    $('finalCollapse').textContent = `${state.collapse}%`;

    $('npTimelineList').innerHTML = state.history
      .map((h) => `<div class="np-tl-item"><strong>R${h.round}</strong> 讓 ${h.after.concession}% · 正 ${h.after.legitimacy}% · 崩 ${h.after.collapse}%</div>`)
      .join('');
  }

  function openSuperegoReveal() {
    const factions = getActiveFactions();
    $('superegoGrid').innerHTML = factions.map((f) => {
      const sideClass = f.side === 'state' ? 'state-side' : 'protest-side';
      const pct = computeFactionSuperegoPct(f.id);
      const tier = pct >= 70 ? 'high' : pct >= 35 ? 'mid' : 'low';
      const trail = state.history
        .map((h) => `<span class="trail-chip lv${h.choices[f.id]}">R${h.round}: Level ${h.choices[f.id]}</span>`)
        .join('');
      const isFirst = state.firstRedLine && state.firstRedLine.names.includes(f.name);
      return `
        <article class="se-card ${sideClass}">
          <div class="se-head">
            <h4>${f.num}. ${f.name}</h4>
            ${isFirst ? '<span class="se-badge">首跨紅線</span>' : ''}
          </div>
          <div class="se-goal">★ ${f.superego}</div>
          <div class="se-pressure">⚠ ${f.pressure}</div>
          <div class="se-progress-row">
            <div class="se-progress-top">
              <span>超我完成進度</span>
              <span class="np-sb-pct ${tier}">${pct}%</span>
            </div>
            <div class="np-sb-track"><div class="np-sb-fill ${tier}" style="width:${pct}%"></div></div>
          </div>
          <div class="se-trail">${trail}</div>
        </article>
      `;
    }).join('');
    AudioEngine.playBroadcastSting();
    $('modalSuperego').hidden = false;
  }

  // -------------------- MODE SWITCH & RESET --------------------

  function setPlayerMode(mode) {
    if (state.mode === mode) return;
    state.mode = mode;
    state.choices = {};
    state.boardBuiltForMode = null;
    $('btnModeToggle').textContent = mode === 6 ? '6人局' : '5人局';
    document.querySelectorAll('.mode-btn').forEach((b) =>
      b.classList.toggle('active', Number(b.dataset.mode) === mode)
    );
    renderPrepDossiers();
    if (state.screen === 'warroom') renderWarRoom(false);
  }

  function resetGame(confirmFirst = true) {
    if (confirmFirst && state.screen !== 'prep' && state.screen !== 'broadcast') {
      if (!window.confirm('確定要重置整場遊戲嗎？')) return;
    }
    stopTimer();
    stopIntroTimer();
    state.round = 1;
    state.concession = 0;
    state.legitimacy = 75;
    state.collapse = 10;
    state.lastDelta = { concession: 0, legitimacy: 0, collapse: 0 };
    state.choices = {};
    state.history = [];
    state.firstRedLine = null;
    state.liveAlerts = [];
    state.timer.remaining = state.timer.total;
    state.introTimer.remaining = state.introTimer.total;
    renderTimer();
    renderIntroTimer();
    renderPrepDossiers();
    showScreen('warroom');
    renderWarRoom(true);
  }

  function toggleMute() {
    state.muted = !state.muted;
    $('btnMute').setAttribute('aria-pressed', String(state.muted));
    $('muteIcon').textContent = state.muted ? '🔇' : '♪';
    $('btnMute').classList.toggle('active-toggle', state.muted);
    $('introMuteIcon').textContent = state.muted ? '🔇' : '♪';
  }

  // -------------------- EVENTS --------------------

  function bindEvents() {
    // Opening Broadcast controls
    $('introTimerBox').addEventListener('click', () => { if (!state.editMode) { AudioEngine.playClick(); toggleIntroTimer(); } });
    $('btnIntroTimerToggle').addEventListener('click', () => { AudioEngine.playClick(); toggleIntroTimer(); });
    $('btnIntroTimerReset').addEventListener('click', () => { AudioEngine.playClick(); resetIntroTimer(); });
    $('btnIntroMute').addEventListener('click', toggleMute);
    $('btnEditTextIntro').addEventListener('click', toggleEditMode);
    $('btnEditText').addEventListener('click', toggleEditMode);

    $('btnQrConfig').addEventListener('click', () => { AudioEngine.playClick(); openQrConfigModal(); });
    $('inputQrBaseUrl').addEventListener('input', (e) => {
      const val = e.target.value.trim().replace(/\/$/, '');
      $('qrPreviewSample').textContent = `${val || getDefaultBaseUrl()}/role.html?role=students`;
    });
    $('btnQrUrlSave').addEventListener('click', () => {
      state.qrBaseUrl = $('inputQrBaseUrl').value.trim().replace(/\/$/, '');
      try { localStorage.setItem('oct2026_qr_base', state.qrBaseUrl); } catch (e) {}
      renderBroadcastRoleGrid();
      $('modalQrConfig').hidden = true;
      AudioEngine.playBroadcastSting();
    });
    $('btnQrUrlReset').addEventListener('click', () => {
      state.qrBaseUrl = '';
      $('inputQrBaseUrl').value = '';
      try { localStorage.removeItem('oct2026_qr_base'); } catch (e) {}
      $('qrPreviewSample').textContent = getRoleUrl('students');
      renderBroadcastRoleGrid();
    });
    $('btnQrOpenDossier').addEventListener('click', () => {
      const id = state.activeQrRoleId;
      $('modalQrZoom').hidden = true;
      if (id) openDossierModal(id);
    });

    // Direct entry into War Room from Opening Screen
    const enterWarRoom = (roundNum = 1) => {
      AudioEngine.playBroadcastSting();
      state.round = roundNum;
      resetTimer();
      showScreen('warroom');
      renderWarRoom(true);
    };

    $('btnEnterStudio').addEventListener('click', () => enterWarRoom(state.round));
    $('btnTimelineStart').addEventListener('click', () => enterWarRoom(1));
    $('btnBackBroadcast').addEventListener('click', () => { AudioEngine.playClick(); showScreen('broadcast'); });

    document.querySelectorAll('#broadcastTimeline .bc-tl-node').forEach((node) => {
      node.addEventListener('click', () => {
        if (state.editMode) return;
        const j = node.dataset.jump;
        if (j === 'r1') enterWarRoom(1);
        else if (j === 'r2') enterWarRoom(2);
        else if (j === 'r3') enterWarRoom(3);
        else if (j === 'finale') { renderFinale(); showScreen('finale'); }
      });
    });

    // Top stepper navigation
    document.querySelectorAll('.step-pill[data-nav]').forEach((pill) => {
      pill.addEventListener('click', () => {
        if (state.editMode) return;
        const nav = pill.dataset.nav;
        AudioEngine.playClick();
        if (nav === 'prep') showScreen('prep');
        else if (nav === 'finale') { renderFinale(); showScreen('finale'); }
        else { state.round = Number(nav); showScreen('warroom'); renderWarRoom(true); }
      });
    });

    // Mode toggles
    $('btnModeToggle').addEventListener('click', () => { AudioEngine.playClick(); setPlayerMode(state.mode === 6 ? 5 : 6); });
    document.querySelectorAll('.mode-btn').forEach((b) =>
      b.addEventListener('click', () => { AudioEngine.playClick(); setPlayerMode(Number(b.dataset.mode)); })
    );

    $('btnStartGame').addEventListener('click', () => enterWarRoom(1));
    $('btnPrintCards').addEventListener('click', () => window.print());
    $('btnMarkIssued').addEventListener('click', () => {
      if (state.activeDossierId) state.issuedCards.add(state.activeDossierId);
      $('modalDossier').hidden = true;
      renderPrepDossiers();
    });

    // War Room controls
    $('btnTimerToggle').addEventListener('click', () => { AudioEngine.playClick(); toggleTimer(); });
    $('btnTimerReset').addEventListener('click', () => { AudioEngine.playClick(); resetTimer(); });
    $('btnTimerSkip').addEventListener('click', () => { AudioEngine.playClick(); stopTimer(); state.timer.remaining = 0; renderTimer(); });
    $('btnTimerPreset').addEventListener('click', () => { AudioEngine.playClick(); state.timer.total = state.timer.total === 60 ? 90 : 60; resetTimer(); });

    $('btnClearChoices').addEventListener('click', () => {
      state.choices = {};
      state.syncedRoles.clear();
      AudioEngine.playClick();
      syncFactionBoardState();
      updateResolveButton();
      broadcastRoomState(true);
    });
    $('btnUndoRound').addEventListener('click', () => undoLastRound());
    $('btnResolveRound').addEventListener('click', resolveCurrentRound);
    $('btnUndoFromResult').addEventListener('click', () => undoLastRound());
    $('btnProceedNext').addEventListener('click', proceedAfterResolution);

    $('btnRevealSuperego').addEventListener('click', openSuperegoReveal);
    $('btnBackToR3').addEventListener('click', () => { showScreen('warroom'); renderWarRoom(false); });
    $('btnPlayAgain').addEventListener('click', () => resetGame(false));

    $('btnRules').addEventListener('click', () => { AudioEngine.playClick(); $('modalRules').hidden = false; });
    $('btnMute').addEventListener('click', toggleMute);
    $('btnResetGame').addEventListener('click', () => resetGame(true));

    document.querySelectorAll('[data-close]').forEach((b) =>
      b.addEventListener('click', () => {
        $(b.dataset.close).hidden = true;
      })
    );
    document.querySelectorAll('.modal-backdrop').forEach((bd) =>
      bd.addEventListener('click', (e) => { if (e.target === bd) bd.hidden = true; })
    );

    document.addEventListener('keydown', (e) => {
      if (state.editMode || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'Escape') {
        ['modalDossier', 'modalRules', 'modalSuperego', 'modalQrZoom', 'modalQrConfig'].forEach((id) => { $(id).hidden = true; });
      } else if (e.code === 'Space') {
        const modalOpen = !['modalDossier', 'modalRules', 'modalSuperego', 'modalQrZoom', 'modalQrConfig'].every((id) => $(id).hidden);
        if (!modalOpen) {
          if (state.screen === 'broadcast') { e.preventDefault(); toggleIntroTimer(); }
          else if (state.screen === 'warroom') { e.preventDefault(); toggleTimer(); }
        }
      } else if (e.key.toLowerCase() === 'm') {
        toggleMute();
      }
    });
  }

  function init() {
    initRoomCode();
    try { state.qrBaseUrl = localStorage.getItem('oct2026_qr_base') || ''; } catch (e) {}
    bindEvents();
    renderBroadcastRoleGrid();
    renderPrepDossiers();
    renderIntroTimer();
    renderTimer();
    applySavedCustomTexts();
    initSyncBus();
    showScreen('broadcast');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
