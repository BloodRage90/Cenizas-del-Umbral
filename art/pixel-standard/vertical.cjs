// Original, articulated 18.A.2.1 drawings. Run with Node and Playwright from root.
const { chromium } = require('@playwright/test');
const fs = require('node:fs');
function sheet([id, attack]) {
  const stone = id === 'custodian',
    root = id === 'j04',
    monster = stone || root,
    el = id === 'elara',
    npc = id === 'maela',
    knight = id === 'cael';
  const W = 160,
    H = monster ? 160 : 112,
    rows = monster ? 6 : attack ? 7 : npc ? 5 : 4;
  const canvas = document.createElement('canvas');
  canvas.width = W * 8;
  canvas.height = H * rows;
  const g = canvas.getContext('2d');
  const ink = '#191623',
    sun = '#ffdf93',
    lit = '#fff3cd',
    dark = '#35232a';
  const gold = ['#fff2b2', '#d79b49', '#8b4923', '#4b2928'],
    steel = ['#fff9db', '#94b4c3', '#475c74', '#24283a'];
  const cloth = knight
    ? ['#91c6d9', '#376797', '#223864', '#121931']
    : el
      ? ['#bad289', '#638148', '#304c38', '#15282a']
      : ['#8fc4a7', '#497966', '#274941', '#162727'];
  const hair = knight
    ? ['#d8995c', '#895036', '#4b2a29', '#241724']
    : el
      ? ['#ffca6e', '#cf5828', '#80252a', '#3b1928']
      : ['#eed2a6', '#ad8763', '#725146', '#332532'];
  const skin = ['#ffe0a5', '#e2935d', '#ae5942', '#6c3630'],
    leather = ['#d49559', '#945234', '#562e29', '#31212c'];
  const rock = ['#f3d89a', '#978c78', '#514d52', '#252231'],
    bark = ['#e89955', '#98412c', '#512129', '#260f24'];
  const sin = Math.sin,
    cos = Math.cos,
    pi = Math.PI;
  function paint(c) {
    if (!Array.isArray(c)) return c;
    const m = g.createLinearGradient(-10, -14, 9, 12);
    c.forEach((v, i) => m.addColorStop(i / (c.length - 1), v));
    return m;
  }
  function path(d, c, s = ink, w = 1.45) {
    const p = new Path2D(d);
    if (c) {
      g.fillStyle = paint(c);
      g.fill(p);
    }
    if (s) {
      g.strokeStyle = paint(s);
      g.lineWidth = w;
      g.stroke(p);
    }
  }
  function at(x, y, draw, r = 0) {
    g.save();
    g.translate(x, y);
    g.rotate(r);
    draw();
    g.restore();
  }
  function oval(x, y, w, h, c, s = ink, l = 1.3) {
    g.beginPath();
    g.ellipse(x, y, w, h, 0, 0, pi * 2);
    g.fillStyle = paint(c);
    g.fill();
    if (s) {
      g.lineWidth = l;
      g.strokeStyle = paint(s);
      g.stroke();
    }
  }
  function line(a, b, c, w = 1) {
    path('M' + a + 'L' + b, null, c, w);
  }
  function joint(x, y, X, Y, r, c) {
    const len = Math.hypot(X - x, Y - y);
    at(
      x,
      y,
      () => {
        path(
          'M-' +
            r +
            ' 0Q0 -5 ' +
            r +
            ' 0L' +
            (r - 1) +
            ' ' +
            len +
            'L-' +
            (r - 1) +
            ' ' +
            len +
            'Z',
          c,
        );
        line([-r + 1, 1], [-r + 2, len - 2], c[0], 1);
      },
      Math.atan2(x - X, Y - y),
    );
  }
  function gem(x, y, size, col) {
    at(x, y, () => {
      g.scale(size, size);
      path('M0 -5L3 0 0 5 -3 0Z', col, gold[2], 0.9);
      line([0, -3], [-1, 0], lit, 0.8);
    });
  }
  function human(row, f) {
    const exchange = npc && row === 4;
    const side = exchange || attack || row === 1 || row === 2,
      back = !attack && row === 3;
    if (!attack && row === 1) g.scale(-1, 1);
    const stride = !exchange && !attack && f > 1,
      a = stride ? ((f - 2) * pi) / 3 : 0;
    const walk = stride ? cos(a) : 0,
      breath = f % 2,
      wave = sin((f * pi) / 4);
    const pose = attack ? row : -1,
      slash = pose === 0 || pose === 5,
      cast = pose === 1,
      block = pose === 2,
      hurt = pose === 3,
      fall = pose === 4,
      talk = exchange || pose === 6;
    const beat = [0, 0.21, 0.55, 0.9, 1, 0.87, 0.48, 0.12][f],
      wind = [0, 0.5, 1, 0.63, 0, 0, 0, 0][f],
      strike = [0, 0, 0, 0.44, 1, 0.82, 0.38, 0.1][f],
      down = fall ? f / 7 : 0;
    const lean = slash
      ? 11 * strike - 6 * wind
      : hurt
        ? -10 * beat
        : cast
          ? 4 * strike
          : block
            ? -4 * beat
            : talk
              ? beat * 2
              : 0;
    const sway = lean * 0.56 + (side ? 0 : walk * 2);
    const hip =
      -37 +
      Math.round(1.6 * Math.abs(walk) + 24 * down + (block ? 5 * beat : slash ? 4 * strike : 0));
    const shoulder = hip - 27 + (stride ? 0 : breath) + (hurt ? beat * 4 : down * 8);
    const x = sway + lean * 0.55 + down * 6,
      y = shoulder;
    const tail = walk * 3 + wave * (attack ? 3 : 0) + lean * 0.42;
    // Mantle behind the supporting leg.
    at(x, y, () => {
      const h = hip - y + 17 - down * 15,
        end = -19 - (side ? 8 : 0) - tail;
      path(
        'M-12 -3Q-15 18 ' +
          end +
          ' ' +
          h +
          'L-9 ' +
          (h - 4) +
          'L-4 ' +
          (h + 1) +
          'L13 ' +
          (h - 2) +
          'L9 2Z',
        cloth,
      );
      path('M-8 0Q-12 14 ' + (end + 3) + ' ' + (h - 3) + 'L-13 ' + (h - 7) + 'Z', cloth[1], null);
      line([end + 2, h - 2], [-9, h - 6], gold[1], 1.5);
    });
    function leg(s) {
      const footX = s * (side ? 7 + 12 * walk + (slash ? strike * 6 : 0) : 8) + down * 8;
      const footY =
        -4 - (stride ? Math.max(0, -sin(a) * s) * 8 : 0) - (side ? 0 : Math.max(0, walk * s) * 5);
      const kneeX = (sway + footX) * 0.5 + (side ? 5 : 2 * s) + down * 13,
        kneeY = (hip + footY) * 0.5 - 2 * down;
      joint(sway + 4 * s, hip, kneeX, kneeY, 6.1, leather);
      joint(kneeX, kneeY, footX, footY, 5.2, knight ? steel : leather);
      at(
        footX,
        footY,
        () => {
          path('M-5 -4L3 -5L6 -1L10 0L10 3L-5 3Z', leather);
          line([-4, 2], [9, 2], ink, 2);
          line([3, -2], [7, 0], gold[1]);
        },
        side ? 0 : s * 0.13,
      );
      at(kneeX, kneeY, () => {
        path('M-6 -4L0 -6L5 -4L5 2L0 6L-5 2Z', knight ? steel : leather);
        line([-5, -3], [1, -5], knight ? lit : gold[1]);
        line([-3, 4], [3, 5], gold[1]);
      });
    }
    leg(1);
    leg(-1);
    const gesture = talk ? beat : 0;
    function arm(s) {
      const front = s === 1;
      const weapon = side ? front : !front;
      const sx = x + s * (side ? 8 : 13),
        sy = y + 3;
      const push = weapon && slash ? strike : 0,
        prep = weapon && slash ? wind : 0;
      const handX =
        sx +
        s * (side ? 3 : 4) +
        -walk * s * 10 +
        push * 18 -
        prep * 7 +
        (cast ? beat * 17 : 0) +
        (block ? beat * 9 : 0) +
        (talk ? gesture * (front ? 15 : 9) : 0);
      const handY =
        sy +
        24 -
        4 * Math.abs(walk) -
        push * 24 -
        prep * 33 -
        (cast ? beat * 22 : 0) -
        (block ? beat * 19 : 0) -
        (talk ? gesture * (front ? 19 : 16) : 0) -
        down * 7;
      const elbowX = (sx + handX) / 2 + s * 4 - 5 - prep * 6,
        elbowY = (sy + handY) / 2 + 4 + prep * 9;
      joint(sx, sy, elbowX, elbowY, 5.8, cloth);
      joint(elbowX, elbowY, handX, handY, 5, knight ? steel : leather);
      at(sx, sy, () => {
        path('M-8 3Q-8 -7 0 -8Q7 -7 8 2L5 6L-4 6Z', npc ? cloth : steel);
        path('M-7 1L-3 -5L3 -6L7 -2', null, npc ? cloth[0] : lit, 1.3);
        path('M-7 4Q1 1 7 4', null, gold[1], 1.6);
      });
      at(handX, handY, () => {
        if (weapon && !npc && !talk && !cast && !back) {
          at(
            0,
            0,
            () => {
              path('M-2 6L-2 -7H2V7Z', leather);
              path('M-3 -7L-2 -26L0 -34L2 -26L3 -7Z', steel);
              path('M-2 -8L0 -32L0 -9Z', lit, null);
              path('M-8 -5L-6 -9L0 -7L6 -9L8 -5L0 -4Z', gold);
            },
            (slash
              ? 2.33 - 2.7 * prep - 0.82 * push
              : block
                ? 1.95 - beat * 1.6
                : side
                  ? 2.25
                  : 3.77) -
              down * 0.35,
          );
        }
        oval(0, 0, 4, 4.2, talk || npc ? skin : leather);
        if (talk && front && f >= 2 && f <= 5) {
          path('M-8 -5L4 -11L9 3L-4 7Z', '#e9c888', leather[1]);
          line([-5, -2], [3, -6], leather[1]);
          oval(2, 1, 2, 2, '#ae4027', null);
        }
        if (npc && front && !talk)
          for (let j = -2; j <= 2; j++) {
            line([0, 0], [3 * j, -12 + Math.abs(j)], '#696332', 1.7);
            oval(j * 3, -12 + Math.abs(j), 2, 4, '#b5b858', '#3d411e', 1);
          }
      });
    }
    if (side) arm(1);
    at(sway, hip, () => {
      if (npc) {
        path('M-13 -10L12 -9Q12 7 21 30L5 33L-19 30Z', cloth);
        path('M-8 -5H9L12 26L-11 26Z', ['#ffe3ae', '#c0956b', '#865940']);
        path('M-10 20Q2 24 11 20', null, leather[1], 2);
      } else {
        path('M-12 -10L12 -10L16 7L4 12L0 4L-5 11L-15 7Z', cloth);
        for (const s of [-1, 1]) {
          line([s * 2, 1], [s * 4, 10], gold[1]);
          line([s * 4, 10], [s * 15, 6], gold[1]);
        }
      }
    });
    at(
      x,
      y,
      () => {
        const h = hip - y;
        path('M-13 -3L10 -4L15 7L10 ' + h + 'L-11 ' + h + 'L-15 8Z', knight ? steel : cloth);
        if (knight) {
          path('M-12 1L0 6L12 0L9 12L1 19L-9 13Z', steel);
          path('M-10 4L0 8L10 4M0 8V16', null, sun, 1.35);
          for (let j = 0; j < 3; j++)
            path('M-10 ' + (14 + j * 4) + 'l10 4 10 -4', null, steel[3], 1.5);
        }
        line([-11, 0], [9, h - 2], leather[2], 4);
        line([-10, 0], [10, h - 2], gold[1]);
        path('M-14 ' + (h - 6) + 'h26v6h-26Z', leather);
        gem(2, h - 3, 0.89, gold);
        path(
          'M-16 -4L-8 -10L7 -9L16 -5L10 0L0 5L-12 0Z',
          npc ? ['#ef9481', '#8b3341', '#52213c'] : cloth,
        );
        path('M-13 -5Q0 1 11 -5', null, npc ? '#ec9985' : cloth[0], 1.6);
        gem(7, -1, 0.81, gold);
      },
      lean * 0.012,
    );
    if (!side) arm(-1);
    arm(side ? -1 : 1);
    if (knight && !talk && !back) {
      at(
        x + (side ? -3 : 14) + (block ? 17 * beat : 0),
        y + 20 - (block ? 12 * beat : 0),
        () => {
          path('M-11 -12L0 -16L12 -12L11 4L0 15L-11 5Z', gold);
          path('M-8 -10L0 -13L9 -10L8 3L0 11L-8 3Z', cloth);
          path('M0 -11L2 -4L7 -3L2 -1L0 9L-2 -1L-6 -3L-2 -4Z', gold, null);
          for (let i of [-1, 1]) oval(9 * i, -10, 1, 1, lit, null);
        },
        side ? -0.15 : 0.09,
      );
    }
    at(
      x + (side ? 1.5 : 0),
      y - 15 + (talk ? 2 * beat : 0),
      () => {
        g.scale(npc ? 0.78 : el ? 0.81 : 0.83, 0.86);
        if (el || npc) {
          at(
            -8,
            -6,
            () => {
              path('M3 -3Q-12 -12 -13 3Q-13 14 -20 18L-13 16L-14 21Q-3 17 -4 6L1 3Z', hair);
              path('M-1 -2Q-10 -4 -10 5T-16 15', null, hair[0], 1.4);
              line([-4, -4], [-4, 2], sun, 2);
            },
            npc ? 0.5 : -0.13 + tail * 0.042,
          );
        }
        path('M-10 -4Q-10 -13 2 -12Q12 -12 11 1L12 5L10 6L9 10L4 13L-5 10L-10 4Z', skin);
        if (!back) {
          oval(-8, 4, 3, 3, skin, leather[1]);
          for (const p of side ? [5] : [-4, 6]) {
            line([p - 2, 0], [p + 2, 1], hair[3], 1.55);
            if (hurt || down > 0.7 || (talk && f === 3)) line([p - 1, 4], [p + 2, 3], ink, 1.1);
            else {
              oval(p, 3, 1.65, 2, ink, null);
              oval(p + 0.4, 2.5, 0.65, 0.7, lit, null);
            }
          }
          line([side ? 6 : 0, 9], [side ? 9 : 4, 8.5], dark, 1);
          line([side ? 8 : 2, 4], [side ? 10 : 3, 6], skin[0]);
        }
        path(
          back
            ? 'M-11 9Q-16 -11 -3 -14Q12 -16 13 -1L10 11L6 8L3 13L-5 10Z'
            : knight
              ? 'M-11 7L-15 1L-12 0L-15 -9L-9 -8L-8 -14L-3 -12L4 -16L6 -13L13 -12L11 -8L14 -6L10 -2L4 -5L0 -1L-1 -5L-7 3L-8 9Z'
              : 'M-10 8Q-16 -2 -10 -10Q-3 -17 7 -12Q13 -11 13 -2L6 -6L0 -1L-1 -4L-6 5L-6 10Z',
          hair,
        );
        path('M-11 -5Q-4 -12 5 -11M-8 -3Q-1 -9 6 -9M6 -10L10 -7', null, hair[0], 1.25);
        if (npc && !back) {
          line([4, 6], [7, 7], leather[1]);
          line([2, -2], [7, -2], leather[1]);
        }
        if (el) gem(-7, 7, 0.56, sun);
      },
      hurt ? -beat * 0.26 : talk ? beat * 0.19 : down * 0.61,
    );
  }
  function boss(row, f) {
    const t = (f * pi) / 4,
      b = sin(t),
      v = [0, 0.14, 0.48, 0.86, 1, 0.79, 0.32, 0.08][f],
      charge = [0, 0.4, 1, 0.7, 0, 0, 0, 0][f],
      hit = [0, 0, 0, 0.36, 1, 0.8, 0.28, 0.08][f],
      collapse = row === 5 ? f / 7 : 0;
    const attack = row === 1,
      ward = row === 3,
      shock = row === 4,
      focus = row === 2;
    const flex = attack ? charge : ward ? v : 0,
      lunge = attack ? hit : shock ? -v : 0;
    const hot = focus || attack || ward;
    if (stone) {
      const hx = -7 * lunge + 3 * flex,
        hy = -52 + 30 * collapse + 5 * flex;
      const x = hx - 4 * lunge,
        y = hy - 31 + 10 * collapse + 2 * b;
      function slab(X, Y, w, h, r) {
        at(
          X,
          Y,
          () => {
            g.scale(w / 20, h / 20);
            path('M-10 -4L-7 -10L5 -10L10 -4L9 7L5 10H-5L-10 5Z', rock, ink, 1.7);
            path('M-9 -4L-6 -9H5L9 -4L-2 -6Z', '#eed39b', null);
            path('M-10 -3L-4 2L-4 9L-9 5Z', '#655c59', null);
            path('M-2 -6L3 -1L0 3L5 8M-5 2L-8 0', null, '#423433', 0.9);
            line([-3, -5], [1, -1], '#f5da9a', 0.7);
          },
          r,
        );
      }
      for (const s of [-1, 1]) {
        const k = 24 * s + (s === -1 ? -4 : 1) * flex;
        joint(hx + s * 12, hy, k, -27, 11, rock);
        slab(s * 26, -10, 35, 20, 0);
        slab(k, -26 + collapse * 9, 26, 28, -s * 0.18);
        at(k, -29 + collapse * 9, () => {
          path('M-13 -6H12V5L-2 9L-13 5Z', gold);
          gem(0, 0, 0.92, '#80e6f2');
        });
      }
      slab(hx, hy, 63, 36, 0.04);
      for (let i = -2; i <= 2; i++) slab(hx + i * 11, hy + 6 + 4 * cos(i), 11, 18, -i * 0.14);
      slab(x, y, 80, 60, 0.05 * lunge);
      at(x - 3, y - 30 + collapse * 9, () => {
        path('M-20 9L-17 -12L-8 -20L7 -19L17 -8L17 13Z', rock);
        path('M-15 -9L-6 -15L10 -10L3 3H-12Z', ink, gold[2], 2);
        path('M-13 -8L-7 -4L0 -8', null, '#8affff', 2.8);
        for (let j = -1; j <= 1; j++) line([-6 + 6 * j, 0], [-6 + 6 * j, 8], gold[1], 2);
      });
      for (const s of [-1, 1]) {
        const elbowX = x + s * (48 - 8 * collapse),
          elbowY = y + 19 - (s < 0 ? 30 * flex : 0);
        const handX = s < 0 ? -49 - 12 * lunge + 14 * flex : 49 - 28 * (ward ? v : 0) + 6 * charge;
        const handY =
          -44 + 14 * collapse - (s < 0 ? 64 * flex + 12 * lunge : 30 * (ward ? v : 0) + 7 * b);
        joint(x + 26 * s, y - 6, elbowX, elbowY, 12, steel);
        slab(elbowX, elbowY, 24, 28, 0.2 * s);
        joint(elbowX, elbowY, handX, handY, 12, rock);
        slab(x + s * 36, y - 12 - (s < 0 ? 9 * flex : 0), 36, 37, 0.21 * s);
        slab(handX, handY, 31, 35, 0.15 * s);
        at(handX, handY, () => {
          path('M-15 -11L15 -11L14 -5L-14 -5Z', gold);
          for (let j = -1; j <= 1; j++) slab(j * 9, 12, 10, 14, 0.12 * j);
        });
      }
      at(x - 3 - 8 * (ward ? v : 0), y + 1, () => {
        oval(0, 0, 31, 32, gold);
        oval(0, 0, 27, 28, steel, ink, 2);
        oval(0, 0, 21, 22, ink, gold[2], 2);
        for (let i = 0; i < 10; i++)
          at(
            0,
            0,
            () => {
              path('M-3 -25L3 -25L2 -7H-2Z', rock, ink, 1);
              oval(0, -28, 1, 1, lit, null);
            },
            (i * pi) / 5 + (focus ? v * 1.7 : charge * 0.43),
          );
        oval(0, 0, 12, 12, gold);
        oval(0, 0, 9, 9, '#15435b');
        g.shadowColor = '#48ffff';
        g.shadowBlur = hot ? 13 : 5;
        gem(0, 0, 1.8, hot ? '#eeffff' : '#53ddff');
      });
    } else {
      const x = -10 * lunge + 4 * flex,
        y = -82 + 4 * b + 56 * collapse + (ward ? 8 * v : 0);
      function twig(points, w, shade = bark) {
        const d = 'M' + points.join(' ');
        for (const [width, color] of [
          [w + 3, ink],
          [w, shade[2]],
          [w * 0.6, shade[1]],
          [w * 0.2, shade[0]],
        ]) {
          g.lineCap = 'round';
          path(d, null, color, width);
          g.translate(-0.48, -0.67);
        }
        g.translate(1.92, 2.68);
      }
      for (let i = -3; i <= 3; i++) {
        const n = i * 13,
          tip = n * 1.42;
        twig(
          [
            [n * 0.39 + x, y + 7],
            'C',
            [n * 1.8, -26 + 5 * sin(i + t)],
            [n * 0.3, -19],
            [tip, -3 - (Math.abs(i) % 3)],
          ],
          9 - Math.abs(i),
        );
        twig([[n * 0.99, -17], 'Q', [tip - 6, -8], [tip + 8, -9]], 2.3);
      }
      for (let s of [-1, 1]) {
        const u = s * 51 - 5 * hit * (attack ? 1 : 0),
          z = y - 12 - 18 * flex + 6 * sin(t + s);
        twig([[x, y + 17], 'Q', [u, y + 3], [u, z], 'L', [u - 10 * s, z - 17]], 10);
        for (let i = -1; i <= 1; i++) {
          const end = [u + 12 * i + 4 * s + 3 * b, z - 24 + 6 * Math.abs(i) + lunge * 21];
          twig([[u, z], 'Q', [u + 9 * i, z - 5], end], 3.4);
          gem(...end, 0.8, i === 0 ? '#ef9d44' : '#d44228');
        }
        const end = [s * 61 - 6 * lunge, -32 + 11 * sin(t + s) - 27 * (focus ? v : 0)];
        twig([[x, y + 18], 'C', [s * 49, y - 20], [s * 32, end[1] + 11], end], 4);
        twig([end, 'l', [-4 * s, 9]], 1.5);
      }
      at(x, y, () => {
        path('M-34 3L-26 -18L-9 -27L2 -22L20 -29L31 -11L30 10L11 35L-16 31Z', bark);
        for (const s of [-1, 1]) {
          twig([[s * 6, 30], 'C', [s * 45, 12], [s * 23, -23], [s * 13, -36 - 3 * b]], 8);
          twig([[s * 5, 25], 'Q', [s * 36, 11], [s * 31, -7]], 4);
          twig([[s * 4, 15], 'Q', [-s * 10, -14], [s * 6, -28]], 4);
          at(
            14 * s,
            s * 4,
            () => {
              oval(0, 0, 13, 18, ink, bark[0], 2);
              const glow = s < 0 ? '#ff932e' : '#5ce8ed';
              g.shadowBlur = hot ? 16 : 7;
              g.shadowColor = glow;
              oval(0, 0, 8 + v * 1.2, 12, glow, '#882e24', 2);
              gem(0, 0, 2, lit);
              g.shadowBlur = 0;
              path('M-12 -3L-5 -16L6 -18L14 -6L3 -11Z', bark);
            },
            s * 0.21,
          );
        }
        path('M-10 19L-4 17L0 20L6 16L11 19L3 29L-4 28Z', ink);
        for (let j = -1; j <= 1; j++) line([j * 5, 20], [j * 4, 24], sun, 1.6);
      });
    }
  }
  g.lineJoin = 'round';
  for (let row = 0; row < rows; row++)
    for (let f = 0; f < 8; f++) {
      at(f * W + 80, row * H + (monster ? 150 : 104), () =>
        monster ? boss(row, f) : human(row, f),
      );
    }
  // Quantize each band and harden the contour at source resolution.
  const p = g.getImageData(0, 0, canvas.width, canvas.height),
    data = p.data;
  let edges = 0;
  for (let i = 0; i < data.length; i += 4) {
    data[i + 3] = data[i + 3] < 111 ? 0 : 255;
    if (!data[i + 3]) continue;
    const x = (i / 4) % W,
      y = Math.floor(i / 4 / canvas.width) % H;
    if (!x || !y || x === W - 1 || y === H - 1) edges++;
    for (let j = 0; j < 3; j++) data[i + j] = Math.round(data[i + j] / 8) * 8;
  }
  g.putImageData(p, 0, 0);
  return [canvas.toDataURL().split(',')[1], edges];
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH });
  try {
    const page = await browser.newPage();
    for (const id of ['cael', 'elara', 'maela', 'custodian', 'j04']) {
      for (const attack of id === 'cael' || id === 'elara' ? [false, true] : [false]) {
        const [encoded, edges] = await page.evaluate(sheet, [id, attack]);
        const name = 'dist/vertical/' + id + (attack ? '-poses' : '') + '.png';
        if (edges) throw Error(name + ' · recorte en borde ' + edges);
        fs.writeFileSync(name, Buffer.from(encoded, 'base64'));
      }
    }
  } finally {
    await browser.close();
  }
})();
