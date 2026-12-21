// Local props use the same world coordinates as the interaction and path checks.
window.CenizasBookProps = (scene, Motion) => {
  const figures = Array.from({ length: 3 }, () => scene.add.graphics());
  const [prop, person, other] = figures;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let follower,
    last,
    step = 0;
  function rect(g, x, y, w, h, color) {
    g.fillStyle(color).fillRect(x, y, w, h);
  }
  function beam(g, x, y, x2, y2, w, color) {
    g.lineStyle(w, 0x271d22)
      .lineBetween(x, y, x2, y2)
      .lineStyle(w - 3, color)
      .lineBetween(x, y, x2, y2);
  }
  function ring(g, x, y, r, color) {
    g.lineStyle(7, 0x301d19).strokeCircle(x, y, r).lineStyle(3, color).strokeCircle(x, y, r);
  }
  function place(g, x, y) {
    g.clear().setPosition(x, y).setDepth(y);
  }
  let resident;
  function citizen(g, woman, moving) {
    if(scene.roster){
      const key=woman?'books-pixel-witness':'books-pixel-driver';
      const frame=moving?[1,2,3,2][Math.floor(step/12)%4]:0;
      if(!resident)resident=scene.add.sprite(g.x,g.y,key,0);
      if(moving&&Math.abs(g.x-resident.x)>.01)resident.setFlipX(g.x<resident.x);
      if(!moving)resident.setFlipX(false);
      resident.setTexture(key,frame).setOrigin(.5,119/128).setDisplaySize(102,102)
        .setPosition(g.x,g.y).setDepth(g.y).setVisible(true);
      if(window.LivingWorld)scene.livingResident=resident;
      else g.fillStyle(0x17141a,.38).fillEllipse(0,1,40,10);
      return;
    }
    const foot = moving ? Math.round(5 * Math.sin(step * 0.14)) : 0;
    g.fillStyle(0x17141a, 0.38).fillEllipse(0, 1, 40, 10);
    for (const s of [-1, 1]) {
      beam(g, 6 * s, -25, 7 * s + foot * s, -3, 10, 0x403334);
      rect(g, 7 * s + foot * s - 6, -5 - Math.max(0, s * foot), 12, 6, 0x211f28);
    }
    const body = woman ? 0x774457 : 0x254051;
    rect(g, -14, -56, 28, 36, 0x291d29);
    rect(g, -12, -54, 24, 33, body);
    rect(g, -11, -53, 5, 29, woman ? 0xa46062 : 0x3f656f);
    rect(g, 8, -52, 4, 26, woman ? 0x562e44 : 0x182b43);
    if (woman) {
      rect(g, -18, -37, 36, 24, body);
      rect(g, -11, -38, 20, 22, 0xd2ac76);
    }
    rect(g, -14, -42, 28, 5, 0x553626);
    rect(g, -6, -42, 7, 5, 0xe8bb66);
    for (const s of [-1, 1]) {
      beam(g, s * 12, -50, s * 17 - foot * s, -32, 10, woman ? 0xbf8851 : 0x658178);
      rect(g, s * 17 - foot * s - 4, -33, 8, 7, 0xcf8759);
    }
    rect(g, -12, -75, 24, 22, 0x332129);
    rect(g, -9, -70, 18, 16, 0xd48d63);
    rect(g, -9, -69, 15, 11, 0xf2bb81);
    rect(g, -9, -67, 5, 2, 0x663936);
    rect(g, 3, -67, 5, 2, 0x663936);
    rect(g, -2, -58, 5, 2, 0x873936);
    rect(g, -8, -64, 3, 4, 0x39282c);
    rect(g, 4, -64, 3, 4, 0x39282c);
    if (woman) {
      rect(g, -12, -77, 24, 8, 0xf5deb1);
      rect(g, 9, -72, 5, 19, 0xe2c99c);
      ring(g, 16, -34, 9, 0xb88253);
      rect(g, 4, -32, 25, 12, 0x8e5538);
      rect(g, 4, -32, 25, 3, 0xe9b965);
    } else {
      rect(g, -17, -73, 34, 5, 0xad753b);
      rect(g, -10, -81, 20, 9, 0x87502b);
      rect(g, -9, -58, 18, 8, 0x473633);
      rect(g, -7, -51, 16, 6, 0xba4d31);
    }
  }
  function wheel(g, x, y) {
    ring(g, x, y, 23, 0xd1a062);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 4,
        dx = 20 * Math.cos(a),
        dy = 20 * Math.sin(a);
      beam(g, x - dx, y - dy, x + dx, y + dy, 5, 0xb87e46);
    }
    g.fillStyle(0xefd092).fillCircle(x, y, 5);
  }
  function update(state, t, dt, task, battle) {
    const b = state.book2 || {},
      id = task?.[0];
    const statement=scene.roster&&state.place==='plaza'&&!state.flags.branchDone&&state.flags.statement==='pending';
    const key = [state.place, id,statement, b.repair, b.rescue, b.wagon, !!battle].join('|');
    if (last !== key) {
      last = key;
      follower = null;
      resident?.setVisible(false);
      figures.forEach((g) => g.clear().setAlpha(1));
      if (battle) return;
      if(statement){
        const key='books-pixel-neighbor';
        if(!resident)resident=scene.add.sprite(578,606,key,2);
        if(window.LivingWorld)scene.livingResident=resident;
        resident.setTexture(key,2).setOrigin(.5,119/128).setDisplaySize(104,104)
          .setFlipX(false).setPosition(578,606).setDepth(606).setVisible(true);
      }
      if (id === 'portal') {
        place(person, 529, 483);
        citizen(person, true, false);
      }
      if (id === 'botica') {
        follower = new Motion.Follower(scene.hero.x, scene.hero.y);
        place(prop, 408, 622);
        for (const x of [-32, 32]) beam(prop, x, 0, x, -90, 10, 0x966237);
        rect(prop, -37, -95, 74, 23, 0x285342);
        rect(prop, -4, -93, 8, 18, 0xffe7a6);
        rect(prop, -10, -87, 20, 6, 0xffe7a6);
      }
      if (id === 'board' || id === 'courtyardGate') {
        place(prop, 968, 548);
        beam(prop, 0, 0, 0, -64, 11, 0x9f6339);
        rect(prop, -29, -72, 58, 43, 0x51362b);
        rect(prop, -24, -68, 48, 35, 0xd4b57d);
        for (let i = 0; i < 4; i++) rect(prop, -18, -62 + i * 6, 24 + i * 3, 2, 0x72422b);
        place(other, 980, 764);
        for (const s of [-1, 1]) {
          rect(other, s * 41 - 6, -73, 13, 74, 0x625146);
          rect(other, s * 41 - 9, -79, 19, 8, 0xba9763);
        }
        beam(other, -43, -80, 43, -80, 10, 0x886344);
        if (id === 'board') beam(other, -39, -28, 39, -28, 9, 0xaa703c);
      }
      if (state.place === 'bosque' && (b.repair || b.wagon)) {
        place(prop, 600, 550);
        prop.fillStyle(0x261a14, 0.32).fillEllipse(0, 0, 125, 20);
        for (let k = 0; k < 3; k++) beam(prop, -45, -55 + 10 * k, 38, -55 + 10 * k, 12, 0xac7043);
        wheel(prop, -34, -23);
        wheel(prop, b.wagon ? 30 : 61, b.wagon ? -23 : 5);
        if (!b.wagon) beam(prop, -19, -13, 35, -6, 8, 0xd8ae69);
        if (b.repair === 'chocked') beam(prop, -2, -4, 10, -26, 10, 0xbfa170);
      }
      if (state.place === 'embarcadero' && b.errand === 'dock') {
        place(person, 1220, 507);
        citizen(person, false, false);
        place(prop, 1220, 511);
        prop.fillStyle(0x21191e, 0.29).fillEllipse(0, 3, 100, 14);
        if (b.rescue !== 'free') beam(prop, -46, -11, 46, -20, 14, 0x876346);
        place(other, 1050, 520);
        beam(other, 0, 0, 0, -65, 16, 0x835134);
        ring(other, 0, -37, 13, 0xe4c487);
        if (b.rescue === 'rigged') beam(other, 0, -35, 161, -31, 5, 0xe4c487);
      }
    }
    if (
      !battle &&
      !still &&
      ['board', 'axle', 'mount', 'post', 'freeDriver', 'botica', 'courtyardGate'].includes(id)
    ) {
      const highlight = ['post', 'courtyardGate'].includes(id) ? other : prop;
      highlight.setAlpha(0.94 + 0.06 * Math.sin(t * 0.004));
    }
    if (!follower || battle) return;
    follower.record(scene.hero.x, scene.hero.y);
    const travel = follower.update(dt, 41);
    step += travel;
    place(person, follower.x, follower.y);
    citizen(person, true, travel > 0);
  }
  scene.events.once('shutdown', () => figures.forEach((g) => g.destroy()));
  return { update };
};

