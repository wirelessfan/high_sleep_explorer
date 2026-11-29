/* 通用高清有声多媒体引擎（可复用于化学 / 物理 / 数学微课动画）
 *
 * 核心能力：
 *   1. 2× HiDPI Canvas 适配：手机/Retina 屏告别模糊锯齿
 *   2. HTML5 <audio> 神经配音驱动 + 时间轴拖拽（音频、逐句高亮字幕、动画关键帧三者精准同步）
 *   3. 离线/静音自动平滑回退（静音字幕倒计时 / 浏览器 speechSynthesis 兜底）
 *   4. Web Audio 极轻交互音效（切幕轻木琴音、交互轻点声，支持一键关闭）
 */

let audioCtx = null;

function getAudioCtx() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  } catch {
    return null;
  }
}

/** 极轻柔和切幕提示音（正弦+泛音衰减，约 0.18s，不刺耳） */
export function playSoftChime(freq = 660) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.14);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  } catch { /* ignore */ }
}

/** 为 Canvas 启用高清 2× HiDPI 渲染，逻辑坐标系保持 logicalW × logicalH 不变 */
export function setupHiDpiCanvas(canvas, logicalW = 740, logicalH = 340) {
  const dpr = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
  const targetW = Math.round(logicalW * dpr);
  const targetH = Math.round(logicalH * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  return ctx;
}

/** 加载静态配音清单（含每幕 MP3 路径、真实时长与逐句时间戳） */
let manifestCache = null;
export async function loadAudioManifest(url = '/assets/audio/chem/manifest.json') {
  if (manifestCache) return manifestCache;
  try {
    const r = await fetch(url, { cache: 'no-cache' });
    if (!r.ok) return null;
    const data = await r.json();
    if (data && typeof data === 'object' && data.units) {
      manifestCache = data;
      return data;
    }
  } catch { /* ignore */ }
  return null;
}

/** 根据当前幕内秒数找到对应高亮句索引 */
export function activeCueIndex(cues, secInScene) {
  if (!Array.isArray(cues) || !cues.length) return -1;
  for (let i = 0; i < cues.length; i++) {
    if (secInScene >= cues[i].start && secInScene <= cues[i].end + 0.25) return i;
  }
  if (secInScene > cues[cues.length - 1].end) return cues.length - 1;
  return 0;
}

/** 挑选浏览器内置中文语音（仅作音频缺失时的最后兜底） */
export function pickFallbackZhVoice() {
  const synth = window.speechSynthesis;
  if (!synth || typeof synth.getVoices !== 'function') return null;
  const voices = synth.getVoices() || [];
  const zh = voices.filter((v) => /^zh/i.test(v.lang || ''));
  if (!zh.length) return null;
  return zh.find((v) => /xiaoxiao|yunxi|ting-ting|google.*普通话|zh-cn/i.test(`${v.name} ${v.lang}`)) || zh[0];
}

/**
 * 创建统一音频/时间轴控制器：
 * - 有 MP3 时直接用 HTML5 <audio>（柔和 Xiaoxiao 神经女声，支持倍速、精准 seek 拖拽、逐句同步）
 * - 静音或无 MP3 时自动切换平滑时钟模式（同样支持拖拽、倍速与自动切幕）
 */
export function createMediaPlayer({ onEnded, onTick }) {
  const audio = new Audio();
  audio.preload = 'auto';
  audio.playsInline = true;

  let mode = 'idle'; // 'audio' | 'timer' | 'idle'
  let playing = false;
  let muted = false;
  let rate = 1.0;
  let duration = 35;
  let timerPos = 0;
  let lastStamp = 0;
  let token = 0;
  let currentUrl = '';
  let currentFallbackText = '';

  function clearSpeech() {
    try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
  }

  audio.addEventListener('ended', () => {
    if (!playing || mode !== 'audio') return;
    playing = false;
    onEnded?.();
  });

  audio.addEventListener('error', () => {
    // 音频加载失败时无缝回退到时钟模式，绝不卡死播放
    if (playing && mode === 'audio') {
      mode = 'timer';
      timerPos = audio.currentTime || 0;
      lastStamp = performance.now();
    }
  });

  function load(clip, fallbackText, fallbackSec) {
    token += 1;
    clearSpeech();
    audio.pause();
    playing = false;
    timerPos = 0;
    currentUrl = clip?.file || '';
    currentFallbackText = fallbackText || '';
    duration = clip?.duration || fallbackSec || 35;
    if (currentUrl) {
      if (audio.getAttribute('data-src') !== currentUrl) {
        audio.src = currentUrl;
        audio.setAttribute('data-src', currentUrl);
        audio.load();
      } else {
        try { audio.currentTime = 0; } catch { /* ignore */ }
      }
      mode = muted ? 'timer' : 'audio';
    } else {
      mode = 'timer';
    }
  }

  function play() {
    const myToken = ++token;
    playing = true;
    lastStamp = performance.now();
    if (!muted && currentUrl) {
      mode = 'audio';
      audio.playbackRate = rate;
      try { audio.currentTime = Math.min(timerPos, Math.max(0, duration - 0.1)); } catch { /* ignore */ }
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (myToken !== token || !playing) return;
          // 浏览器策略拦截音频时自动切回字幕时钟模式
          mode = 'timer';
          lastStamp = performance.now();
        });
      }
    } else if (!muted && !currentUrl && typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function') {
      mode = 'timer';
      clearSpeech();
      const u = new SpeechSynthesisUtterance(currentFallbackText);
      u.lang = 'zh-CN';
      u.rate = rate;
      const v = pickFallbackZhVoice();
      if (v) u.voice = v;
      try { window.speechSynthesis.speak(u); } catch { /* ignore */ }
    } else {
      mode = 'timer';
      audio.pause();
      clearSpeech();
    }
  }

  function pause() {
    playing = false;
    token += 1;
    timerPos = getCurrentTime();
    audio.pause();
    clearSpeech();
  }

  function seek(sec) {
    const clamped = Math.max(0, Math.min(duration, sec));
    timerPos = clamped;
    lastStamp = performance.now();
    if (currentUrl) {
      try { audio.currentTime = clamped; } catch { /* ignore */ }
    }
    onTick?.(clamped, duration);
  }

  function setRate(nextRate) {
    rate = nextRate;
    audio.playbackRate = rate;
  }

  function setMuted(nextMuted) {
    muted = nextMuted;
    if (playing) {
      const pos = getCurrentTime();
      pause();
      timerPos = pos;
      play();
    } else {
      mode = (!muted && currentUrl) ? 'audio' : 'timer';
    }
  }

  function getCurrentTime() {
    if (mode === 'audio' && currentUrl) {
      return Number.isFinite(audio.currentTime) ? audio.currentTime : timerPos;
    }
    return timerPos;
  }

  function getDuration() {
    if (mode === 'audio' && Number.isFinite(audio.duration) && audio.duration > 0) {
      return audio.duration;
    }
    return duration;
  }

  function tick(now) {
    if (!playing) return;
    if (mode === 'timer') {
      const dt = Math.min(0.25, Math.max(0, (now - lastStamp) / 1000)) * rate;
      lastStamp = now;
      timerPos += dt;
      onTick?.(timerPos, duration);
      if (timerPos >= duration) {
        playing = false;
        onEnded?.();
      }
    } else {
      const cur = getCurrentTime();
      const dur = getDuration();
      timerPos = cur;
      onTick?.(cur, dur);
    }
  }

  function destroy() {
    pause();
    audio.removeAttribute('src');
    audio.load();
  }

  return {
    load,
    play,
    pause,
    seek,
    setRate,
    setMuted,
    tick,
    getCurrentTime,
    getDuration,
    isPlaying: () => playing,
    isMuted: () => muted,
    getRate: () => rate,
    hasStudioAudio: () => Boolean(currentUrl),
    destroy,
  };
}
