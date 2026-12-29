import gsap from 'gsap';
import { h, onTap } from '../core/dom.ts';
import { applyVolumes, sfx } from '../core/audio.ts';
import { progress, save, resetProgress, totalStars } from '../core/store.ts';
import { between, shuffle } from '../core/rng.ts';
import { MECH_TITLE, type Mech } from '../data/mechanics.ts';

/** Grown-ups area behind a small sum, so little fingers don't reset progress by accident. */
export function openParents(onChange?: () => void) {
  const a = between(3, 9), b = between(2, 8);
  const answer = a + b;
  let changed = false;
  const opts = shuffle([answer, answer + 1, answer - 2, answer + 3]);
  const box = h('div.parents');
  const layer = h('div.modal-layer', box);
  const closeBtn = () => {
    const c = h('button.round-btn.close', { 'aria-label': 'Fechar' }, '✕');
    onTap(c, () => gsap.to(layer, { opacity: 0, duration: 0.2, onComplete: () => { layer.remove(); if (changed) onChange?.(); } }));
    return c;
  };
  box.append(h('div.album-head', h('h2', 'Área dos adultos'), closeBtn()),
    h('p', `Para continuar, responde: quanto é ${a} + ${b}?`),
    h('div.gate', ...opts.map((o) => {
      const btn = h('button.btn', String(o));
      onTap(btn, () => (o === answer ? settings() : gsap.fromTo(btn, { x: -8 }, { x: 0, duration: 0.3, ease: 'elastic.out' })));
      return btn;
    })));
  document.body.append(layer);
  gsap.from(box, { y: 60, opacity: 0, duration: 0.35, ease: 'back.out' });

  function slider(label: string, key: 'music' | 'voice' | 'sfx') {
    const input = h('input', { type: 'range', min: '0', max: '1', step: '0.05', value: String(progress[key]) }) as HTMLInputElement;
    input.addEventListener('input', () => { progress[key] = Number(input.value); applyVolumes(); save(); });
    input.addEventListener('change', () => sfx('tap'));
    return h('label.row', h('span', label), input);
  }

  /** What goes well and what still needs practice, from her own answers. */
  function skills() {
    const all = Object.entries(progress.skill) as [Mech, number][];
    if (all.length < 4) return h('p.note', 'Depois de algumas missões, aparece aqui o que ela já faz bem e o que ainda pode treinar.');
    const s = all.sort((a, b) => b[1] - a[1]), n = Math.min(4, Math.floor(s.length / 2));
    return h('div.skills', h('div', h('b', '💪 Está forte em'), ...s.slice(0, n).map(([m]) => h('span', MECH_TITLE[m]))), h('div', h('b', '🌱 A treinar'), ...s.slice(-n).map(([m]) => h('span', MECH_TITLE[m]))));
  }

  function settings() {
    box.innerHTML = '';
    const unlock = h('input', { type: 'checkbox' }) as HTMLInputElement;
    unlock.checked = progress.unlockAll;
    unlock.addEventListener('change', () => { progress.unlockAll = unlock.checked; save(); onChange?.(); });
    const pause = h('select', ...([[0, 'nunca'], [20, 'aos 20 min'], [30, 'aos 30 min'], [40, 'aos 40 min'], [60, 'à 1 hora']] as [number, string][]).map(([v, t]) => h('option', { value: String(v), selected: progress.pauseMin === v }, t))) as HTMLSelectElement;
    pause.addEventListener('change', () => { progress.pauseMin = Number(pause.value); save(); });
    const lvl = h('select', ...([[0, 'Fácil'], [0.7, 'Normal (4 anos)'], [1.6, 'Esperta (já joga bem)']] as [number, string][]).map(([v, t]) => h('option', { value: String(v), selected: progress.boost === v }, t))) as HTMLSelectElement;
    lvl.addEventListener('change', () => { progress.boost = Number(lvl.value); save(); });
    const check = (key: 'simple' | 'low', on: (v: boolean) => boolean) => { const c = h('input', { type: 'checkbox' }) as HTMLInputElement; c.checked = on(progress[key]); c.addEventListener('change', () => { progress[key] = on(c.checked); save(); changed = true; }); return c; };
    const w3 = check('simple', (v) => !v), low = check('low', (v) => v);
    const reset = h('button.btn.danger', 'Apagar progresso');
    onTap(reset, () => {
      if (reset.dataset.confirm) { resetProgress(); layer.remove(); onChange?.(); return; }
      reset.dataset.confirm = '1';
      reset.textContent = 'Tem a certeza? Toque outra vez';
    });
    box.append(
      h('div.album-head', h('h2', 'Área dos adultos'), closeBtn()),
      h('div.stats', h('div', h('b', String(totalStars())), h('small', 'estrelas')), h('div', h('b', String(progress.played)), h('small', 'exercícios')), h('div', h('b', `${progress.friends.length}/35`), h('small', 'amigos salvos')), h('div', h('b', `${progress.today.min}`), h('small', 'minutos hoje'))),
      skills(),
      slider('Música', 'music'), slider('Voz da narradora', 'voice'), slider('Efeitos', 'sfx'),
      h('label.row', h('span', 'Dificuldade'), lvl),
      h('label.row', h('span', 'Todas as ilhas abertas'), unlock),
      h('label.row', h('span', 'Lembrar a pausa'), pause),
      h('label.row', h('span', 'Mundo 3D (desligar mostra as ilhas desenhadas)'), w3),
      h('label.row', h('span', 'Gráficos leves (se o tablet ficar lento)'), low),
      h('p.note', 'O jogo adapta-se: quando um tipo de exercício corre bem, fica mais difícil; quando custa, fica mais fácil. As ilhas também vão subindo de nível, da 1 à 35. Tudo fica guardado só neste aparelho.'),
      reset,
      h('p.note.small', 'Ilustrações, vozes e música geradas com IA para a Yuna. Vozes: ElevenLabs, Piper (pt-PT) e Kokoro (inglês) · Música: Lyria · Imagens: FLUX e Nano Banana.'));
  }
}