// The cinematic borrows the existing encounter textures, then releases its own objects.
window.CenizasGateIntro = async (scene, pixel, play) => {
  const nodes = [];
  const add = (node) => {
    nodes.push(node);
    return node;
  };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animations = [];
  function animate(node, config) {
    if (!still) animations.push(scene.tweens.add({ targets: node, ...config }));
  }
  try {
    const glass = add(scene.add.graphics().setDepth(498));
    glass
      .fillStyle(0x51301c)
      .fillRect(744, 445, 88, 54)
      .fillStyle(0xf1d6a1)
      .fillRect(750, 450, 76, 42);
    for (let i = 0; i < 5; i++) glass.fillStyle(0x795037).fillRect(758, 458 + i * 6, 51 - i * 3, 2);
    glass
      .fillStyle(0x8ad5ec, 0.3)
      .fillRect(746, 445, 84, 52)
      .lineStyle(3, 0xbde1da)
      .strokeRect(745, 445, 85, 53);
    const wheels = [610, 950].map((x) => {
      const g = add(scene.add.graphics().setPosition(x, 459).setDepth(470));
      g.lineStyle(7, 0x402620).strokeCircle(0, 0, 25).lineStyle(4, 0xdf9952).strokeCircle(0, 0, 25);
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3;
        g.lineBetween(24 * Math.cos(a), 24 * Math.sin(a), -24 * Math.cos(a), -24 * Math.sin(a));
      }
      return g;
    });
    const gate = add(
      scene.add
        .sprite(
          891,
          435,
          pixel ? 'pixel-enemy-custodian' : 'forest-sentinel',
          pixel ? 0 : undefined,
        )
        .setOrigin(0.5, 1)
        .setDepth(435)
        .setVisible(false),
    );
    gate.setScale((pixel ? 166 : 148) / gate.height);
    await play([
      {
        text: 'El registro queda a salvo bajo el vidrio. El peso de la verja dobla los barrotes.',
        focus: [790, 468],
      },
      {
        text: 'La presión vuelve a las dos ruedas laterales. El agua golpea los conductos.',
        focus: [672, 461],
        enter: () => {
          window.CenizasSfx?.play('mechanism');
          wheels.forEach((w) => animate(w, { angle: 135, duration: 650 }));
        },
      },
      {
        text: 'La piedra se incorpora. Las juntas se encienden una tras otra.',
        focus: [875, 420],
        enter: () => {
          window.CenizasSfx?.play('telegraph');
          gate.setVisible(true);
          if (!still) {
            gate.y += 45;
            animate(gate, { y: 435, duration: 500, ease: 'Sine.easeOut' });
          }
          if (pixel) gate.setFrame(scene.roster?9:4);
          wheels.forEach((w) => w.setAlpha(0.85));
        },
      },
      {
        text: 'Ordan grita desde la plataforma. «¡No te quedes frente al brazo!». Cierra las dos ruedas o agota la fuerza del Custodio.',
        focus: [790, 532],
      },
    ]);
  } finally {
    animations.forEach((t) => t.stop());
    nodes.forEach((n) => n.destroy());
  }
};
