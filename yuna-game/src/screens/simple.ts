// Simple mode: the same islands, missions and rewards without the 3D world,
// for devices whose browser can't draw it.
import { h, onTap } from '../core/dom.ts';
import { ASSET } from '../core/art.ts';
import { music, say, sfx, unlock } from '../core/audio.ts';
import { progress, totalStars } from '../core/store.ts';
import { go } from '../main.ts';
import { titleScreen } from './title.ts';
import { openParents } from './parents.ts';
import { runMission } from './play.ts';
import { openFriends, openMap, missionList } from '../w3/ui.ts';

export function simpleScreen(root: HTMLElement) {
  music('map');
  root.classList.add('title-screen');
  const map = h('button.btn.primary.big-go', '🗺 Escolher ilha'), fr = h('button.btn', '💛 Amigos'), back = h('button.btn', '⌂ Início'), gear = h('button.corner-btn.parents-btn', { 'aria-label': 'Área dos adultos' }, '⚙');
  root.append(h('div.title-bg', { style: { backgroundImage: `url(${ASSET}ui/archipelago.webp)` } }), h('div.title-sky'), h('div.simple-menu', h('div.pill', h('span.st', '★'), h('b', String(totalStars())), h('i.coin.mini', ''), h('b', String(progress.coins))), map, fr, back), gear);
  const open = () => openMap(progress.current, (i) => {
    if (i < 0) { openFriends(); return; }
    progress.current = i; say('isl.' + i);
    missionList(i, (m) => runMission(root, i, m, (r) => { music('map'); if (r?.friend) { say(['t.friendFree', 'f.' + i]); openFriends(); } else open(); }));
  });
  onTap(map, () => { unlock(); sfx('tap'); open(); });
  onTap(fr, () => { unlock(); openFriends(); });
  onTap(back, () => go(titleScreen));
  onTap(gear, () => openParents(() => go(simpleScreen)));
  setTimeout(open, 300);
}
