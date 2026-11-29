/* Sound of the game "Đi chợ cùng An" (M9 only): small sound effects and a soft background tune, all made in the browser
   with the Web Audio API, so the site needs no sound file. The tune is the melody of the folk song "Bèo dạt mây trôi" without
   words, on a soft flute over a few quiet chords.
   The sound starts only after the reader opens the game (browsers allow sound only after a click), and two buttons in the
   game turn the effects and the music on or off; the choice is kept in this browser. */
window.P10Sound = (() => {
  "use strict";
  let ctx = null, master, sfxBus, musicBus, musicSend, noiseBuf, reverb, meter;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v === "on"; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v ? "on" : "off"); } catch (e) { /* private mode: the choice lasts until the page closes */ } },
  };
  const state = { sfx: store.get("p10-sound", true), music: store.get("p10-music", true), playing: false };
  const listeners = new Set();
  const emit = () => listeners.forEach(f => f({ sfx: state.sfx, music: state.music }));

  /* ---------------------------------------------------------------- the audio graph */
  function init() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = .75; master.connect(ctx.destination);
    meter = ctx.createAnalyser(); meter.fftSize = 2048; master.connect(meter);                  // for status()
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = state.sfx ? .55 : 0; sfxBus.connect(comp);
    musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(comp);
    // a short room: a few delayed, filtered copies give the plucks some space
    reverb = ctx.createGain(); reverb.gain.value = .22;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600;
    reverb.connect(lp);
    musicSend = ctx.createGain(); musicSend.gain.value = 0; musicSend.connect(reverb);   // the echo of the tune follows its volume
    [.083, .131, .197, .263].forEach((t, i) => {
      const d = ctx.createDelay(1); d.delayTime.value = t;
      const g = ctx.createGain(); g.gain.value = .5 / (i + 1.4);
      lp.connect(d); d.connect(g); g.connect(comp);
    });
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) ctx.suspend(); else if (state.playing || state.sfx) ctx.resume();
    });
    return true;
  }

  /* ---------------------------------------------------------------- building blocks */
  const now = () => ctx.currentTime;
  function env(g, t, a, peak, d, end = .0001) {
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(end, t + a + d);
  }
  function tone(type, f0, f1, t, dur, peak, bus = sfxBus, a = .005, wet = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, a, peak, dur);
    o.connect(g); g.connect(bus); if (wet) { const w = ctx.createGain(); w.gain.value = wet; g.connect(w); w.connect(bus === musicBus ? musicSend : reverb); }
    o.start(t); o.stop(t + a + dur + .05);
  }
  function noise(t, dur, peak, type = "bandpass", f = 1200, q = 1, f1 = 0, bus = sfxBus) {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
    if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, .004, peak, dur);
    s.connect(fl); fl.connect(g); g.connect(bus);
    s.start(t, Math.random() * .5); s.stop(t + dur + .05);
  }
  // a plucked string: a bright attack that darkens, with a small bend down at the start, like a đàn tranh
  function pluck(f, t, dur, peak, bus, bend = 0) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "triangle"; o2.type = "sawtooth";
    o.frequency.setValueAtTime(f * (1 + bend), t); o.frequency.exponentialRampToValueAtTime(f, t + .09);
    o2.frequency.setValueAtTime(f * (1 + bend), t); o2.frequency.exponentialRampToValueAtTime(f, t + .09);
    const g2 = ctx.createGain(); g2.gain.value = .18;
    fl.type = "lowpass"; fl.frequency.setValueAtTime(f * 7, t); fl.frequency.exponentialRampToValueAtTime(f * 1.6, t + dur * .6); fl.Q.value = 2;
    env(g, t, .004, peak, dur);
    o.connect(fl); o2.connect(g2); g2.connect(fl); fl.connect(g); g.connect(bus);
    const w = ctx.createGain(); w.gain.value = .55; g.connect(w); w.connect(bus === musicBus ? musicSend : reverb);
    o.start(t); o2.start(t); o.stop(t + dur + .1); o2.stop(t + dur + .1);
  }
  function bell(f, t, dur, peak, bus = sfxBus) {
    [[1, 1], [2.76, .45], [5.4, .22]].forEach(([m, v]) => tone("sine", f * m, 0, t, dur / m ** .4, peak * v, bus, .002, .5));
  }
  const NOTE = n => 440 * 2 ** ((n - 69) / 12);

  /* ---------------------------------------------------------------- the effects */
  const FX = {
    tap(t) { tone("sine", 660, 990, t, .07, .18); },
    pop(t) { tone("sine", 380, 1250, t, .11, .26); noise(t, .03, .05, "highpass", 3000); },
    unpick(t) { tone("sine", 900, 360, t, .12, .16); },
    plop(t) { tone("sine", 320, 110, t, .16, .32); noise(t, .06, .08, "lowpass", 700); },
    whoosh(t) { noise(t, .38, .1, "bandpass", 400, 1.2, 2800); },
    bubble(t) { tone("sine", 520, 820, t, .09, .14); tone("sine", 780, 1040, t + .06, .08, .1); },
    step(t) { noise(t, .05, .045, "lowpass", 380); },
    write(t) { for (let i = 0; i < 4; i++) noise(t + i * .045, .035, .05 + Math.random() * .03, "highpass", 3500 + Math.random() * 2500, .7); },
    beep(t) { tone("square", 1760, 0, t, .08, .07); },
    print(t) { for (let i = 0; i < 14; i++) { noise(t + i * .038, .026, .06, "bandpass", 1800, 4); tone("square", 95, 0, t + i * .038, .02, .03); } },
    phoneTap(t) { tone("triangle", 1500, 1300, t, .035, .14); },
    badge(t) { tone("sine", 1318, 0, t, .09, .09); },
    notify(t) { bell(NOTE(88), t, .6, .16); bell(NOTE(95), t + .13, .9, .16); },
    ring(t) { [0, .17].forEach(d => { bell(NOTE(93), t + d, .55, .12); bell(NOTE(98), t + d + .03, .45, .06); }); },   // the bell of a rickshaw
    coin(t) { bell(NOTE(88), t, .35, .14); bell(NOTE(95), t + .05, .55, .12); },
    kaching(t) { noise(t, .09, .12, "highpass", 2200); tone("square", 140, 70, t, .07, .06); bell(NOTE(91), t + .07, .8, .18); bell(NOTE(98), t + .11, 1, .14); },
    clink(t) { bell(NOTE(84 + Math.floor(Math.random() * 7)), t, .25, .07); },
    stamp(t) { tone("sine", 140, 48, t, .24, .5); noise(t, .12, .2, "lowpass", 900); bell(NOTE(84), t + .12, .7, .08); },
    lantern(t) { const p = [72, 74, 77, 79, 81, 84]; bell(NOTE(p[Math.floor(Math.random() * p.length)]), t, 1.1, .1); },
    correct(t) { [72, 77, 81].forEach((n, i) => pluck(NOTE(n), t + i * .08, .6, .16, sfxBus, .01)); },
    finale(t) { [60, 62, 65, 67, 69, 72, 74, 77].forEach((n, i) => pluck(NOTE(n + 12), t + i * .09, .9, .15, sfxBus, .012)); bell(NOTE(96), t + .8, 1.4, .1); },
    start(t) { [67, 72, 74].forEach((n, i) => pluck(NOTE(n), t + i * .1, .7, .16, sfxBus, .015)); },
  };
  // a skipped animation fires many calls at once; keep at most a few sounds per tenth of a second
  const last = {}, recent = [];
  function play(name, delay = 0) {
    if (!state.sfx || !ctx || !FX[name]) return;
    if (ctx.state === "suspended") ctx.resume();
    const t = now();
    if (last[name] && t - last[name] < .035) return;
    while (recent.length && t - recent[0] > .1) recent.shift();
    if (recent.length >= 4) return;
    last[name] = t; recent.push(t);
    FX[name](t + .01 + delay);
  }

  /* ---------------------------------------------------------------- the background tune: "Bèo dạt mây trôi" without words */
  // The melody of the folk song "Bèo dạt mây trôi", played by a soft flute over a few quiet chords, a plucked bass and a
  // slow broken chord. The notes follow the electric flute notation of camamviet.com (cam-am-beo-dat-may-troi-sao-dien-tu),
  // where the whole tune stays near one octave; the note lengths and the chords are our own arrangement.
  // A token is a note and its length in eighth notes: d r m f s l are do re mi fa sol la of the middle octave, a comma
  // marks the octave below, an apostrophe the octave above. [I] [IV] [V] [vi] change the chord. Each line ends with a breath.
  const SONG = [
    "[I] d:3 d:3 s:2 m:1 f:1 s:4 [IV] l:2 s:2 [I] s:6",
    "[vi] m:2 m:4 [I] m:1 r:1 m:2 s:2 d:4 d:1 m:1 r:1 d:1 [V] s,:8",
    "[I] s:3 [IV] f:1 m:2 f:2 [I] s:6",
    "[vi] m:2 r:1 m:3 [I] m:1 r:1 m:2 s:2 d:4 d:1 m:1 r:1 d:1 [V] s,:8",
    "[vi] l,:2 [I] d:2 d:2 r:2 [vi] m:6",
    "m:2 m:2 [V] r:2 [I] d:4 [V] r:1 m:1 r:1 m:1 [I] s:2 d:2 [V] s,:4 [I] d:2 s,:1 d:1 r:2 m:2 [V] r:2 [I] d:8",
  ];
  const KEY = 67;                                       // "do" sounds as G4, so the tune runs from D4 to E5, a warm flute range
  const PC = { d: 0, r: 2, m: 4, f: 5, s: 7, l: 9 };
  const CHORD = {                                       // G major: a low bass note and a close chord under the tune
    I: { bass: 43, pad: [50, 55, 59] },                 // G
    IV: { bass: 36, pad: [48, 52, 55] },                // C
    V: { bass: 38, pad: [50, 54, 57] },                 // D
    vi: { bass: 40, pad: [47, 52, 55] },                // E minor
  };
  function parseSong(lines) {
    const ev = [], chords = [];
    let t = 0;
    lines.forEach(line => {
      let prev = 0;
      line.trim().split(/\s+/).forEach(tok => {
        const c = tok.match(/^\[(\w+)\]$/);
        if (c) { chords.push({ k: "c", t, ch: CHORD[c[1]] }); return; }
        const m = tok.match(/^([drmfsl])([,']?):(\d+)$/);
        if (!m) return;
        const n = KEY + PC[m[1]] + (m[2] === "," ? -12 : m[2] === "'" ? 12 : 0), u = +m[3];
        ev.push({ k: "n", t, u, n, prev });
        prev = n; t += u;
      });
      t += 2;                                           // a breath at the end of each line
    });
    t += 6;                                             // a short rest before the song starts again
    chords.forEach((c, i) => { c.u = (i + 1 < chords.length ? chords[i + 1].t : t) - c.t; });
    return { events: ev.concat(chords).sort((a, b) => a.t - b.t || (a.k === "c" ? -1 : 1)), length: t };
  }
  const { events: TUNE, length: TUNE_LEN } = parseSong(SONG);
  const UNIT = .34;                                     // seconds per eighth note: a slow, singing pace
  const MUSIC_LEVEL = .55;                              // the level of the tune under the effects
  const LEAD = .06, PAD = .011, BASS = .05, ARP = .026;
  let timer = null, loopT = 0, idx = 0;
  const live = new Set();                               // the notes still sounding, so that the off button stops them all
  const keep = o => { live.add(o); o.onended = () => live.delete(o); return o; };

  // a soft flute: a sine with a little triangle, a breath at the start, a short slide between close notes, and a slow
  // vibrato that only comes in on long notes; long notes swell a little and fade, like a player's breath
  function flute(f, t, dur, peak, from) {
    const o = keep(ctx.createOscillator()), o2 = keep(ctx.createOscillator()), vib = keep(ctx.createOscillator());
    const fl = ctx.createBiquadFilter(), g = ctx.createGain(), g2 = ctx.createGain(), vg = ctx.createGain();
    o.type = "sine"; o2.type = "triangle"; g2.gain.value = .3;
    const slide = from && Math.abs(Math.log2(from / f)) < .2;     // within two semitones
    [o, o2].forEach(x => {
      x.frequency.setValueAtTime(slide ? from : f, t);
      if (slide) x.frequency.exponentialRampToValueAtTime(f, t + .06);
    });
    vib.frequency.value = 5.1;
    vg.gain.setValueAtTime(0, t);
    if (dur > .6) { vg.gain.setValueAtTime(0, t + .3); vg.gain.linearRampToValueAtTime(f * .006, t + .75); }
    vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency);
    fl.type = "lowpass"; fl.frequency.value = Math.min(f * 5, 5000); fl.Q.value = .6;
    const a = from ? .035 : .08, rel = .22;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    if (dur > 1) {
      g.gain.linearRampToValueAtTime(peak * .78, t + a + .3);
      g.gain.linearRampToValueAtTime(peak * .9, t + dur * .6);
      g.gain.linearRampToValueAtTime(peak * .6, t + dur);
    } else {
      g.gain.linearRampToValueAtTime(peak * .82, t + Math.min(dur, a + .2));
      g.gain.setValueAtTime(peak * .82, t + dur);
    }
    g.gain.linearRampToValueAtTime(0, t + dur + rel);
    o.connect(fl); o2.connect(g2); g2.connect(fl); fl.connect(g); g.connect(musicBus);
    const w = ctx.createGain(); w.gain.value = .45; g.connect(w); w.connect(musicSend);
    noise(t, .09, peak * (from ? .1 : .3), "bandpass", Math.min(f * 2.2, 6000), 1.2, 0, musicBus);   // the breath
    const end = t + dur + rel + .05;
    [o, o2, vib].forEach(x => { x.start(t); x.stop(end); });
  }
  // a chord: a plucked bass note, a quiet held chord, and a slow broken chord on every quarter note
  function chord(c, t, u) {
    const dur = u * UNIT;
    pluck(NOTE(c.bass), t, Math.min(3, dur + .5), BASS, musicBus, 0);
    c.pad.forEach((m, i) => {
      const o = keep(ctx.createOscillator()), fl = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.value = NOTE(m); o.detune.value = (i - 1) * 4;
      fl.type = "lowpass"; fl.frequency.value = 650;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(PAD, t + .6);
      g.gain.setValueAtTime(PAD, t + Math.max(.6, dur)); g.gain.linearRampToValueAtTime(0, t + dur + .9);
      o.connect(fl); fl.connect(g); g.connect(musicBus);
      o.start(t); o.stop(t + dur + 1);
    });
    const arp = [c.pad[0], c.pad[1], c.pad[2], c.pad[1]];
    for (let k = 2, j = 0; k < u; k += 2, j++) pluck(NOTE(arp[j % arp.length]), t + k * UNIT, 1.2, ARP, musicBus, .003);
  }
  function schedule() {
    const horizon = now() + .4;
    for (;;) {
      const ev = TUNE[idx], t = loopT + ev.t * UNIT;
      if (t > horizon) break;
      if (t > now() - .05) {                            // a late timer skips the notes it missed instead of piling them up
        if (ev.k === "n") flute(NOTE(ev.n), t, ev.u * UNIT, LEAD, ev.prev ? NOTE(ev.prev) : 0);
        else chord(ev.ch, t, ev.u);
      }
      idx += 1;
      if (idx >= TUNE.length) { idx = 0; loopT += TUNE_LEN * UNIT; }
    }
  }
  // stop the planned changes of a volume and keep its present value, so a new fade starts where the old one is
  function hold(param, t) {
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(t);
    else { const v = param.value; param.cancelScheduledValues(t); param.setValueAtTime(v, t); }
  }
  function startMusic(level = 1) {
    if (!ctx || timer || !state.music) return;
    state.playing = true;
    loopT = now() + .3; idx = 0;
    [musicBus, musicSend].forEach(b => {
      hold(b.gain, now());
      b.gain.linearRampToValueAtTime(MUSIC_LEVEL * level, now() + 2);
    });
    schedule();
    timer = setInterval(schedule, 60);
  }
  function stopMusic(fade = 1.2) {
    state.playing = false;
    if (!ctx || !timer) return;
    clearInterval(timer); timer = null;
    const t = now();
    [musicBus, musicSend].forEach(b => {
      hold(b.gain, t);
      b.gain.linearRampToValueAtTime(0, t + fade);
    });
    live.forEach(o => { try { o.stop(t + fade + .05); } catch (e) { /* not started yet */ } });
  }

  /* ---------------------------------------------------------------- the tune on the cover and on the last scene */
  // zones() watches the cover and the last scene. The volume follows the share of the scene that is on the screen, so the
  // tune grows softer while the reader scrolls on and stops with a slow fade when the scene has left the screen. Browsers
  // play sound only after a tap, a click or a key, so the tune waits for the first one; a button turns it off.
  let zoneLevel = 0, inGame = false, pendingStop = null;
  function applyZone() {
    if (inGame || !ctx) return;
    const level = document.querySelector(".test-ov, .rvx") ? 0 : zoneLevel;   // quiet behind the test and the review
    if (!state.music || level <= 0) { if (timer) stopMusic(2.6); return; }
    if (!timer) { startMusic(level); return; }
    [musicBus, musicSend].forEach(b => { hold(b.gain, now()); b.gain.setTargetAtTime(MUSIC_LEVEL * level, now(), .35); });
  }
  let tried = false;
  function setZone(level) {
    zoneLevel = level;
    if (level > 0 && !ctx && !tried && state.music) { tried = true; init(); }   // some browsers allow sound at once; others wait for a tap
    document.body.classList.toggle("music-zone", level > 0);
    applyZone();
  }
  function floatButton() {
    const b = document.createElement("button");
    b.type = "button"; b.className = "snd-float";
    b.innerHTML = `${ICON.music}<span>Nhạc nền</span>`;
    const draw = () => {
      b.classList.toggle("muted", !state.music);
      b.setAttribute("aria-pressed", String(state.music));
      b.setAttribute("aria-label", "Nhạc nền" + (state.music ? ", đang bật" : ", đang tắt"));
    };
    b.addEventListener("click", () => {
      init();
      state.music = !state.music;
      store.set("p10-music", state.music);
      if (state.music) applyZone(); else stopMusic(.8);
      emit();
    });
    listeners.add(draw);
    draw();
    document.body.appendChild(b);
  }
  function zones(selectors) {
    const els = selectors.map(sel => document.querySelector(sel)).filter(Boolean);
    if (!els.length || !window.IntersectionObserver) return;
    const ratio = new Map();
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => ratio.set(e.target, e.intersectionRatio));
      const r = Math.max(0, ...ratio.values());
      setZone(Math.max(0, Math.min(1, (r - .04) / .5)));           // full volume when half of the scene is on the screen
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
    els.forEach(el => io.observe(el));
    floatButton();
    const unlock = e => {
      if (e.target && e.target.closest && e.target.closest(".snd-float")) return;
      if (zoneLevel > 0 && init()) { if (ctx.state === "suspended") ctx.resume(); applyZone(); }
    };
    ["pointerdown", "keydown", "touchend"].forEach(t => document.addEventListener(t, unlock, true));
    new MutationObserver(() => applyZone()).observe(document.body, { childList: true });
  }

  /* ---------------------------------------------------------------- the two buttons */
  const ICON = {
    sfx: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path class="on" d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="off" d="M16.5 9.5l5 5M21.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    music: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V6l10-2v11.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="6.5" cy="17.5" r="2.5" fill="currentColor"/><circle cx="16.5" cy="15.5" r="2.5" fill="currentColor"/><path class="off" d="M3 3l18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  };
  function controls() {
    const box = document.createElement("div");
    box.className = "snd";
    box.innerHTML = `<button type="button" class="snd-b" data-k="sfx">${ICON.sfx}<span>Âm thanh</span></button>` +
      `<button type="button" class="snd-b" data-k="music">${ICON.music}<span>Nhạc</span></button>`;
    const draw = () => box.querySelectorAll(".snd-b").forEach(b => {
      const on = state[b.dataset.k];
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", (b.dataset.k === "sfx" ? "Âm thanh hiệu ứng" : "Nhạc nền") + (on ? ", đang bật" : ", đang tắt"));
      b.classList.toggle("muted", !on);
    });
    box.addEventListener("click", e => {
      const b = e.target.closest(".snd-b");
      if (!b) return;
      init();
      const k = b.dataset.k;
      state[k] = !state[k];
      store.set(k === "sfx" ? "p10-sound" : "p10-music", state[k]);
      if (k === "sfx" && sfxBus) { sfxBus.gain.setTargetAtTime(state.sfx ? .55 : 0, now(), .05); if (state.sfx) play("tap"); }
      if (k === "music") { if (state.music) startMusic(); else stopMusic(.6); }
      emit();
    });
    listeners.add(draw);
    draw();
    return box;
  }

  let begun = false;
  return {
    /** call from a click: creates the audio and starts the tune if it is on; a second call only resumes */
    begin() {
      if (!init()) return;
      inGame = true;
      if (ctx.state === "suspended") ctx.resume();
      const was = !!timer;
      if (was) stopMusic(.3);                                             // the cover tune gives way to the tune of the game
      setTimeout(() => { if (inGame) startMusic(); }, was ? 350 : 0);
      if (!begun) { begun = true; play("start"); }
    },
    end() { stopMusic(); begun = false; inGame = false; setTimeout(applyZone, 1300); },
    play, controls, zones,
    get on() { return state.sfx && !!ctx; },
    /** for checks: the state of the audio, whether the tune runs, and the loudness (RMS and peak of the last 2048 samples) */
    status() {
      if (!ctx) return { audio: "none" };
      const d = new Float32Array(meter.fftSize); meter.getFloatTimeDomainData(d);
      let sum = 0, peak = 0; d.forEach(v => { sum += v * v; peak = Math.max(peak, Math.abs(v)); });
      return { audio: ctx.state, music: !!timer, zone: Math.round(zoneLevel * 100) / 100, sfx: state.sfx, rms: Math.round(Math.sqrt(sum / d.length) * 1000) / 1000, peak: Math.round(peak * 1000) / 1000 };
    },
  };
})();
