// Original procedural Foley and courtyard ambience. Sound score plays independently between quiet breaks.
(() => {
  'use strict';
  let ctx, air, fx, noise, timer;
  let ambientVolume = .46, effectsVolume = .65, paused = false;
  const random = (lo, hi) => lo + Math.random() * (hi - lo);
  const clamp = n => Math.max(0, Math.min(1, Number(n) || 0));

  function gain(out, volume = 0) {
    const node = ctx.createGain();
    node.gain.value = volume;
    node.connect(out);
    return node;
  }

  let music, musicVolume=.23, restUntil=0, restTimer, starting=false;
  function playScore() {
    if (paused || !musicVolume || starting || (music && !music.paused)) return;
    if (Date.now()<restUntil) {
      clearTimeout(restTimer);
      restTimer=setTimeout(playScore, restUntil-Date.now()+10);
      return;
    }
    if (!music) {
      music=new Audio('sunny.mp3');
      music.onended=()=>{
        restUntil=Date.now()+random(35000,75000);
        playScore();
      };
    }
    music.volume=musicVolume;
    starting=true;
    music.play().catch(()=>{}).finally(()=>{starting=false});
  }
  function set(ambient, effects, score=musicVolume) {
    musicVolume=clamp(score);
    if (music) {
      music.volume=musicVolume;
      if (!musicVolume) music.pause();
    }
    if (ctx && musicVolume) playScore();
    ambientVolume = clamp(ambient);
    effectsVolume = clamp(effects);
    if (!ctx) return;
    for (const [bus, volume] of [[air, ambientVolume], [fx, effectsVolume]]) {
      bus.gain.cancelScheduledValues(ctx.currentTime);
      bus.gain.setTargetAtTime(volume, ctx.currentTime, .009);
    }
  }

  function band(output, hz, q) {
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = hz;
    f.Q.value = q;
    f.connect(output);
    return f;
  }

  function rustle(out, at, duration, level, freq, q = .8, attack = .003) {
    const envelope = gain(out);
    const v = envelope.gain;
    v.setValueAtTime(0, at);
    v.linearRampToValueAtTime(level, at + attack);
    v.exponentialRampToValueAtTime(.00001, at + duration);
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const filter = band(envelope, freq, q);
    filter.frequency.exponentialRampToValueAtTime(freq * .52, at + duration);
    src.connect(filter);
    src.start(at, random(0, 1));
    src.stop(at + duration);
  }

  // Decaying resonances with independent attack, pitch bend and damping.
  function ring(out, at, hz, end, duration, level, attack = .0015) {
    const env = gain(out);
    const tone = ctx.createOscillator();
    tone.frequency.setValueAtTime(hz, at);
    tone.frequency.exponentialRampToValueAtTime(end, at + duration * .7);
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(level, at + attack);
    env.gain.exponentialRampToValueAtTime(.00001, at + duration);
    tone.connect(env);
    tone.start(at);
    tone.stop(at + duration);
  }

  function wood(at, pitch, volume) {
    const f = pitch * random(.91, 1.09);
    rustle(fx, at, .048, volume * .53, f * 4.3, .92, .001);
    ring(fx, at, f, f * .87, .084, volume * .52);
    ring(fx, at, f * 2.74, f * 2.5, .047, volume * .22);
    ring(fx, at + .004, f * .51, f * .48, .097, volume * .23);
  }

  function cloth(at, scale) {
    rustle(fx, at, .34, .18 * scale, 1250, .6, .067);
    rustle(fx, at + .036, .28, .072 * scale, 3860, .76, .073);
    rustle(fx, at + .15, .3, .085 * scale, 840, .54, .032);
  }

  function play(name) {
    if (!ctx || paused || !effectsVolume || ctx.state === 'closed') return;
    const t = ctx.currentTime + .004;
    switch (name) {
      case 'pick':
        wood(t, 840, .38);
        wood(t + .026, 1210, .12);
        break;
      case 'unpick': wood(t, 525, .29); break;
      case 'correct':
        wood(t + .058, 880, .31);
        wood(t + .113, 1130, .29);
        cloth(t + .082, 1.15);
        break;
      case 'stamp':
        rustle(fx, t, .19, .62, 740, .85, .002);
        ring(fx, t, 204, 74, .23, .42, .004);
        wood(t + .008, 407, .36);
        rustle(fx, t + .126, .12, .09, 2130, 1.3);
        break;
      case 'hint':
        rustle(fx, t, .18, .085, 1700, 1, .023);
        ring(fx, t + .024, 1310, 1670, .18, .037, .008);
        break;
      case 'undo': cloth(t, .7); wood(t + .075, 644, .24); break;
      case 'page': cloth(t, 1.1); break;
      case 'wrong': rustle(fx, t, .15, .22, 490, .9, .009); break;
    }
  }

  function birds(delay) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (paused || !ctx) return;
      if (ambientVolume && ctx.state === 'running') {
        const t = ctx.currentTime + .025;
        const f = random(1850, 2450);
        const vol = random(.014, .023);
        ring(air, t, f, f * 1.44, .22, vol, .042);
        ring(air, t + .16, f * 1.27, f * .88, .18, vol * .7, .026);
        if (Math.random() < .5)
          ring(air, t + .54, f * 1.11, f * 1.36, .21, vol * .52, .035);
      }
      birds(random(16500, 38000));
    }, delay);
  }

  function breeze(rate, freq, level, modulation) {
    const bus = gain(air, level);
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    src.playbackRate.value = rate;
    src.connect(band(bus, freq, .65));
    const drift = ctx.createOscillator();
    drift.frequency.value = modulation;
    drift.connect(gain(bus.gain, level * .41));
    drift.start();
    src.start(0, random(0, 1));
  }

  function unlock() {
    if (paused) return;
    playScore();
    try {
      if (!ctx || ctx.state === 'closed') {
        const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!Context) return;
        ctx = new Context({latencyHint: 'interactive'});
        air = gain(ctx.destination);
        fx = gain(ctx.destination);
        noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = random(-1, 1);
        breeze(.89, 350, .086, .071);
        breeze(1.13, 1840, .019, .123);
        set(ambientVolume, effectsVolume);
        birds(random(3000, 6500));
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
    } catch { ctx = null; } // Unsupported or restricted browser: silence.
  }

  function pause(value) {
    if (paused === !!value) return;
    paused = !!value;
    if (paused) { clearTimeout(restTimer); music?.pause(); }
    else if (music) playScore();
    if (!ctx || ctx.state === 'closed') return;
    if (paused) {
      clearTimeout(timer);
      ctx.suspend().catch(() => {});
    } else {
      ctx.resume().catch(() => {});
      birds(random(4800, 14000));
    }
  }

  globalThis.Sfx = {unlock, set, pause, play};
})();
