(function (Wi) {
  "use strict";
  const {heroes, skills} = Wi;
  const paths = {
    globe: '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
    wifi: '<path d="M2 7q10-9 20 0M5.4 11q6.6-6 13.2 0M9 15q3-3 6 0"/><circle cx="12" cy="19" r="1" fill="currentColor"/>',
    sound: '<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 8q4 4 0 8M19 5q6 7 0 14"/>',
    quiet: '<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
    book: '<path d="M12 6C8 3 4 4 2 5v14q6-2 10 1 4-3 10-1V5c-2-1-6-2-10 1Zm0 0v14M5 9h3m-3 4h3m8-4h3m-3 4h3"/>',
    help: '<path d="M7 7a5 4.4 0 1 1 8.2 3.4Q12 12 12 14" stroke-width="3.4"/><circle cx="12" cy="19" r="1.1" fill="currentColor"/>',
    play: '<path d="M6 4q0-3 3-1l12 7.5q2 1.5 0 3L9 21q-3 2-3-1z" fill="currentColor" stroke-width="1.3"/>',
    pause: '<path d="M7 5v14M17 5v14" stroke-width="5"/>',
    check: '<path d="m4 12 5 5 11-11" stroke-width="3.6"/>',
    close: '<path d="m5 5 14 14M19 5 5 19" stroke-width="3"/>',
    target: '<circle cx="11" cy="13" r="9"/><circle cx="11" cy="13" r="4.4"/><path d="M11 13 21 3m-4 4 4-.5 2-3-2-.5-.5-2-3 2z"/>',
    home: '<path d="m2 11 10-9 10 9m-18-2v12h6v-7h4v7h6V9"/>',
    redo: '<path d="M3 10a9 9 0 1 1 1.8 8M3 4v6h6"/>',
    dash: '<path d="M9 4l8 8-8 8M2 12h14m-1-8 7 8-7 8"/>',
    heart: '<path d="M12 21C8 18 1 13 1 8a5.9 6 0 0 1 11-3 5.9 6 0 0 1 11 3c0 5-7 10-11 13Z" fill="currentColor" stroke-width="1.5"/>',
    fist: '<path d="M5 12V6a2 2 0 0 1 4 0v3-5a2 2 0 0 1 4 0v5-4a2 2 0 0 1 4 0v5-3a2 2 0 0 1 4 0v6q0 4-3 6v3H8v-3c-2-1-5-4-5-7q0-2 2-2h6q2 0 1 3l-4 1"/>',
    bow: '<path d="M3 6q13-1 15 15M3 6l7 9 8 6M3 21 21 3m-6 1 6-1-1 6M3 18v3h3"/>',
    fire: '<path d="M12 22C2 22 1 13 7 7l1 5c3-2 4-7 3-10 5 2 8 6 7 11l2-3q4 12-8 12Z" fill="currentColor" stroke-width="1.6"/><path d="M12 22q-5-1 0-8 5 7 0 8" fill="var(--hole,#fff)" stroke="none"/>',
    ice: '<path d="M12 2v20m-3-18 3 3 3-3M9 20l3-3 3 3M3 7l18 10M3 17 21 7M3 11l4-2-1-4m12 0-1 4 4 2M3 13l4 2-1 4m12 0-1-4 4-2"/>',
    leaf: '<path d="M6 17C1 12 5 6 12 5q5 0 9-3c0 14-6 20-15 15ZM3 22q4-7 12-12m-6 5v-4m1 3h4"/>',
    spark: '<path d="M12 1q2 9 10 11-8 2-10 11Q10 14 2 12 10 10 12 1" fill="currentColor" stroke="none"/>',
    down: '<path d="m5 9 7 7 7-7"/>',
    right: '<path d="m9 5 7 7-7 7" stroke-width="3"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 15v2"/>'
  };
  const icon = (id, cls = '') => `<svg class="icon ${cls}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${paths[id]}</svg>`;
  const theme = i => {
    const {color,deep,soft,light} = heroes[i];
    return `--c:${color};--deep:${deep};--soft:${soft};--light:${light};--i:${i}`;
  };
  // The atlas stays intact on disk so the DOM and the arena use the same art.
  const frames = [[50,52,463,450],[520,34,462,466],[1037,39,474,461],
    [19,517,479,470],[523,517,441,469],[960,501,569,523]];
  function friend(i) {
    const [x,y,w,h] = frames[i];
    return `<svg viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="none" class="friend friend-${i}" style="aspect-ratio:${w}/${h}" aria-hidden="true"><use href="#mascots"/></svg>`;
  }
  function round(action, g, label) {
    return `<button type="button" class="round-btn" data-do="${action}" aria-label="${label}" title="${label}">${icon(g)}</button>`;
  }
  function heroCard(h, selected) {
    const s = skills[h.id];
    return `<button class="card" style="${theme(h.id)}" data-pick="${h.id}" aria-pressed="${selected === h.id}">
      <span class="card-sky">
        <span class="role">${icon(h.icon)}${h.role}</span>
        ${icon("spark","shine left")}${icon("spark","shine right")}
        <span class="ground"></span>
        <span class="buddy">${friend(h.id)}</span>
      </span>
      <span class="info">
        <strong>${h.name}</strong>
        <span class="skill-label">${icon(h.icon)}${s.name}</span>
        <span class="detail">${s.summary}</span>
      </span>
      <span class="tick">${icon('check')}</span>
    </button>`;
  }
  Object.assign(Wi,{icon,theme,frames,friend,round,heroCard});
})(window.Wi);
