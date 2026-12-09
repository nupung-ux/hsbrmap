/* 화성바른초 3D 학교 탐방: 실 내부 모형 (본 사이트와 따로 만들어 두었다가 나중에 붙인다)
   쓰는 법: const room = SchoolRooms.build('gym', THREE);  scene.add(room.group);
   좌표: 실의 북서쪽 모서리가 (0,0,0), x는 동쪽, z는 남쪽, 단위는 m. 본 사이트의 방 사각형과 같은 방향이다.
   room.size {w,d,h}, room.spawn {x,z,yaw}, room.blocks [[x0,z0,x1,z1]...] (못 지나가는 곳), room.doors (본 사이트 문 자리) */
(function () {
  'use strict';
  const LOGO = (typeof LOGO_URI !== 'undefined') ? LOGO_URI : null;

  function kit(THREE) {
    const g = new THREE.Group();
    const lam = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
    const bas = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
    const mats = {};
    const M = c => mats[c] || (mats[c] = lam(c));
    /* 상자: 두 모서리 좌표로 만든다 */
    const box = (x0, y0, z0, x1, y1, z1, c, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat || M(c));
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.add(m); return m;
    };
    /* 그림 판: ry 0이면 +z(남쪽)를, PI면 북쪽을, PI/2면 동쪽(+x)을, -PI/2면 서쪽을 본다 */
    const plane = (w, h, x, y, z, ry, mat) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m;
    };
    const tex = (w, h, draw, rx, ry) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c);
      draw(c.getContext('2d'), w, h, t);
      if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry || 1); }
      t.anisotropy = 4; return t;
    };
    return { g, lam, bas, M, box, plane, tex };
  }

  /* ───────── 체육관 ───────── */
  function gym(THREE) {
    const K = kit(THREE), { g, lam, bas, M, box, plane, tex } = K;
    const W = 21, D = 34, H = 9.2, WAIN = 2.7, TOP = 7.2;
    const BEIGE = '#c9ae88', BEIGE2 = '#bfa37c', PADS = ['#f3a4c1', '#6d9a2f', '#2b56c9', '#f2a63b'];

    /* 바닥: 단풍나무 마루와 경기장 선 (1m = 50px) */
    const S = 50;
    const ft = tex(W * S, D * S, (c, w, h) => {
      c.fillStyle = '#e2c79c'; c.fillRect(0, 0, w, h);
      let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let x = 0; x < w; x += 6) for (let z = -Math.floor(R() * 60); z < h; z += 45 + Math.floor(R() * 40)) {
        const t = R(); c.fillStyle = t < 0.35 ? 'rgba(120,80,30,0.10)' : t < 0.7 ? 'rgba(255,255,255,0.13)' : 'rgba(150,100,40,0.04)'; c.fillRect(x, z, 5.4, 60);
      }
      const L = (col, lw) => { c.strokeStyle = col; c.lineWidth = lw; };
      const rect = (x0, z0, x1, z1) => c.strokeRect(x0 * S, z0 * S, (x1 - x0) * S, (z1 - z0) * S);
      const line = (x0, z0, x1, z1) => { c.beginPath(); c.moveTo(x0 * S, z0 * S); c.lineTo(x1 * S, z1 * S); c.stroke(); };
      const arc = (x, z, r, a0, a1) => { c.beginPath(); c.arc(x * S, z * S, r * S, a0, a1); c.stroke(); };
      /* 배드민턴(초록) 세 면 */
      L('#2f8a45', 4);
      [4.6, 13.95, 23.3].forEach(z0 => { rect(3.8, z0, 17.2, z0 + 6.1); line(3.8, z0 + 3.05, 17.2, z0 + 3.05); line(10.5, z0, 10.5, z0 + 6.1); line(8.52, z0, 8.52, z0 + 6.1); line(12.48, z0, 12.48, z0 + 6.1); line(3.8, z0 + 0.46, 17.2, z0 + 0.46); line(3.8, z0 + 5.64, 17.2, z0 + 5.64); });
      /* 배구(흰색) */
      L('#f4f4f0', 5); rect(6, 8, 15, 26); line(6, 17, 15, 17); line(6, 14, 15, 14); line(6, 20, 15, 20);
      /* 노란 선 */
      L('#e6c531', 4); rect(4.5, 5.5, 16.5, 28.5);
      /* 농구(파랑) */
      L('#1f55d0', 6); rect(3, 3, 18, 31); line(3, 17, 18, 17); arc(10.5, 17, 1.8, 0, 7);
      [[4.575, 1], [29.425, -1]].forEach(q => {
        const hz = q[0], s = q[1], base = s > 0 ? 3 : 31;
        rect(8.05, Math.min(base, base + s * 5.8), 12.95, Math.max(base, base + s * 5.8));
        arc(10.5, base + s * 5.8, 1.8, s > 0 ? 0 : Math.PI, s > 0 ? Math.PI : Math.PI * 2);
        const a = Math.acos((10.5 - 3.9) / 6.75); line(3.9, base, 3.9, hz + s * 6.75 * Math.sin(a)); line(17.1, base, 17.1, hz + s * 6.75 * Math.sin(a));
        if (s > 0) arc(10.5, hz, 6.75, a, Math.PI - a); else arc(10.5, hz, 6.75, Math.PI + a, Math.PI * 2 - a);
      });
    });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ft })); fl.rotation.x = -Math.PI / 2; fl.position.set(W / 2, 0, D / 2); g.add(fl);

    /* 벽: 아래(허리 높이까지)는 조금 짙은 베이지, 가운데는 흡음판, 맨 위는 옅은 회녹색 */
    const wt = tex(256, 256, (c, w, h) => { c.fillStyle = BEIGE; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,60,20,0.10)'; c.lineWidth = 1; for (let y = 0; y < h; y += 8) { c.beginPath(); c.moveTo(0, y + 0.5); c.lineTo(w, y + 0.5); c.stroke(); } c.strokeStyle = 'rgba(90,60,20,0.18)'; for (let y = 0; y < h; y += 64) { c.beginPath(); c.moveTo(0, y + 0.5); c.lineTo(w, y + 0.5); c.stroke(); } }, 1, 1);
    const wallMat = (len, hh) => { const t = wt.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(len / 3, hh / 3); return lam('#ffffff', { map: t }); };
    /* 네 벽: [이름, 길이, 판 만드는 함수] */
    const walls = {
      N: (a, b, y0, y1, mat) => plane(b - a, y1 - y0, (a + b) / 2, (y0 + y1) / 2, 0, 0, mat),
      S: (a, b, y0, y1, mat) => plane(b - a, y1 - y0, (a + b) / 2, (y0 + y1) / 2, D, Math.PI, mat),
      W: (a, b, y0, y1, mat) => plane(b - a, y1 - y0, 0, (y0 + y1) / 2, (a + b) / 2, Math.PI / 2, mat),
      E: (a, b, y0, y1, mat) => plane(b - a, y1 - y0, W, (y0 + y1) / 2, (a + b) / 2, -Math.PI / 2, mat)
    };
    const lenOf = k => (k === 'N' || k === 'S') ? W : D;
    Object.keys(walls).forEach(k => {
      const L = lenOf(k);
      if (k === 'W') { walls.W(0, 10, 0, TOP, wallMat(10, TOP)); walls.W(25, D, 0, TOP, wallMat(9, TOP)); walls.W(10, 25, 5.2, TOP, wallMat(15, 2)); }
      else walls[k](0, L, 0, TOP, wallMat(L, TOP));
      walls[k](0, L, TOP, H, lam('#cfd8cf'));
    });
    /* 허리 높이 턱(벽이 살짝 들어간 선) */
    box(0, WAIN, 0, W, WAIN + 0.12, 0.1, BEIGE2); box(0, WAIN, D - 0.1, W, WAIN + 0.12, D, BEIGE2);
    box(W - 0.1, WAIN, 0, W, WAIN + 0.12, D, BEIGE2); box(0, WAIN, 0, 0.1, WAIN + 0.12, 10, BEIGE2); box(0, WAIN, 25, 0.1, WAIN + 0.12, D, BEIGE2);

    /* 기둥: 벽에서 튀어나온 베이지 기둥과 위쪽 받침, 회색 철골 */
    const col = (x, z, alongX) => {
      const a = alongX ? 0.4 : 0.3, b = alongX ? 0.3 : 0.4;
      box(x - a, 0, z - b, x + a, TOP - 0.6, z + b, BEIGE2); box(x - a - 0.12, TOP - 1.5, z - b - 0.12, x + a + 0.12, TOP - 0.3, z + b + 0.12, '#c6aa82');
      box(x - 0.14, TOP - 0.3, z - 0.14, x + 0.14, H, z + 0.14, '#b7bdb5');
    };
    const CZ = [5.67, 11.33, 20, 28.33];
    CZ.forEach(z => { col(W - 0.3, z, false); if (z < 10 || z > 25) col(0.3, z, false); });
    col(0.3, 9.7, false); col(0.3, 25.3, false);
    [7, 14].forEach(x => { col(x, 0.3, true); col(x, D - 0.3, true); });

    /* 벽 아래 알록달록 보호대와 나무 단. skip은 문이나 창이 있어 비워 두는 구간 */
    const blocks = [];
    const pads = (k, a, b, skip, bench) => {
      let i = (k.charCodeAt(0) + Math.floor(a)) % 4;
      for (let t = a; t < b - 0.2; t += 1.05) {
        const t1 = Math.min(b, t + 1.05); i++;
        if (skip.some(s => t1 > s[0] && t < s[1])) continue;
        const c = PADS[i % 4], y0 = bench ? 0.45 : 0.12, y1 = 1.78, d = 0.07;
        if (k === 'N') box(t, y0, 0, t1 - 0.03, y1, d, c); else if (k === 'S') box(t, y0, D - d, t1 - 0.03, y1, D, c);
        else if (k === 'W') box(0, y0, t, d, y1, t1 - 0.03, c); else box(W - d, y0, t, W, y1, t1 - 0.03, c);
      }
    };
    const bench = (k, a, b) => {
      const d = 0.55, c = '#d9bb8c';
      if (k === 'N') { box(a, 0, 0, b, 0.42, d, c); blocks.push([a, 0, b, d]); } else if (k === 'S') { box(a, 0, D - d, b, 0.42, D, c); blocks.push([a, D - d, b, D]); }
      else if (k === 'W') { box(0, 0, a, d, 0.42, b, c); blocks.push([0, a, d, b]); } else { box(W - d, 0, a, W, 0.42, b, c); blocks.push([W - d, a, W, b]); }
    };

    /* 창문 그림 */
    const winT = tex(256, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#a9d0e6'); gr.addColorStop(1, '#d9ecf3'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = '#eef1f2'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.lineWidth = 6; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke(); });
    const winM = bas('#ffffff', { map: winT });
    const wins = (k, a, b, y0, y1, each) => { for (let t = a; t < b - 0.3; t += each) walls[k](t + 0.02, Math.min(b, t + each) - 0.02, y0, y1, winM).position[(k === 'N' || k === 'S') ? 'z' : 'x'] += (k === 'N' || k === 'W') ? 0.02 : -0.02; };

    /* 북쪽 벽(바깥 창 쪽): 아래 띠창, 위 높은 창, 보호대, 빨간 긴 매트, 농구대 */
    wins('N', 0.9, 20.2, 1.86, 2.62, 1.75); wins('N', 0.8, 20.2, 7.35, 8.95, 2.4);
    pads('N', 1.6, 20.6, [], true); bench('N', 1.6, 6.6); bench('N', 15.4, 20.6);
    box(7.4, 0, 0, 14.6, 0.42, 0.62, '#e2453c'); [9.2, 11, 12.8].forEach(x => box(x, 0, 0.62, x + 0.02, 0.42, 0.625, '#b9352e')); blocks.push([7.4, 0, 14.6, 0.62]);
    /* 남쪽 벽: 가운데 위 작은 창, 현수막, 보호대, 농구대 */
    wins('S', 7.5, 13.5, 5.7, 6.35, 1.5); wins('S', 0.9, 6.4, 5.7, 6.35, 1.4);
    pads('S', 0.3, 20.7, [], true); bench('S', 0.3, 7.4); bench('S', 13.6, 20.7); box(7.6, 0, D - 0.62, 13.4, 0.42, D, '#e2453c'); blocks.push([7.6, D - 0.62, 13.4, D]);
    const banT = tex(512, 128, (c, w, h) => { c.fillStyle = '#eef2f7'; c.fillRect(0, 0, w, h); c.fillStyle = '#2b56c9'; c.fillRect(0, 0, w, 10); c.fillRect(0, h - 10, w, 10); c.fillStyle = '#1c2f5a'; c.font = '700 27px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('바름을 품고 미래로 나아가는 화성바른교육', w / 2, 66); });
    walls.S(15.2, 19.2, 2.9, 3.9, bas('#ffffff', { map: banT })).position.z -= 0.03;

    /* 농구대: 투명 백보드, 파란 보호대, 주황 림과 그물 */
    const hoop = (z, s) => {
      const bz = z + s * 1.2;
      box(10.5 - 0.06, 3.2, z, 10.5 + 0.06, 3.32, bz, '#eef1f2'); box(10.5 - 0.5, 3.9, z, 10.5 + 0.5, 3.98, z + s * 0.12, '#eef1f2');
      const bb = box(10.5 - 0.9, 2.9, bz - 0.02, 10.5 + 0.9, 3.95, bz + 0.02, null, new THREE.MeshLambertMaterial({ color: '#f4f8fa', transparent: true, opacity: 0.45 }));
      [[-0.9, 0.9, 3.91, 3.95], [-0.9, 0.9, 2.9, 2.94], [-0.9, -0.86, 2.9, 3.95], [0.86, 0.9, 2.9, 3.95], [-0.3, 0.3, 3.5, 3.53], [-0.3, -0.27, 3.08, 3.53], [0.27, 0.3, 3.08, 3.53]].forEach(q => box(10.5 + q[0], q[2], bz + s * 0.021, 10.5 + q[1], q[3], bz + s * 0.03, '#ffffff'));
      box(10.5 - 0.92, 2.82, bz - 0.04, 10.5 + 0.92, 2.92, bz + 0.04, '#1f55d0');
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.018, 8, 24), lam('#e8622c')); rim.rotation.x = Math.PI / 2; rim.position.set(10.5, 3.05, bz + s * 0.27); g.add(rim);
      const net = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.14, 0.4, 12, 3, true), new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true })); net.position.set(10.5, 2.85, bz + s * 0.27); g.add(net);
    };
    hoop(0, 1); hoop(D, -1);

    /* 동쪽 벽(복도 쪽): 파란 문과 초록 문, 그 사이 기둥의 빨간 숫자 시계, 왼쪽에 유리 외짝 문 두 개, 환풍기 */
    const doorT = (c1, c2) => tex(256, 300, (c, w, h) => { c.fillStyle = c2; c.fillRect(0, 0, w, h); c.fillStyle = c1; c.fillRect(8, 8, w / 2 - 11, h - 8); c.fillRect(w / 2 + 3, 8, w / 2 - 11, h - 8); c.fillStyle = '#e9edf0'; c.fillRect(w / 2 - 22, 150, 9, 30); c.fillRect(w / 2 + 13, 150, 9, 30); });
    const edoor = (z0, z1, t, hh) => { walls.E(z0, z1, 0, hh, bas('#ffffff', { map: t })).position.x -= 0.03; box(W - 0.06, 0, z0 - 0.08, W, hh + 0.08, z0, '#c7c9c6'); box(W - 0.06, 0, z1, W, hh + 0.08, z1 + 0.08, '#c7c9c6'); box(W - 0.06, hh, z0 - 0.08, W, hh + 0.08, z1 + 0.08, '#c7c9c6'); };
    edoor(17.5, 19.5, doorT('#3f9be0', '#2f77b3'), 2.3); edoor(20.5, 22.5, doorT('#58b256', '#3d8a3f'), 2.3);
    const glassT = tex(128, 300, (c, w, h) => { c.fillStyle = '#b9c0c4'; c.fillRect(0, 0, w, h); c.fillStyle = '#8fa6ae'; c.fillRect(10, 10, w - 20, h - 14); c.fillStyle = 'rgba(235,242,240,0.75)'; c.fillRect(10, 90, w - 20, 130); c.fillStyle = '#d9dde0'; c.fillRect(w - 26, 130, 7, 60); });
    edoor(8.6, 9.6, glassT, 2.25); edoor(15.7, 16.7, glassT, 2.25);
    pads('E', 0.3, 33.7, [[8.4, 9.8], [15.5, 22.7]], false); bench('E', 23.4, 33.7); bench('E', 0.3, 8.3);
    const clk = document.createElement('canvas'); clk.width = 200; clk.height = 80; const clkT = new THREE.CanvasTexture(clk);
    const tick = () => { const d = new Date(), c = clk.getContext('2d'); c.fillStyle = '#120808'; c.fillRect(0, 0, 200, 80); c.fillStyle = '#ff3b30'; c.font = '700 58px "Courier New",monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), 100, 44); clkT.needsUpdate = true; };
    tick(); const timer = setInterval(tick, 15000);
    plane(0.85, 0.34, W - 0.72, 3.35, 20, -Math.PI / 2, bas('#ffffff', { map: clkT }));
    [18.5, 21.5].forEach(z => box(W - 0.06, 2.62, z - 0.16, W, 2.95, z + 0.16, '#3fae5a'));
    box(W - 0.05, 3.9, 6.4, W, 4.9, 7.4, '#eef0ee'); const fan = new THREE.Mesh(new THREE.CircleGeometry(0.4, 20), lam('#d7dbd8')); fan.rotation.y = -Math.PI / 2; fan.position.set(W - 0.06, 4.4, 6.9); g.add(fan);

    /* 서쪽 벽: 가운데 무대. 왼쪽(남쪽)에 환기 루버, 흰 방음문, 창고 입구. 오른쪽(북쪽)에 분홍 판, 그릴, 흰 두 짝 문 */
    const SZ0 = 10, SZ1 = 25, SY = 0.9, SD = 6;
    box(-SD, 0, SZ0, 0, SY, SZ1, '#d9bb8c'); box(-0.02, 0, SZ0, 0.02, SY, SZ1, '#c9a877');
    const st = new THREE.Mesh(new THREE.PlaneGeometry(SD, SZ1 - SZ0), lam('#c99f6b')); st.rotation.x = -Math.PI / 2; st.position.set(-SD / 2, SY + 0.005, (SZ0 + SZ1) / 2); g.add(st);
    const woodT = tex(256, 256, (c, w, h) => { c.fillStyle = '#b89468'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(70,40,10,0.22)'; c.lineWidth = 2; for (let x = 0; x < w; x += 42) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }, 5, 1);
    plane(SZ1 - SZ0, 5.2 - SY, -SD, (5.2 + SY) / 2, (SZ0 + SZ1) / 2, Math.PI / 2, lam('#ffffff', { map: woodT }));
    plane(SD, 5.2 - SY, -SD / 2, (5.2 + SY) / 2, SZ0, 0, lam('#b08d62')); plane(SD, 5.2 - SY, -SD / 2, (5.2 + SY) / 2, SZ1, Math.PI, lam('#b08d62'));
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(SD, SZ1 - SZ0), lam('#2a2622')); sc.rotation.x = Math.PI / 2; sc.position.set(-SD / 2, 5.2, (SZ0 + SZ1) / 2); g.add(sc);
    for (let z = SZ0 + 1.2; z < SZ1 - 1; z += 1.3) box(-1.6, 4.85, z, -1.4, 5.1, z + 0.22, '#17171a');
    /* 태극기 */
    const flagT = tex(480, 320, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); const cx = w / 2, cy = h / 2, r = 80, a = Math.atan2(2, 3); c.save(); c.translate(cx, cy); c.rotate(a); c.fillStyle = '#cd2e3a'; c.beginPath(); c.arc(0, 0, r, Math.PI, 0); c.fill(); c.fillStyle = '#0047a0'; c.beginPath(); c.arc(0, 0, r, 0, Math.PI); c.fill(); c.fillStyle = '#cd2e3a'; c.beginPath(); c.arc(-r / 2, 0, r / 2, 0, 7); c.fill(); c.fillStyle = '#0047a0'; c.beginPath(); c.arc(r / 2, 0, r / 2, 0, 7); c.fill(); c.restore(); const bars = (ang, pat) => { c.save(); c.translate(cx, cy); c.rotate(ang); c.fillStyle = '#111'; pat.forEach((b, i) => { const x = r + 40 + i * 20; if (b) c.fillRect(x, -40, 13, 80); else { c.fillRect(x, -40, 13, 36); c.fillRect(x, 4, 13, 36); } }); c.restore(); }; bars(a + Math.PI, [1, 1, 1]); bars(a, [0, 0, 0]); bars(-a, [1, 0, 1]); bars(Math.PI - a, [0, 1, 0]); });
    plane(1.8, 1.2, -SD + 0.03, 3.9, (SZ0 + SZ1) / 2, Math.PI / 2, bas('#ffffff', { map: flagT }));
    /* 무대 위 자주색 막: 교표와 금색 학교 이름 */
    const curT = tex(1500, 110, (c, w, h, t) => { c.fillStyle = '#3a1522'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9a23a'; c.fillRect(0, h - 9, w, 9); c.fillStyle = '#e3bf55'; c.font = '700 44px sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText('화 성 바 른 초 등 학 교', 1010, 60); c.fillStyle = '#1c3a5a'; c.beginPath(); c.arc(750, 52, 36, 0, 7); c.fill(); c.strokeStyle = '#e8ddb0'; c.lineWidth = 3; c.stroke(); if (LOGO) { const im = new Image(); im.onload = () => { c.drawImage(im, 712, 14, 76, 76); t.needsUpdate = true; }; im.src = LOGO; } });
    plane(16, 1.15, 0.06, 5.75, (SZ0 + SZ1) / 2, Math.PI / 2, bas('#ffffff', { map: curT }));
    /* 무대 앞 양쪽 계단과 스피커 */
    [[SZ0 + 0.2, SZ0 + 1.8], [SZ1 - 1.8, SZ1 - 0.2]].forEach(q => { box(0, 0, q[0], 0.35, 0.6, q[1], '#d9bb8c'); box(0.35, 0, q[0], 0.7, 0.3, q[1], '#d9bb8c'); blocks.push([0, q[0], 0.7, q[1]]); });
    blocks.push([-SD, SZ0, 0.05, SZ1]);
    [SZ0 - 0.75, SZ1 + 0.75].forEach(z => { box(0.05, 2.6, z - 0.3, 0.5, 3.5, z + 0.3, '#1b1c1f'); box(0.5, 2.68, z - 0.24, 0.52, 3.42, z + 0.24, '#33363b'); });
    /* 무대 왼쪽(남쪽) */
    const louT = tex(256, 256, (c, w, h) => { c.fillStyle = '#e4e7e4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b9bdb9'; c.lineWidth = 3; for (let y = 10; y < h; y += 12) { c.beginPath(); c.moveTo(8, y); c.lineTo(w / 2 - 6, y); c.moveTo(w / 2 + 6, y); c.lineTo(w - 8, y); c.stroke(); } c.strokeStyle = '#f6f7f6'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8); });
    walls.W(26.2, 28.8, 3.3, 5.1, bas('#ffffff', { map: louT })).position.x += 0.03; [26.7, 27.5, 28.3].forEach(z => { const d = new THREE.Mesh(new THREE.CircleGeometry(0.3, 18), lam('#d8cfbd')); d.rotation.y = Math.PI / 2; d.position.set(0.04, 5.6, z); g.add(d); });
    const padDoorT = tex(128, 300, (c, w, h) => { c.fillStyle = '#d9d2c2'; c.fillRect(0, 0, w, h); c.fillStyle = '#f1ecdf'; c.fillRect(14, 14, w - 28, h - 24); c.fillStyle = '#cfc7b4'; for (let y = 40; y < h - 20; y += 44) for (let x = 34; x < w - 20; x += 30) { c.beginPath(); c.arc(x, y, 2.5, 0, 7); c.fill(); } c.fillStyle = '#7d8f98'; c.fillRect(w / 2 - 9, 110, 18, 60); });
    walls.W(26.9, 27.9, 0, 2.2, bas('#ffffff', { map: padDoorT })).position.x += 0.03;
    walls.W(29.6, 31.2, 0, 2.3, bas('#3b332b')).position.x += 0.03; box(0, 2.3, 29.5, 0.06, 2.4, 31.3, '#c7b89a');
    pads('W', 25.6, 33.8, [[26.7, 28.1], [29.4, 31.4]], false);
    /* 무대 오른쪽(북쪽) */
    const dblT = tex(256, 300, (c, w, h) => { c.fillStyle = '#cfc8b6'; c.fillRect(0, 0, w, h); c.fillStyle = '#efeadb'; c.fillRect(8, 8, w / 2 - 11, h - 8); c.fillRect(w / 2 + 3, 8, w / 2 - 11, h - 8); c.fillStyle = '#9aa0a3'; c.fillRect(w / 2 - 20, 150, 8, 26); c.fillRect(w / 2 + 12, 150, 8, 26); });
    walls.W(2.6, 4.6, 0, 2.3, bas('#ffffff', { map: dblT })).position.x += 0.03;
    walls.W(5.4, 6.8, 0.1, 1.5, bas('#ffffff', { map: louT })).position.x += 0.03;
    pads('W', 0.4, 9.2, [[2.4, 7.0]], false);

    /* 천장: 회색 골판과 철골 트러스, 둥근 조명 */
    const ceT = tex(128, 128, (c, w, h) => { c.fillStyle = '#b4b8b0'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(70,74,68,0.35)'; c.lineWidth = 2; for (let y = 0; y < h; y += 8) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, 8, 14);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ceT })); ce.rotation.x = Math.PI / 2; ce.position.set(W / 2, H, D / 2); g.add(ce);
    CZ.concat([0.2, D - 0.2, 15.7, 24.2]).forEach(z => { box(0, H - 0.75, z - 0.11, W, H - 0.55, z + 0.11, '#c3c8c0'); box(0, H - 0.12, z - 0.09, W, H, z + 0.09, '#c3c8c0'); for (let x = 1.2; x < W; x += 2.4) box(x - 0.04, H - 0.55, z - 0.04, x + 0.04, H - 0.12, z + 0.04, '#c3c8c0'); });
    [3.5, 10.5, 17.5].forEach(x => box(x - 0.08, H - 0.4, 0, x + 0.08, H - 0.25, D, '#c3c8c0'));
    const lampM = bas('#fffdf2');
    [4, 10.5, 17].forEach(x => [3, 8.6, 14.2, 19.8, 25.4, 31].forEach(z => { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.16, 16), lampM); d.position.set(x, H - 1.0, z); g.add(d); box(x - 0.01, H - 0.9, z - 0.01, x + 0.01, H - 0.55, z + 0.01, '#8d918b'); }));

    /* 조명 */
    g.add(new THREE.AmbientLight(0xffffff, 0.78)); const sun = new THREE.DirectionalLight(0xffffff, 0.34); sun.position.set(6, 12, -4); g.add(sun);

    return {
      name: '체육관', group: g, size: { w: W, d: D, h: H }, spawn: { x: W - 2.2, z: 20, yaw: Math.PI / 2 }, blocks,
      doors: [{ x: W, z: 18.5, n: '파란 문' }, { x: W, z: 21.5, n: '초록 문' }],
      site: { f: 1, x: 17, z: 0 }, dispose: () => clearInterval(timer)
    };
  }

  const BUILDERS = { gym };
  window.SchoolRooms = { list: () => Object.keys(BUILDERS), build: (id, THREE) => BUILDERS[id](THREE) };
})();
