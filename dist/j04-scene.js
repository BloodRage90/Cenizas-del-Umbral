/* global window, document, performance, crypto, navigator */
(function () {
  'use strict';
  const {
    Timeline,
    marks: originalMarks,
    sceneMarks,
    eventTime,
    applyRules,
  } = window.CenizasCombatTimeline;
  const anchor = { x: 961, y: 638 };
  const formation = {
    hero: { x: 862, y: 625 },
    elara: { x: 809, y: 640 },
    enemy: { x: 929, y: 640 },
  };
  const phases = {
    selection: 'Elige una acción',
    anticipation: 'Anticipación',
    charge: 'El Nudo se carga',
    reaction: 'Ventana de reacción',
    impact: 'Impacto',
    interrupted: 'Barrido interrumpido',
    resolution: 'Resolución',
    recovery: 'Recuperación',
    finished: 'Encuentro resuelto',
  };

  function seed() {
    return crypto.getRandomValues(new Uint32Array(1))[0];
  }

  const enemyHeight = (key) =>
    key === 'pixel-enemy-custodian' ? 166 : key === 'pixel-enemy-j04' ? 150 : 124;

  function visibleEnemy(scene, nav, room, at = anchor, texture = 'forest-echo') {
    const point = nav.safe(room, at);
    const pixel = texture.startsWith('pixel-enemy-');
    const size = enemyHeight(texture);
    return scene.add
      .sprite(point.x, point.y, texture, texture === 'forest-echo' ? 'idle' : undefined)
      .setOrigin(0.5, pixel ? 60 / 64 : 0.96)
      .setDisplaySize(pixel ? size : 94, pixel ? size : 118)
      .setDepth(point.y);
  }

  function position(actor) {
    return { x: actor.x, y: actor.y };
  }

  function mount({
    scene,
    battle,
    nav,
    room,
    motion,
    allies,
    sfx,
    auto,
    tactic,
    timing,
    store,
    finish,
    returning,
    returnPoint,
    center = { x: 876, y: 578 },
    placements = formation,
    enemyTexture,
    saved,
    enemySprite,
    randomState,
  }) {
    const node = document.querySelector('#j04-controls');
    const panel = node.querySelector('[data-actions]');
    const phase = node.querySelector('[data-phase]');
    const actorStatus = node.querySelector('[data-party]');
    const tactics = node.querySelector('[data-tactics]');
    const result = node.querySelector('[data-result]');
    const consolidated = battle.s.sceneProfile === 'campaign';
    const marks = consolidated ? sceneMarks : originalMarks;
    const advanced = battle.s.forestAdvanced === true;
    const plans = window.CenizasForestGameplay;
    const actorName = (id) => battle.s.units.find((u) => u.id === id)?.name || '';
    const names = { fire: 'fuego', arcane: 'arcano', slash: 'corte', piercing: 'perforación' };
    const meters = node.querySelector('progress');
    node.toggleAttribute('data-consolidated', consolidated);
    node.setAttribute(
      'aria-label',
      consolidated ? 'Combate en el escenario' : 'Combate en el Bosque',
    );
    meters.max = marks.settle;
    let lastStats = '';
    let padHeld = [];
    const staged = battle.s.kind==='echo' && window.Bridge04;
    const camera = scene.cameras.main;
    const living = window.LivingWorld;
    const reduced = living ? window.LivingArt.reduced() : window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const temporary = [];
    const actors = {
      hero: scene.hero,
      enemy: enemySprite || visibleEnemy(scene, nav, room, placements.enemy, enemyTexture),
    };
    if (battle.s.units.some((unit) => unit.id === 'elara'))
      actors.elara = scene.ally.setVisible(true);
    for (const unit of battle.s.units.filter((u) => u.team === 'party' && !actors[u.id])) {
      const origin = placements.hero || position(scene.hero);
      const point = consolidated
        ? nav.safe(room, { x: origin.x - 60, y: origin.y - 46 - temporary.length * 28 })
        : nav.safe(room, { x: 790 - temporary.length * 25, y: 633 });
      const allyDesigns = { darien: ['darien'], ordan: ['ordanChapel', 1], iria: ['ranger', 3] };
      const design = consolidated && allyDesigns[unit.id];
      const actor = design
        ? allies.create(scene, design[0], point.x, point.y, design[1])
        : scene.add
            .text(point.x, point.y, unit.name, {
              fontFamily: 'system-ui',
              fontSize: '16px',
              color: '#fff0c7',
              stroke: '#1d2922',
              strokeThickness: 5,
            })
            .setOrigin(0.5, 1);
      if(scene.roster&&['ordan','iria'].includes(unit.id)){
        scene.dressCompanion(actor,unit.id==='iria'?'ranger':'ordan',106);
      }
      actors[unit.id] = actor;
      temporary.push(actor);
    }
    // The bridge bends. From the east bank the direct segment to Elara's
    // mark can leave the walkable polygon even when both ends are valid.
    let bend;
    const bases = Object.fromEntries(
      Object.entries(actors).map(([id, actor]) => {
        const from = nav.safe(room, position(actor));
        actor.setPosition(from.x, from.y);
        const restored = saved?.formation?.[id];
        if (restored && nav.walkable(room, restored.x, restored.y)) return [id, restored];
        const to =
          scene.pixelCast && placements === formation && id === 'enemy' ? anchor : placements[id];
        if (
          scene.pixelCast &&
          placements === formation &&
          id === 'elara' &&
          !nav.clear(room, from, to)
        ) {
          const via = { x: 900, y: 635 };
          if (nav.clear(room, from, via) && nav.clear(room, via, to)) {
            bend = via;
            return [id, to];
          }
        }
        return [id, to && nav.clear(room, from, to) ? to : from];
      }),
    );
    // Use only clear, navigable approach segments. Saved formations take precedence.
    if(living && !saved) living.space(bases,actors,nav,room,battle.s);
    if(staged&&!saved){
      const left={x:621,y:622},right={x:821,y:599};
      if(nav.clear(room,actors.hero,left)&&nav.clear(room,actors.enemy,right)&&nav.clear(room,left,right)){
        bases.hero=left;bases.enemy=right;
      }
    }
    const starts = Object.fromEntries(
      Object.entries(actors).map(([id, actor]) => [id, position(actor)]),
    );
    const marksOnGround = Object.entries(actors).map(([id, actor]) =>
      scene.add
        .ellipse(actor.x, actor.y, 58, 15, id === 'enemy' ? 0x3d2520 : 0x202c24, 0.7)
        .setStrokeStyle(1, 0xf1cb81, 0.55),
    );
    const flare = scene.add.graphics();
    const floating = advanced
      ? Object.fromEntries(
          Object.keys(actors).map((id) => [
            id,
            scene.add
              .text(0, 0, '', {
                fontFamily: 'system-ui',
                fontSize: '26px',
                fontStyle: 'bold',
                stroke: '#17251f',
                strokeThickness: 5,
              })
              .setOrigin(0.5)
              .setDepth(2000)
              .setVisible(false),
          ]),
        )
      : {};
    const poses = Object.fromEntries(
      [
        ['hero', 'hero-combat-' + battle.hero.playableId, 256, 6, 236 / 256],
        ['elara', 'j04-elara-combat', 627, 2, 0.91],
      ]
        .filter(([id, texture]) => actors[id] && scene.textures.exists(texture))
        .map(([id, texture, size, cols, origin]) => {
          const atlas = scene.textures.get(texture);
          for (let i = 0; i < 4; i++) {
            if (!atlas.has('j04-' + i))
              atlas.add('j04-' + i, 0, (i % cols) * size, Math.floor(i / cols) * size, size, size);
          }
          return [
            id,
            scene.add
              .sprite(0, 0, texture, 'j04-0')
              .setOrigin(0.5, origin)
              .setDisplaySize(110, 110)
              .setVisible(false),
          ];
        }),
    );
    const pixelPoses = new Set();
    if (scene.pixelCast) {
      for (const [id, name] of Object.entries({
        hero: scene.pixelCast[battle.hero.playableId],
        elara: 'elara',
        ordan: 'ordan',
        ...(scene.roster?{iria:'ranger'}:{}),
      })) {
        const key = 'books-pixel-' + name + '-poses';
        if (!actors[id] || !scene.textures.exists(key)) continue;
        poses[id]?.destroy();
        poses[id] = scene.add
          .sprite(0, 0, key, 0)
          .setOrigin(0.5, 52 / 56)
          .setDisplaySize(
            scene.vertical && ['cael', 'elara'].includes(name) ? (110 * 160) / 112 : 94,
            110,
          )
          .setVisible(false);
        pixelPoses.add(id);
      }
      const enemyKey = 'pixel-enemy-' + (battle.s.encounter?.variant || battle.s.kind);
      if (scene.textures.exists(enemyKey))
        actors.enemy
          .setTexture(enemyKey, 0)
          .setOrigin(0.5, 60 / 64)
          .setDisplaySize(enemyHeight(enemyKey), enemyHeight(enemyKey));
    }
    if(living){
      scene.livingActors={actors,poses,feet:{},paused:()=>paused};
      for(const mark of marksOnGround)mark.setVisible(false);
      for(const extra of [...scene.npcs,scene.ally]){
        if(extra&&!Object.values(actors).includes(extra)){
          extra.wasInField=extra.visible;
          extra.setVisible(false);
        }
      }
    }
    const clock = new Timeline(
      saved?.clock?.runId || crypto.randomUUID(),
      settle,
      saved?.clock,
      marks,
    );
    let rng = saved?.rng ?? randomState;
    let entrance = saved ? 740 : 0;
    let paused = Boolean(saved);
    let lastSave = clock.state.time;
    let lastFrame = performance.now();
    let autoAt = -1;
    const savedAction = saved?.clock?.pending;
    let cue =
      savedAction &&
      (savedAction.input?.kind === 'interrupt' ||
        saved.clock.time - savedAction.started >= marks.contact)
        ? savedAction.id
        : '';
    let previousView = '';
    let exit = null;
    let silentEnd=null,previousStrike=null;
    const spirit = actors.enemy;

    battle.rng = (n) => {
      rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
      return (rng % n) + 1;
    };
    camera.stopFollow();
    const normalZoom = camera.zoom;
    let combatZoom = Math.min(1.18, Math.max(0.87, normalZoom * 1.14));
    if(living){
      const points=Object.values(bases);
      if(window.LivingMaterials){
        const spread=Math.max(...points.map(p=>p.x))-Math.min(...points.map(p=>p.x));
        const portrait=camera.height>camera.width;
        const scale=portrait?1.22:Math.min(1.43,camera.height/455);
        combatZoom=Math.min(camera.width/(spread+(battle.s.kind==='j04'?165:136)),Math.max(combatZoom,scale));
      }
      center={x:points.reduce((v,p)=>v+p.x,0)/points.length,y:Math.max(...points.map(p=>p.y))+Math.min(52, camera.height*.056/combatZoom)};
    }
    if(window.LivingMaterials){
      const portrait=camera.height>camera.width;
      const feet=Math.max(...Object.values(bases).map(p=>p.y));
      const rise=feet-Math.min(...Object.values(bases).map(p=>p.y));
      const offset=portrait?camera.height*.10/combatZoom:Math.min(20,54-rise*.55)-(battle.s.encounter?.id==='bosque-willow-spirit'?22:0);
      const xs=Object.values(bases).map(p=>p.x);
      center.x=(Math.min(...xs)+Math.max(...xs))/2+(battle.s.kind==='j04'?18:0);
      center.y=feet+offset;
    }
    // Allow headroom for the Eco's leap, even after the impact zoom or a rotation.
    function frameWorkshop() {
      combatZoom = Math.min(camera.width / 340, camera.height / 307, 1.86);
      center.y = bases.hero.y + (camera.height > camera.width ? 42 : -22);
    }
    if (staged) frameWorkshop();
    const focus=window.LivingMaterials?.focus(scene,bases,battle.s);
    camera.pan(center.x, center.y, saved || reduced ? 0 : 690, 'Sine.easeInOut', true);
    camera.zoomTo(combatZoom, saved || reduced ? 0 : 690, 'Sine.easeInOut', true);
    node.hidden = false;
    node.focus();
    save();

    function save() {
      store({ clock: clock.state, rng, formation: bases });
    }

    function settle(action) {
      const before = JSON.parse(JSON.stringify(battle.s));
      const priorRng = rng;
      battle.events.length = 0;
      let ok;
      if (advanced && action.kind === 'enemy') {
        ok = action.native
          ? plans.applyNativeEnemy(battle, action)
          : plans.applyEnemy(battle, action);
      } else if (advanced && action.kind === 'resonance') ok = plans.resonance(battle);
      else if (action.kind === 'auto') {
        if (battle.actor?.id !== 'elara' || battle.actor.hp <= 0) return { ok: false };
        ok =
          battle.s.action &&
          battle.act(action.value, {
            precision: advanced && battle.s.forestResonance && action.value === 'attack',
          });
      } else {
        const empowered =
          advanced &&
          battle.s.forestResonance &&
          action.kind === 'act' &&
          ['attack', 'power', 'missile'].includes(action.value);
        ok = applyRules(battle, empowered ? { ...action, input: { age: marks.contact } } : action);
      }
      if (
        ok &&
        advanced &&
        battle.s.forestResonance &&
        ['act', 'auto'].includes(action.kind) &&
        ['attack', 'power', 'missile'].includes(action.value)
      ) {
        battle.s.forestResonance = false;
      }
      if (!ok) {
        battle.s = before;
        rng = priorRng;
        battle.log('La orden se canceló: comprueba recursos o participantes.');
      }
      if (action.kind === 'auto' && !battle.s.result) battle.end();
      const dice = staged && ok ? battle.rolls.slice() : [];
      battle.rolls.length = 0;
      const summary = battle.events
        .filter((event) => !event.startsWith('Turno de '))
        .slice(-3)
        .join(' ');
      battle.events.length = 0;
      const changes = Object.fromEntries(
        battle.s.units.map((unit) => [
          unit.id,
          unit.hp - before.units.find((old) => old.id === unit.id).hp,
        ]),
      );
      return { ok, outcome: battle.s.result, summary, changes, ...(staged ? {dice} : {}) };
    }

    function begin(kind, value) {
      if (paused || entrance < 740 || clock.phase !== 'selection') return;
      const a = battle.actor;
      if(staged){
        battle.rolls.length=0;
        if(kind==='end')previousStrike=clock.state.last;
      }
      if (!a || a.hp <= 0) return;
      if (kind === 'enemy' && consolidated && battle.s.encounterPolicy === 'native') {
        clock.start(plans.nativeIntent(battle, timing()));
      } else if (kind === 'enemy' && advanced) {
        clock.start(plans.enemyIntent(battle, timing()));
      } else if (kind === 'enemy') {
        const target = battle.s.units
          .filter((u) => u.team === 'party' && u.hp > 0)
          .sort(
            (a, b) =>
              Math.hypot(a.x - battle.enemy.x, a.y - battle.enemy.y) -
              Math.hypot(b.x - battle.enemy.x, b.y - battle.enemy.y),
          )[0];
        const sweep = battle.s.warning?.type === 'j04-sweep' && !battle.s.cancelNext;
        const executing = Boolean(target && !battle.s.cancelNext);
        if (scene.pixelCast && executing) sfx?.play('telegraph');
        clock.start({
          kind,
          actor: a.id,
          target: target?.id,
          charged: sweep,
          executing,
          interruptible: sweep && battle.s.pi >= 1,
          reaction: executing && timing() ? 'block' : null,
        });
      } else {
        const timed = kind === 'act' && ['attack', 'missile', 'power'].includes(value);
        clock.start({
          kind,
          value,
          actor: a.id,
          target: 'enemy',
          reaction: timed && timing() ? 'attack' : null,
        });
      }
      if(staged && kind==='end')silentEnd=clock.state.pending?.id;
      autoAt = -1;
      if (!reduced && !['end', 'move'].includes(kind)) {
        const from = bases[a.id];
        if (from&&!staged) camera.pan((center.x + from.x) / 2, center.y, 280, 'Sine.easeInOut', true);
      }
      save();
      render();
    }

    function react(kind, event) {
      const action = clock.state.pending;
      if (paused || !action) return;
      const at =
        consolidated && event
          ? eventTime(clock.state.time, lastFrame, event.timeStamp, performance.now())
          : clock.state.time;
      const receipt = clock.state.last?.id;
      const accepted = clock.react(action.id, kind, at);
      if (consolidated && event)
        lastFrame = Math.max(lastFrame, Math.min(event.timeStamp, performance.now()));
      if (accepted || receipt !== clock.state.last?.id) {
        save();
        if(staged && receipt!==clock.state.last?.id) staged.receipt(clock.state.last);
        render();
      }
    }

    function end() {
      if (exit) return;
      const from = position(scene.hero);
      const to =
        battle.s.result === 'victory' && nav.clear(room, from, returnPoint) ? returnPoint : from;
      exit = { from, to, elapsed: 0 };
      camera.pan(to.x, to.y - 48, reduced ? 0 : 560, 'Sine.easeInOut', true);
      camera.zoomTo(normalZoom, reduced ? 0 : 560, 'Sine.easeInOut', true);
      render();
    }

    function completeExit() {
      focus?.();
      detach();
      if(living){
        scene.livingActors=null;
        for(const extra of [...scene.npcs,scene.ally])if(extra?.wasInField!==undefined){
          extra.setVisible(extra.wasInField);delete extra.wasInField;
        }
        for(const a of Object.values(actors))a.setDepth(a.y);
      }
      node.hidden = true;
      for (const actor of Object.values(actors)){actor.clearTint?.();if(staged)actor.setAngle(0);}
      for (const id of Object.keys(poses)) actors[id].setVisible(true);
      for (const object of [
        spirit,
        flare,
        ...temporary,
        ...marksOnGround,
        ...Object.values(poses),
        ...Object.values(floating),
      ])
        object.destroy();
      camera.panEffect.reset();
      camera.zoomEffect.reset();
      camera.setZoom(normalZoom).startFollow(scene.hero, true, 0.12, 0.12);
      finish();
    }

    function button(label, handler) {
      const control = document.createElement('button');
      control.textContent = label;
      control.type = 'button';
      control.onclick = handler;
      if(staged && /^(Bloquear|Precisar|Interrumpir|Debilitar)/.test(label)){
        control.onpointerdown=e=>{if(e.isPrimary&&e.button===0){e.preventDefault();handler(e);}};
        control.onclick=e=>{if(e.detail===0)handler(e);};
      }
      return control;
    }

    function render() {
      const action = clock.state.pending;
      const elapsed = action ? clock.state.time - action.started : 0;
      const status = exit
        ? 'Regreso al sendero'
        : entrance < 740
          ? 'Tomando posiciones'
          : advanced && clock.phase === 'charge'
            ? 'Amenaza anunciada'
            : phases[clock.phase];
      node.dataset.phase = exit ? 'exit' : entrance < 740 ? 'formation' : clock.phase;
      node.dataset.receipt = clock.state.last?.id || '';
      node.dataset.actor = battle.actor?.id || '';
      node.dataset.reaction = action?.reaction || '';
      node.dataset.interruptible = String(Boolean(action?.interruptible));
      const message =
        (paused ? 'Pausa · ' : '') +
        status +
        (advanced && action?.announce && (!staged || elapsed < marks.contact) ? ' · ' + action.announce : '') +
        (action?.input ? ' · Entrada registrada' : '');
      if (phase.textContent !== message) phase.textContent = message;
      const stats =
        battle.s.units.map((u) => `${u.name} ${u.hp}/${u.max} PG`).join(' · ') +
        ` · ${battle.s.pi} PI`;
      if (lastStats !== stats || actorStatus.dataset.turn !== node.dataset.actor) {
        lastStats = stats;
        actorStatus.dataset.turn = node.dataset.actor;
        if (!consolidated) actorStatus.textContent = stats;
        else {
          const health = battle.s.units.map((unit) => {
            const label = document.createElement('span');
            label.toggleAttribute('data-active', unit.id === node.dataset.actor);
            label.append(unit.name + ' ' + unit.hp + '/' + unit.max + ' PG');
            const bar = document.createElement('meter');
            bar.min = 0;
            bar.max = unit.max;
            bar.value = unit.hp;
            bar.setAttribute('aria-label', 'Salud de ' + unit.name);
            label.append(bar);
            return label;
          });
          actorStatus.replaceChildren(...health, battle.s.pi + ' PI');
        }
      }
      if (advanced) {
        const states = battle.s.units
          .filter((u) => u.webbed || u.guard)
          .map((u) => u.name + (u.webbed ? ' enredado' : ' en guardia'));
        const info = [
          names[battle.enemy.weak] && 'Débil a ' + names[battle.enemy.weak],
          names[battle.enemy.resist] && 'Resiste ' + names[battle.enemy.resist],
          battle.s.forestResonance ? 'Resonancia preparada' : '',
          ...states,
        ]
          .filter(Boolean)
          .join(' · ');
        if (tactics.textContent !== info) tactics.textContent = info;
        const outcome = staged && clock.state.last?.id===silentEnd ? previousStrike : clock.state.last;
        const changes = Object.entries(outcome?.changes || {})
          .filter(([, hp]) => hp)
          .map(([id, hp]) => actorName(id) + (hp > 0 ? ' +' : ' ') + hp + ' PG');
        const detail = staged ? outcome?.summary?.replace(/\b(slash|piercing|arcane|fire)\b/g, key => names[key]) : outcome?.summary;
        const summary = [changes.join(' · '), detail].filter(Boolean).join('. ');
        if (result.textContent !== summary) result.textContent = summary;
      } else {
        tactics.textContent = '';
        result.textContent = '';
      }
      meters.value = elapsed;
      const a = battle.actor;
      const signature = [
        node.dataset.phase,
        paused,
        a?.id,
        action?.id,
        action?.input?.kind,
        battle.s.result,
        battle.s.action,
        elapsed >= marks.contact,
        elapsed > marks.close,
      ].join('|');
      if (signature === previousView) return;
      previousView = signature;
      const buttons = [];
      if (paused)
        buttons.push(
          button('Reanudar encuentro', () => {
            paused = false;
            lastFrame = performance.now();
            render();
          }),
        );
      else if (!exit && clock.phase === 'finished')
        buttons.push(
          button(battle.s.result === 'victory' ? 'Continuar' : 'Volver al punto seguro', end),
        );
      else if (
        entrance >= 740 &&
        clock.phase === 'selection' &&
        a?.team === 'party' &&
        !(a.id === 'elara' && auto())
      ) {
        if (battle.s.action) {
          buttons.push(
            button('Atacar', () =>
              begin('act', a.class === 'Mago' && battle.s.spells > 0 ? 'missile' : 'attack'),
            ),
          );
          const mechanism = {
            echo: 'Cerrar válvula',
            custodian: 'Cerrar rueda',
            whisper: 'Aislar foco',
            ash: 'Apagar soporte',
          }[battle.s.kind];
          if (
            consolidated &&
            mechanism &&
            (battle.s.kind === 'ash' ? battle.s.wheels.length < 2 : !battle.s.exposed)
          )
            buttons.push(button(mechanism, () => begin('act', 'mechanism')));
          if (consolidated && battle.s.kind === 'ash' && battle.s.wheels.length >= 2)
            buttons.push(button('Accionar palanca', () => begin('act', 'lever')));
          if (consolidated && battle.s.kind === 'custodian' && !battle.s.exposed)
            buttons.push(button('Golpear conducto', () => begin('act', 'conduit')));
          if (battle.s.kind === 'j04')
            buttons.push(
              button(
                battle.s.j04Foci.length ? 'Aislar foco de pizarra' : 'Aislar foco de cerámica',
                () => begin('act', 'mechanism'),
              ),
            );
          buttons.push(button('Defender', () => begin('act', 'guard')));
          if (consolidated && a.power)
            buttons.push(button('Ataque poderoso', () => begin('act', 'power')));
          if (consolidated && a.class === 'Mago' && battle.s.spells && !battle.s.spellArmor)
            buttons.push(button('Armadura mágica', () => begin('act', 'armor')));
          if (consolidated && ['furia', 'finta', 'marcar', 'canalizar'].includes(a.action))
            buttons.push(button(a.actionLabel || a.action, () => begin('act', a.action)));
          if (a.hp < a.max && battle.s.potions)
            buttons.push(button('Poción', () => begin('act', 'potion')));
          if (advanced && battle.s.pi >= 2 && !battle.s.forestResonance)
            buttons.push(button('Resonancia · 2 PI', () => begin('resonance')));
          for (const tech of battle.availableTechs())
            buttons.push(
              button(
                advanced &&
                  ['elaraCombo', 'caceriaSincronizada', 'convergenciaCeniza'].includes(tech.id)
                  ? tech.name + ' · Elara · ' + tech.cost + ' PI'
                  : consolidated &&
                      a.action === 'canalizar' &&
                      tech.id === 'llamaArcana' &&
                      window.CenizasWebDev?.isPolished?.()
                    ? tech.name + ' · Dúo · ' + tech.cost + ' PI'
                    : tech.name,
                () => begin('tech', tech.id),
              ),
            );
        }
        buttons.push(button('Terminar turno', () => begin('end')));
      } else if (!action?.input && ['reaction', 'impact'].includes(clock.phase)) {
        if (action?.reaction)
          buttons.push(
            button(
              action.reaction === 'block' ? 'Bloquear · Espacio' : 'Precisar · Espacio',
              (event) => react(action.reaction, event),
            ),
          );
        if (action?.partiallyInterruptible && elapsed < marks.contact)
          buttons.push(button('Debilitar · U · 1 PI', (event) => react('disrupt', event)));
        if (action?.interruptible && elapsed < marks.contact)
          buttons.push(
            button(advanced ? 'Interrumpir · I · 2 PI' : 'Interrumpir · I · 1 PI', (event) =>
              react('interrupt', event),
            ),
          );
      }
      node.toggleAttribute(
        'data-many-actions',
        consolidated && buttons.length >= 8 && window.CenizasWebDev?.isPolished?.() === true,
      );
      panel.replaceChildren(...buttons);
    }

    const fallen = new Map();
    const ease = (x) => {
      const u = Math.max(0, Math.min(1, x));
      return u * u * (3 - 2 * u);
    };
    const heavy = battle.s.kind === 'custodian';
    const roots = battle.s.kind === 'j04';
    const flying = /-(moth|wisp|raven|spirit)$/.test(actors.enemy.texture?.key);
    function draw(dt) {
      const action = clock.state.pending;
      const age = action ? clock.state.time - action.started : 0;
      const active = action && actors[action.actor];
      const target = action && actors[action.target];
      const swing =
        action &&
        (action.kind === 'enemy'
          ? action.executing
          : action.kind === 'tech' || ['attack', 'power', 'missile'].includes(action.value));
      const receipt = clock.state.last?.id === action?.id ? clock.state.last : null;
      const damage = receipt && action ? receipt.changes?.[action.target] : null;
      const magic = action?.value === 'missile' || action?.value === 'convergenciaCeniza';
      const impact =
        swing &&
        target &&
        age >= marks.contact &&
        age <= (consolidated ? marks.recover : marks.close) &&
        action.input?.kind !== 'interrupt' &&
        (!consolidated || receipt?.ok);
      Object.entries(actors).forEach(([id, actor], index) => {
        const from = starts[id];
        const to = bases[id];
        const ratio = scene.pixelCast ? ease(entrance / 740) : Math.min(1, entrance / 740);
        let point = { x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio };
        if (id === 'elara' && bend && ratio < 1) {
          const [a, b, u] =
            ratio < 0.4 ? [from, bend, ratio / 0.4] : [bend, to, (ratio - 0.4) / 0.6];
          point = { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
        }
        const combo =
          advanced &&
          action?.kind === 'tech' &&
          ['elaraCombo', 'convergenciaCeniza', 'caceriaSincronizada'].includes(action.value);
        const assisting =
          combo && id === 'elara' && battle.s.units.some((u) => u.id === id && u.hp > 0);
        if (
          (actor === active || assisting) &&
          swing &&
          (!consolidated || !magic) &&
          target &&
          !reduced &&
          action.input?.kind !== 'interrupt'
        ) {
          let fraction =
            age < marks.contact
              ? age / marks.contact
              : Math.max(0, 1 - (age - marks.contact) / (marks.end - marks.contact));
          const goal = bases[action.target];
          let reachRatio = 0.55;
          if (scene.pixelCast) {
            // Load onto the back foot, strike, hold, then ease home on the existing clock.
            const load = id === 'enemy' && heavy ? 0.67 : 0.49;
            const u = age / marks.contact;
            fraction =
              u < load
                ? -0.11 * ease(u / load)
                : u < 1
                  ? -0.11 + 1.11 * ease((u - load) / (1 - load))
                  : 1 - ease((age - marks.contact - 54) / (marks.end - marks.contact - 54));
            const distance = Math.hypot(goal.x - point.x, goal.y - point.y);
            const gap = heavy ? 76 : roots ? 69 : 49;
            reachRatio = Math.max(0, Math.min(0.68, 1 - gap / Math.max(1, distance)));
            if (id === 'enemy' && roots) reachRatio *= scene.painted ? 0 : 0.23;
          }
          if(staged){
            const advance=ease((age-110)/400), thrust=ease((age-495)/165);
            const retreat=ease((age-716)/324);
            reachRatio=Math.max(0,1-54/Math.max(1,Math.hypot(goal.x-point.x,goal.y-point.y)));
            fraction=(-.06*ease(age/110)+.82*advance+.24*thrust)*(1-retreat);
          }
          const reach = {
            x: point.x + (goal.x - point.x) * reachRatio * fraction,
            y:
              point.y +
              (goal.y - point.y) * reachRatio * fraction +
              (scene.pixelCast && assisting ? 34 * fraction : 0),
          };
          if (nav.clear(room, point, reach)) point = reach;
        }
        const unit = battle.s.units.find((unit) => unit.id === id);
        const deflect=action?.input?.kind==='block';
        const recoil=staged&&!reduced&&swing&&target&&age>=660?Math.sin(Math.PI*ease((age-660)/332)):0;
        if(recoil && (actor===target || actor===active&&deflect)){
          const force=actor===active?28:deflect?5:damage?23:11;
          const q={x:point.x+Math.sign(to.x-bases[actor===active?action.target:action.actor].x)*force*recoil,y:point.y+(damage?2:-10)*recoil};
          if(nav.clear(room,point,q))point=q;
        }
        const groundY = point.y;
        if(staged&&!reduced&&actor===active&&swing&&!magic){
          point.y-=Math.sin(Math.PI*ease((age-388)/272))*(id==='enemy'?24:7);
        }
        if(living)scene.livingActors.feet[id]=groundY;
        if (scene.pixelCast && !reduced && id === 'enemy' && flying && unit?.hp > 0)
          point.y -= 8 + 5 * Math.sin(clock.state.time / 225);
        const dx = point.x - actor.x;
        const dy = point.y - actor.y;
        actor
          .setPosition(point.x, point.y)
          .setDepth(point.y)
          .setAlpha(unit?.hp > 0 ? 1 : 0.34);
        if (id === 'hero' || id === 'elara') motion.frame(actor, dx, dy, dt);
        else if (consolidated && actor.npcId) allies.step(actor, dx, dy, dt);
        const pixelEnemy = id === 'enemy' && actor.texture?.key?.startsWith('pixel-enemy-');
        if (pixelPoses.has(id) || pixelEnemy) {
          const acting = actor === active || assisting;
          const parrying = actor === target && action?.input?.kind === 'block';
          const interrupted = actor === active && action?.input?.kind === 'interrupt';
          const struck = (impact && actor === target && (damage || parrying)) || interrupted;
          if (unit?.hp > 0) fallen.delete(id);
          else if (!fallen.has(id)) fallen.set(id, clock.state.time);
          const collapse = reduced ? 1 : ease((clock.state.time - fallen.get(id)) / 330);
          const running=staged&&!reduced&&acting&&swing&&!magic&&((age>115&&age<436)||(age>800&&age<1010));
          const pose =
            unit?.hp <= 0
              ? 4
              : parrying
                ? 2
                : struck
                  ? 3
                  : running && !pixelEnemy ? -1 : acting && combo
                    ? 5
                    : acting && swing
                      ? magic
                        ? 1
                        : 0
                      : unit?.guard || (acting && action?.value === 'guard')
                        ? 2
                        : -1;
          const frame =
            pose === 4
              ? Math.round(
                  (pixelEnemy && !scene.roster &&
                  !(
                    scene.vertical &&
                    ['pixel-enemy-j04', 'pixel-enemy-custodian'].includes(actor.texture.key)
                  )
                    ? 3
                    : 7) * collapse,
                )
              : reduced || !action
                ? 4
                : struck && !parrying
                  ? Math.min(7, 2 + Math.floor(Math.max(0, age - marks.contact) / 32))
                  : age < marks.contact
                    ? Math.floor((4 * age) / marks.contact)
                    : Math.min(
                        7,
                        4 + Math.floor((4 * (age - marks.contact)) / (marks.end - marks.contact)),
                      );
          const alpha = pose === 4 ? 1 - 0.68 * collapse : 1;
          if (pixelEnemy && scene.painted && roots && actor.texture.key==='pixel-enemy-j04') {
            const hit=action?.value==='mechanism' && age>=marks.contact && age<marks.recover && receipt?.ok;
            actor.setAlpha(alpha);
            window.CenizasAtelier.root(actor,bases.hero.x>point.x,reduced?0:clock.state.time,pose,frame,battle.s.j04Foci.length,hit&&!reduced);
          } else if(pixelEnemy && scene.roster) {
            actor.setAlpha(alpha).setFlipX(bases.hero.x>point.x);
            window.CenizasAtelier.creature(actor,pose,frame,reduced?0:clock.state.time,battle.s.exposed);
          } else if (pixelEnemy) {
            const row = pose < 0 ? 0 : pose + 1;
            actor
              .setAlpha(alpha)
              .setFrame(
                row * 8 +
                  (row === 0
                    ? reduced
                      ? 0
                      : Math.floor(clock.state.time / (heavy ? 215 : flying ? 98 : 145)) % 8
                    : frame),
              );
            actor.setFlipX(bases.hero.x > point.x);
          } else {
            if (pose < 0 && actor.walkColumns === 8 && !dx && !dy) {
              actor.walkDirection = bases.enemy.x < point.x ? 1 : 2;
              motion.frame(actor, 0, 0, 0);
            }
            actor.setVisible(pose < 0);
            poses[id]
              .setAlpha(alpha)
              .setVisible(pose >= 0)
              .setFrame(actor.atelierId
                ? window.CenizasAtelier.pose(poses[id],actor.atelierId,point.y,pose,frame)
                : Math.max(0, pose) * 8 + frame)
              .setFlipX(bases.enemy.x < point.x)
              .setPosition(point.x, point.y)
              .setDepth(point.y);
          }
        } else if (poses[id]) {
          const animated =
            (actor === active || assisting) &&
            swing &&
            !reduced &&
            action.input?.kind !== 'interrupt';
          actor.setVisible(!animated);
          const pose = age < marks.contact ? 1 : age < marks.recover ? 2 : 3;
          poses[id]
            .setVisible(animated)
            .setFrame('j04-' + pose)
            .setPosition(point.x, point.y)
            .setDepth(point.y);
        }
        if(living){
          if(staged&&!reduced){
            const dir=bases.enemy.x>bases.hero.x?1:-1;
            const lean=actor===active&&swing?(-8*ease(age/268)+21*ease((age-495)/165))*(1-ease((age-710)/274)):0;
            const tilt=dir*(id==='enemy'?-1:1)*(lean-(actor===target?recoil*(deflect?4:15):0));
            actor.setAngle(tilt);
            poses[id]?.setAngle(tilt);
          }
          const z=1110+point.y*.63;
          actor.setDepth(z);
          poses[id]?.setDepth(z);
        }
        if (scene.pixelCast && id === 'enemy')
          marksOnGround[index].setScale(heavy ? 1.65 : roots ? 1.38 : flying ? 0.67 : 1, 1);
        marksOnGround[index]
          .setPosition(point.x, groundY)
          .setDepth(Math.min(point.y, groundY) - 0.5);
        if (floating[id]) {
          const change =
            action && clock.state.last?.id === action.id ? clock.state.last.changes?.[id] : 0;
          floating[id]
            .setVisible(Boolean(change))
            .setText(change > 0 ? '+' + change : String(change || ''))
            .setColor(change > 0 ? '#b9ffd1' : '#ffdfa4')
            .setPosition(
              point.x,
              point.y -
                (pixelEnemy ? actor.displayHeight * 0.95 : 96) -
                (reduced ? 0 : Math.max(0, age - marks.settle) / 28),
            );
        }
      });
      flare.clear();
      if (
        scene.pixelCast &&
        !reduced &&
        active &&
        target &&
        swing &&
        action.input?.kind !== 'interrupt'
      ) {
        const charge = ease(age / marks.contact);
        const light = magic ? 0xbddcff : roots ? 0xf7b16c : 0x83e8e1;
        const x = active.x,
          y = active.y - (active === actors.enemy ? active.displayHeight * 0.54 : 51);
        flare.setDepth(Math.max(active.y, target.y) + 2);
        if (age < marks.contact && (magic || (active === actors.enemy && (roots || heavy)))) {
          for (let i = 0; i < 6; i++) {
            const angle = age * 0.005 + (i * Math.PI) / 3,
              r = 47 - 31 * charge;
            flare
              .fillStyle(light, 0.3 + 0.65 * charge)
              .fillCircle(x + Math.cos(angle) * r, y + Math.sin(angle) * r, 1 + charge * 2);
          }
        }
        if (roots && active === actors.enemy && age > marks.open && age < marks.recover) {
          const t =
            age < marks.contact
              ? ease((age - marks.open) / (marks.contact - marks.open))
              : 1 - ease((age - marks.contact) / (marks.recover - marks.contact));
          for (const side of [-1, 1]) {
            const mid = (x + target.x) * 0.5,
              end = x + (target.x - x) * t;
            flare
              .lineStyle(4, 0x803c29, 0.9)
              .lineBetween(x, y, mid + (x - mid) * (1 - t), y + side * 25 * t)
              .lineBetween(
                mid + (x - mid) * (1 - t),
                y + side * 25 * t,
                end,
                y + (target.y - 34 - y) * t,
              );
            flare.fillStyle(light, 0.9).fillCircle(end, y + (target.y - 34 - y) * t, 3);
          }
        }
      }
      if(staged && !reduced){
        const zoom=swing?ease(age/580)*(1-ease((age-710)/330)):0;
        if(entrance>=740){
          frameWorkshop();
          camera.setZoom(combatZoom*(1+.085*zoom));
          camera.centerOn(center.x+(swing&&target?(target.x-center.x)*.21*zoom:0),center.y);
        }
        if(active&&target&&swing&&action.input?.kind!=='interrupt'){
          flare.setDepth(1940);
          staged.weapon(flare,active,target,age,action,magic,damage);
        }
      }
      if (impact) {
        const color =
          action.input?.kind === 'block'
            ? 0xb2dbff
            : action.input?.kind === 'disrupt'
              ? 0xffb694
              : action.kind === 'tech' || action.value === 'missile'
                ? 0xc2c2ff
                : 0xf6d387;
        flare.setDepth(target.y + 2).lineStyle(4, color, reduced ? 0.55 : 0.92);
        if(living&&!reduced){
          const fraction=ease((age-marks.contact)/(marks.recover-marks.contact));
          living.strike(flare,target,fraction,color,action.input?.kind==='block',damage,magic);
        }
        if (!living && scene.pixelCast && !reduced && (damage || action.input?.kind === 'block')) {
          const u = ease((age - marks.contact) / (marks.recover - marks.contact));
          for (let i = 0; i < 7; i++) {
            const a = i * 2.4,
              r = 13 + u * (26 + i * 3);
            flare
              .fillStyle(color, 1 - u)
              .fillRect(target.x + Math.cos(a) * r, target.y - 36 + Math.sin(a) * r + u * 11, 4, 3);
          }
        }
        if ((!living || reduced) && consolidated && magic) {
          flare.lineBetween(
            active?.x ?? target.x,
            (active?.y ?? target.y) - 46,
            target.x,
            target.y - 35,
          );
          flare.strokeCircle(target.x, target.y - 35, 24);
        } else if (!living || reduced) {
          flare.strokeCircle(
            target.x,
            target.y - 35,
            reduced ? 18 : 13 + (age - marks.contact) / 12,
          );
        }
        if (cue !== action.id) {
          cue = action.id;
          if(staged&&!reduced&&(damage||action.input?.kind==='block'))camera.shake(92,.004);
          sfx?.play(
            action.input?.kind === 'block'
              ? 'block'
              : action.kind === 'tech' || magic
                ? 'tech'
                : consolidated && !damage
                  ? 'miss'
                  : 'hit',
          );
        }
      } else if (
        advanced &&
        action &&
        active &&
        age >= marks.contact &&
        age < marks.recover &&
        (action.kind === 'resonance' || ['guard', 'potion', 'mechanism'].includes(action.value))
      ) {
        const color =
          action.value === 'potion' ? 0x95e6a6 : action.value === 'guard' ? 0xb2dbff : 0x88f5ea;
        flare.setDepth(active.y + 2).lineStyle(3, color, 0.8);
        flare.strokeEllipse(
          active.x,
          active.y - 4,
          reduced ? 48 : 46 + (age - marks.contact) / 7,
          16,
        );
        if(scene.painted && roots && action.value==='mechanism' && receipt?.ok){
          const first=battle.s.j04Foci.length===1;
          const scale=scene.roster?1.35:1;
          const side=(actors.enemy.flipX?-1:1)*scale;
          flare.setDepth(actors.enemy.y+1).lineStyle(3,first?0xffbd58:0x51e8d8,.92)
            .strokeCircle(actors.enemy.x+side*(first?16:33),actors.enemy.y-scale*(first?66:62),reduced?12:7+(age-marks.contact)/12);
        }
        if (cue !== action.id) {
          cue = action.id;
          sfx?.play(
            action.value === 'guard'
              ? 'block'
              : action.value === 'mechanism'
                ? battle.s.kind === 'j04'
                  ? 'focus'
                  : 'mechanism'
                : 'tech',
          );
        }
      } else if (clock.phase === 'interrupted' && cue !== action.id) {
        cue = action.id;
        sfx?.play('interrupt');
      }
      if(living)flare.setDepth(1930);
    }

    function pollController(now) {
      const pad = Array.from(navigator.getGamepads?.() || []).find(
        (device) => device?.mapping === 'standard',
      );
      const held = pad?.buttons.map((control) => control.pressed) || [];
      const pressed = (index) => held[index] && !padHeld[index];
      const controls = Array.from(panel.querySelectorAll('button'));
      const active = controls.indexOf(document.activeElement);
      if (pressed(14) || pressed(15)) {
        const offset = pressed(14) ? -1 : 1;
        controls[active < 0 ? 0 : (active + offset + controls.length) % controls.length]?.focus();
      }
      const action = clock.state.pending;
      if (pressed(0)) {
        if (action?.reaction && ['reaction', 'impact'].includes(clock.phase))
          react(action.reaction, { timeStamp: now });
        else controls[Math.max(0, active)]?.click();
      } else if (pressed(2)) react('disrupt', { timeStamp: now });
      else if (pressed(3)) react('interrupt', { timeStamp: now });
      padHeld = held;
    }

    function update() {
      if (paused) return;
      const now = performance.now();
      if (consolidated && !document.querySelector('dialog[open]')) pollController(now);
      const dt = Math.min(120, Math.max(0, now - lastFrame));
      lastFrame = now;
      if (exit) {
        exit.elapsed += dt;
        const progress = reduced ? 1 : Math.min(1, exit.elapsed / 560);
        const hero = scene.hero;
        const x = exit.from.x + (exit.to.x - exit.from.x) * progress;
        const y = exit.from.y + (exit.to.y - exit.from.y) * progress;
        motion.frame(hero, x - hero.x, y - hero.y, dt);
        hero.setPosition(x, y).setDepth(y);
        spirit.setAlpha(0.34 * (1 - progress));
        if (progress >= 1) completeExit();
        return;
      }
      entrance = Math.min(740, entrance + dt);
      const receipt = clock.state.last?.id;
      if (entrance >= 740) {
        clock.advance(clock.state.time + dt);
        const a = battle.actor;
        if (staged && clock.phase==='selection' && a?.team==='party' && !battle.s.action) begin('end');
        if (clock.phase === 'selection' && (a?.team === 'enemy' || (a?.id === 'elara' && auto()))) {
          if (autoAt < 0) autoAt = clock.state.time + (staged ? 90 : consolidated ? 180 : 420);
          if (clock.state.time >= autoAt) {
            if (a.team === 'enemy') begin('enemy');
            else
              begin(
                'auto',
                advanced
                  ? plans.autoAction(battle, tactic())
                  : battle.autoPlan(tactic()).action || 'attack',
              );
          }
        }
      }
      if (
        receipt !== clock.state.last?.id ||
        (clock.state.pending && clock.state.time - lastSave >= 120)
      ) {
        lastSave = clock.state.time;
        save();
        if(staged && receipt!==clock.state.last?.id) staged.receipt(clock.state.last);
      }
      draw(dt);
      render();
    }

    function pause() {
      if (paused) return;
      paused = true;
      save();
      render();
    }

    function visibility() {
      if (document.hidden) pause();
    }
    function keyboard(event) {
      if (
        paused ||
        event.repeat ||
        document.querySelector('dialog[open]') ||
        !clock.state.pending ||
        ['SELECT', 'TEXTAREA', 'INPUT'].includes(event.target.tagName)
      )
        return;
      if (!['Space', 'KeyI', 'KeyU'].includes(event.code)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      react(
        event.code === 'KeyI'
          ? 'interrupt'
          : event.code === 'KeyU'
            ? 'disrupt'
            : clock.state.pending.reaction,
        event,
      );
    }

    function detach() {
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', pause);
      window.removeEventListener('keydown', keyboard, true);
    }

    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', pause);
    window.addEventListener('keydown', keyboard, true);
    if (returning) camera.centerOn(center.x, center.y);
    render();
    draw(0);
    return { update, pause };
  }

  window.CenizasJ04Scene = { mount, visibleEnemy, anchor, seed };
})();
