/* Meshtura Pager — interactive 3D design model for meshtura.co.uk
   Built to the settled design in DESIGN.md (2026-12-20, incl. section 13):
   closed 80 x 64 x 25.5 mm (base 15 + lid 10.5), case corners R8, lid opens
   to ~105 degrees, screen in the lid, QWERTY keyboard in the base, INTERNAL
   antenna as standard — there is NO external stub antenna on this model.
   Case colours: five clear resin tints (Clear, Clear Green, Clear Blue,
   Clear Red, Clear Black smoke) + solid Black and Natural Grey (MJF nylon).
   Requires three.min.js (r128) and OrbitControls.js, vendored on this site. */
(function () {
  "use strict";
  var stage = document.getElementById('pv-stage');
  if (!stage) return;
  function showFallback(msg) {
    var fb = document.getElementById('pv-fallback');
    if (fb) { fb.hidden = false; fb.textContent = msg; }
    var hint = document.getElementById('pv-hint'); if (hint) hint.style.display = 'none';
    var pill = document.getElementById('pv-angle'); if (pill) pill.style.display = 'none';
  }
  if (typeof THREE === 'undefined' || typeof THREE.OrbitControls === 'undefined') {
    showFallback('The interactive 3D model could not load its viewer files. The design drawings and the case-colour picture on this page show the Pager.');
    return;
  }
  var anglePill = document.getElementById('pv-angle');
  var range = document.getElementById('pv-open');

  /* ---------- canvas texture helpers ---------- */
  function makeCanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
  function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawLogoMark(ctx, cx, cy, s, ring, stroke) {
    ctx.save(); ctx.translate(cx, cy);
    ctx.beginPath(); ctx.arc(0, 0, s * 0.46, 0, Math.PI * 2); ctx.strokeStyle = ring; ctx.lineWidth = s * 0.045; ctx.stroke();
    ctx.beginPath(); var w = s * 0.56, h = s * 0.32;
    ctx.moveTo(-w / 2, h * 0.55); ctx.lineTo(-w / 2, -h * 0.55); ctx.lineTo(0, h * 0.28); ctx.lineTo(w / 2, -h * 0.55); ctx.lineTo(w / 2, h * 0.55);
    ctx.strokeStyle = stroke; ctx.lineWidth = s * 0.075; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -s * 0.24, s * 0.05, 0, Math.PI * 2); ctx.fillStyle = ring; ctx.fill();
    ctx.restore();
  }

  /* Keyboard texture — QWERTY, 35 keys (bare BlackBerry Q10 class part) */
  var kbPair = makeCanvas(1024, 640), kbC = kbPair[0], kx = kbC.getContext('2d');
  (function drawKeyboard() {
    kx.fillStyle = '#0c0c0e'; kx.fillRect(0, 0, 1024, 640);
    kx.strokeStyle = '#26262b'; kx.lineWidth = 4; roundRect(kx, 10, 10, 1004, 620, 26); kx.stroke();
    var rows = [
      ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', '⌫'],
      ['⇧', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '$', '↵'],
      ['123', 'aA', 'SPACE', '.', '🎤']
    ];
    var counts = [10, 10, 10, 5];
    var top = 34, rowH = 138, gap = 12;
    for (var r = 0; r < rows.length; r++) {
      var n = counts[r], totalW = 1024 - 56, unit = totalW / 10;
      var x = 28;
      for (var i = 0; i < rows[r].length; i++) {
        var kw = (rows[r][i] === 'SPACE') ? unit * 4 - gap : unit - gap;
        if (r === 3 && rows[r][i] !== 'SPACE') kw = unit * 1.5 - gap;
        kx.fillStyle = '#1d1d21'; roundRect(kx, x, top + r * (rowH + gap), kw, rowH, 18); kx.fill();
        kx.strokeStyle = '#3a3a41'; kx.lineWidth = 2; roundRect(kx, x, top + r * (rowH + gap), kw, rowH, 18); kx.stroke();
        kx.fillStyle = '#f2f2ef'; kx.textAlign = 'center'; kx.textBaseline = 'middle';
        kx.font = (rows[r][i].length > 1 ? '600 34px Archivo, sans-serif' : '700 46px Archivo, sans-serif');
        kx.fillText(rows[r][i] === 'SPACE' ? '' : rows[r][i], x + kw / 2, top + r * (rowH + gap) + rowH / 2 + 2);
        x += kw + gap;
      }
    }
  })();
  var kbTex = new THREE.CanvasTexture(kbC); kbTex.anisotropy = 8;

  /* Load screen texture (animated) — what the lid screen shows */
  var bootPair = makeCanvas(512, 384), bootCanvas = bootPair[0], bx = bootCanvas.getContext('2d');
  var bootProgress = 0.12;
  function drawBoot() {
    bx.fillStyle = '#070a14'; bx.fillRect(0, 0, 512, 384);
    bx.strokeStyle = '#1c2748'; bx.lineWidth = 2; bx.strokeRect(8, 8, 496, 368);
    drawLogoMark(bx, 256, 118, 120, '#e8ff47', '#ffffff');
    bx.fillStyle = '#ffffff'; bx.textAlign = 'center'; bx.font = '900 34px Archivo, sans-serif';
    bx.fillText('M E S H T U R A', 256, 212);
    bx.fillStyle = '#8fa3d9'; bx.font = '600 19px monospace'; bx.fillText('PAGER · LORA 868 MHz', 256, 242);
    bx.strokeStyle = '#44507a'; bx.lineWidth = 2; roundRect(bx, 106, 278, 300, 16, 8); bx.stroke();
    bx.fillStyle = '#e8ff47'; var fw = Math.max(6, 292 * bootProgress); roundRect(bx, 110, 282, fw, 8, 4); bx.fill();
    bx.fillStyle = '#5f6c96'; bx.font = '500 13px monospace'; bx.fillText('NA-NU NA-NU · SHAZBOT', 256, 338);
  }
  drawBoot();
  var bootTex = new THREE.CanvasTexture(bootCanvas); bootTex.anisotropy = 8;

  /* Lid logo texture */
  var logoPair = makeCanvas(512, 512), logoC = logoPair[0], lx = logoC.getContext('2d');
  lx.clearRect(0, 0, 512, 512);
  drawLogoMark(lx, 256, 218, 210, 'rgba(255,255,255,0.92)', 'rgba(255,255,255,0.92)');
  lx.fillStyle = 'rgba(255,255,255,0.92)'; lx.textAlign = 'center'; lx.font = '900 44px Archivo, sans-serif'; lx.fillText('MESHTURA', 256, 392);
  lx.font = '600 22px monospace'; lx.fillStyle = 'rgba(255,255,255,0.55)'; lx.fillText('P A G E R', 256, 428);
  var logoTex = new THREE.CanvasTexture(logoC); logoTex.anisotropy = 8;

  /* PCB silkscreen texture — black board, white wording (seen through clear cases) */
  var pcbPair = makeCanvas(1024, 800), pcbC = pcbPair[0], px = pcbC.getContext('2d');
  (function drawPCB() {
    px.fillStyle = '#0a0a0c'; px.fillRect(0, 0, 1024, 800);
    px.strokeStyle = '#2c2c31'; px.lineWidth = 3;
    for (var i = 0; i < 9; i++) { px.beginPath(); px.moveTo(60 + i * 112, 0); px.lineTo(60 + i * 112, 800); px.stroke(); }
    px.fillStyle = '#ffffff'; px.textAlign = 'left';
    drawLogoMark(px, 120, 110, 110, '#ffffff', '#ffffff');
    px.font = '900 52px Archivo, sans-serif'; px.fillText('MESHTURA', 200, 100);
    px.font = '700 40px Archivo, sans-serif'; px.fillText('Pager', 200, 150);
    px.font = '600 30px monospace'; px.fillText('Nano Nano', 52, 690);
    px.textAlign = 'center'; px.fillText('hack the world', 512, 712);
    px.textAlign = 'right'; px.fillText('Shazbot', 972, 690);
    px.font = '500 22px monospace'; px.fillStyle = '#cfcfcf';
    px.textAlign = 'left'; px.fillText('BAT +   -', 52, 560); px.fillText('XIAO nRF52840 · Wio-SX1262', 52, 610);
    px.fillText('TCA8418 · TCA9534 · RGB LED · BUZZER', 430, 610);
    px.strokeStyle = '#ffffff'; px.lineWidth = 2; px.strokeRect(430, 470, 240, 90); px.strokeRect(720, 470, 240, 90);
    px.beginPath(); px.arc(880, 120, 26, 0, Math.PI * 2); px.stroke();
    px.beginPath(); px.moveTo(852, 120); px.lineTo(908, 120); px.moveTo(880, 92); px.lineTo(880, 148); px.stroke();
  })();
  var pcbTex = new THREE.CanvasTexture(pcbC); pcbTex.anisotropy = 8;

  /* ---------- three setup ---------- */
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) {
    showFallback('This browser could not start 3D graphics (WebGL). The design drawings and the case-colour picture on this page show the Pager.');
    return;
  }
  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x101114, 420, 900);
  var camera = new THREE.PerspectiveCamera(38, 1, 1, 2000);
  var camTargetPos = new THREE.Vector3(118, 96, 138), camTargetLook = new THREE.Vector3(0, 20, 2);
  camera.position.copy(camTargetPos);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  stage.appendChild(renderer.domElement);
  var controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.target.copy(camTargetLook);
  controls.enableDamping = true; controls.dampingFactor = 0.06;
  controls.minDistance = 70; controls.maxDistance = 420; controls.maxPolarAngle = Math.PI * 0.62;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x23242a, 0.85));
  var key = new THREE.DirectionalLight(0xffffff, 1.05); key.position.set(90, 150, 80); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.camera.left = -130; key.shadow.camera.right = 130; key.shadow.camera.top = 130; key.shadow.camera.bottom = -130; key.shadow.radius = 4;
  scene.add(key);
  var rim = new THREE.DirectionalLight(0xbcd0ff, 0.45); rim.position.set(-110, 70, -90); scene.add(rim);
  var fill = new THREE.DirectionalLight(0xfff2cf, 0.25); fill.position.set(-40, 40, 120); scene.add(fill);

  var ground = new THREE.Mesh(new THREE.CircleGeometry(340, 64), new THREE.ShadowMaterial({ opacity: 0.32 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.2; ground.receiveShadow = true; scene.add(ground);
  var disc = new THREE.Mesh(new THREE.CircleGeometry(150, 64), new THREE.MeshStandardMaterial({ color: 0x1d1e23, roughness: 0.95 }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = -0.35; disc.receiveShadow = true; scene.add(disc);

  /* ---------- geometry helpers ---------- */
  function roundedShape(w, d, r) {
    var s = new THREE.Shape(), x = -w / 2, y = -d / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  function roundedBox(w, d, h, r) {
    var geo = new THREE.ExtrudeGeometry(roundedShape(w, d, r), { depth: h, bevelEnabled: false, steps: 1, curveSegments: 10 });
    geo.rotateX(-Math.PI / 2); /* shape plane -> XZ, extrusion -> +Y (0..h) */
    return geo;
  }
  function shadowed(m) { m.castShadow = true; m.receiveShadow = true; return m; }

  var shellMat = new THREE.MeshStandardMaterial({ color: 0x17181c, roughness: 0.48, metalness: 0.12 });
  var darkMat = new THREE.MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.6, metalness: 0.1 });
  var blackGloss = new THREE.MeshStandardMaterial({ color: 0x050507, roughness: 0.25, metalness: 0.2 });

  var device = new THREE.Group(); scene.add(device);

  /* ---------- interior (seen through the clear resin cases) ----------
     Positions follow the settled board mapping (DESIGN.md s.13):
     case X = board x + 3, case Y = 61 - board y. Three.js: x = caseX - 40,
     z = 32 - caseY (front edge of the case is +Z). */
  var interior = new THREE.Group(); device.add(interior);
  var pcb = new THREE.Mesh(new THREE.BoxGeometry(74, 1.6, 58), new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.55 }));
  pcb.position.set(0, 8.4, 0); shadowed(pcb); interior.add(pcb);
  var pcbTop = new THREE.Mesh(new THREE.PlaneGeometry(74, 58), new THREE.MeshBasicMaterial({ map: pcbTex }));
  pcbTop.rotation.x = -Math.PI / 2; pcbTop.position.set(0, 9.25, 0); interior.add(pcbTop);
  /* battery well centred at case (34, 23.5) */
  var battery = new THREE.Mesh(new THREE.BoxGeometry(53, 9.5, 34.5), new THREE.MeshStandardMaterial({ color: 0xb9bcc2, roughness: 0.35, metalness: 0.75 }));
  battery.position.set(-6, 4.9, 8.5); shadowed(battery); interior.add(battery);
  var battLabel = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.MeshStandardMaterial({ color: 0xd8d9dc, roughness: 0.6 }));
  battLabel.rotation.x = -Math.PI / 2; battLabel.position.set(-6, 9.75, 8.5); interior.add(battLabel);
  /* XIAO + Wio stack at the rear-left; USB-C end at case (16.9, rear wall) */
  var xiao = new THREE.Mesh(new THREE.BoxGeometry(18, 2.6, 21), new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.5 }));
  xiao.position.set(-23, 10.6, -24); shadowed(xiao); interior.add(xiao);
  var wio = new THREE.Mesh(new THREE.BoxGeometry(20, 4.5, 24), new THREE.MeshStandardMaterial({ color: 0x1c1e24, roughness: 0.45, metalness: 0.25 }));
  wio.position.set(-23, 14, -24); shadowed(wio); interior.add(wio);
  /* internal 868 MHz flex antenna under the rear deck, left end (case X 4..34, Y 49..59) */
  var flexAnt = new THREE.Mesh(new THREE.BoxGeometry(30, 0.4, 10), new THREE.MeshStandardMaterial({ color: 0x2a2c31, roughness: 0.5, metalness: 0.3 }));
  flexAnt.position.set(-21, 12.6, -22); interior.add(flexAnt);
  var buzzer = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 3, 24), new THREE.MeshStandardMaterial({ color: 0x222228, roughness: 0.5 }));
  buzzer.position.set(29, 10.8, -18); interior.add(buzzer);
  /* RGB LED on the carrier at case (73.3, 49.6) */
  var ledPcbMat = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0x3b82f6, emissiveIntensity: 1.6, roughness: 0.3 });
  var ledPcb = new THREE.Mesh(new THREE.BoxGeometry(6, 2.4, 6), ledPcbMat);
  ledPcb.position.set(33.3, 10.6, -17.6); interior.add(ledPcb);

  /* ---------- base: 80 x 64 x 15 mm, corners R8 ---------- */
  var base = new THREE.Mesh(roundedBox(80, 64, 15, 8), shellMat); shadowed(base); device.add(base);
  /* keyboard aperture 64 x 40 (case X 8..72, Y 8..48 from the front) */
  var well = new THREE.Mesh(new THREE.PlaneGeometry(67, 43), darkMat);
  well.rotation.x = -Math.PI / 2; well.position.set(0, 15.03, 4); device.add(well);
  var kb = new THREE.Mesh(new THREE.PlaneGeometry(64, 40), new THREE.MeshBasicMaterial({ map: kbTex }));
  kb.rotation.x = -Math.PI / 2; kb.position.set(0, 15.09, 4); device.add(kb);
  /* rear deck strip */
  var strip = new THREE.Mesh(new THREE.PlaneGeometry(74, 8), new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.6, transparent: true, opacity: 0.18 }));
  strip.rotation.x = -Math.PI / 2; strip.position.set(0, 15.04, -28); device.add(strip);
  /* USB-C on the rear edge — the XIAO's own socket, at case X 16.9 */
  var usbc = new THREE.Mesh(new THREE.PlaneGeometry(13, 4.6), blackGloss);
  usbc.position.set(-23.1, 7.5, -32.06); usbc.rotation.y = Math.PI; device.add(usbc);
  var usbcInner = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.2), new THREE.MeshStandardMaterial({ color: 0x3c3f47, roughness: 0.4, metalness: 0.6 }));
  usbcInner.position.set(-23.1, 7.5, -32.09); usbcInner.rotation.y = Math.PI; device.add(usbcInner);
  /* lanyard lugs with brass eyelets, one at each base corner (design s.12.2/s.13) */
  var brassMat = new THREE.MeshStandardMaterial({ color: 0xb08d4f, roughness: 0.35, metalness: 0.85 });
  [[-34, 30.5], [34, 30.5], [-36.5, -30.5], [36.5, -30.5]].forEach(function (p) {
    var lug = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 4, 20), shellMat);
    lug.rotation.x = Math.PI / 2; lug.position.set(p[0], 7, p[1]); shadowed(lug); device.add(lug);
    var eye = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 4.6, 16), brassMat);
    eye.rotation.x = Math.PI / 2; eye.position.set(p[0], 7, p[1]); device.add(eye);
  });
  /* hinge knuckles along the rear edge */
  [-27, 0, 27].forEach(function (x) {
    var k = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 16, 20), shellMat);
    k.rotation.z = Math.PI / 2; k.position.set(x, 15, -33.2); shadowed(k); device.add(k);
  });
  /* NOTE: no antenna boss and no stub — the antenna is the internal flex
     inside the base (above). The only mark on the case is the drill-out
     spot for an optional builder-fitted SMA, not modelled as a fitting. */

  /* ---------- lid: 80 x 64 x 10.5 mm, hinged at the rear, opens to 105 deg ---------- */
  var hinge = new THREE.Group(); hinge.position.set(0, 15, -32); device.add(hinge);
  var lidGeo = roundedBox(80, 64, 10.5, 8); lidGeo.translate(0, 0, 32);
  var lid = new THREE.Mesh(lidGeo, shellMat); shadowed(lid); hinge.add(lid);
  /* inner bezel + screen (underside of the lid) — module 52.1 x 35.8, active 40.8 x 30.6 */
  var bezel = new THREE.Mesh(new THREE.PlaneGeometry(64, 47), blackGloss);
  bezel.rotation.x = Math.PI / 2; bezel.position.set(0, -0.06, 32); hinge.add(bezel);
  var screen = new THREE.Mesh(new THREE.PlaneGeometry(40.8, 30.6), new THREE.MeshBasicMaterial({ map: bootTex }));
  screen.rotation.x = Math.PI / 2; screen.position.set(0, -0.13, 32); hinge.add(screen);
  var screenGlass = new THREE.Mesh(new THREE.PlaneGeometry(52.1, 35.8), new THREE.MeshStandardMaterial({ color: 0x0a1020, roughness: 0.12, metalness: 0.35, transparent: true, opacity: 0.18 }));
  screenGlass.rotation.x = Math.PI / 2; screenGlass.position.set(0, -0.1, 32); hinge.add(screenGlass);
  /* small logo inside the lid, hinge side of the bezel */
  var innerLogo = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ map: logoTex, transparent: true, opacity: 0.9 }));
  innerLogo.rotation.x = Math.PI / 2; innerLogo.position.set(0, -0.07, 7.5); innerLogo.scale.set(0.55, 0.55, 1); hinge.add(innerLogo);
  /* outer logo + LED window (top face of the lid).
     LED window sits over the carrier LED: case (73.3, 49.6) = 14.4 mm from
     the hinge edge in lid-local z, x = 73.3 - 40 = 33.3. */
  var outerLogo = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), new THREE.MeshBasicMaterial({ map: logoTex, transparent: true }));
  outerLogo.rotation.x = -Math.PI / 2; outerLogo.position.set(0, 10.56, 32); hinge.add(outerLogo);
  var ledMat = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0x3b82f6, emissiveIntensity: 2.2, roughness: 0.2 });
  var ledWindow = new THREE.Mesh(new THREE.CircleGeometry(3.1, 24), ledMat);
  ledWindow.rotation.x = -Math.PI / 2; ledWindow.position.set(33.3, 10.57, 14.4); hinge.add(ledWindow);
  var ledRing = new THREE.Mesh(new THREE.RingGeometry(3.4, 4.3, 24), new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.4, transparent: true, opacity: 0.35 }));
  ledRing.rotation.x = -Math.PI / 2; ledRing.position.set(33.3, 10.56, 14.4); hinge.add(ledRing);

  /* ---------- lid open / close ---------- */
  var currentAngle = 72, targetAngle = 72;
  function setAngle(a) {
    targetAngle = Math.max(0, Math.min(105, a)); currentAngle = targetAngle;
    hinge.rotation.x = -THREE.MathUtils.degToRad(currentAngle);
    if (anglePill) anglePill.textContent = 'Lid ' + Math.round(currentAngle) + '°';
    if (range) range.value = Math.round(currentAngle);
  }
  if (range) range.addEventListener('input', function () { animT = 1; setAngle(parseFloat(range.value)); });
  var animFrom = 72, animTo = 72, animT = 1;
  function animateAngle(to) { animFrom = currentAngle; animTo = to; animT = 0; }
  var b;
  if ((b = document.getElementById('pv-close'))) b.addEventListener('click', function () { animateAngle(0); });
  if ((b = document.getElementById('pv-half'))) b.addEventListener('click', function () { animateAngle(52); });
  if ((b = document.getElementById('pv-open-btn'))) b.addEventListener('click', function () { animateAngle(105); });
  setAngle(72);

  /* ---------- case colours (JLCPCB-confirmed range, 2026-12-21) ---------- */
  var colourInfo = {
    clear: { tint: 0xffffff, opacity: 0.16, label: 'Clear — clear resin, see-through' },
    green: { tint: 0x69c86b, opacity: 0.38, label: 'Clear Green — tinted clear resin' },
    blue: { tint: 0x5b8fd6, opacity: 0.38, label: 'Clear Blue — tinted clear resin' },
    red: { tint: 0xd65b5b, opacity: 0.38, label: 'Clear Red — tinted clear resin' },
    smoke: { tint: 0x35373c, opacity: 0.52, label: 'Clear Black (smoke) — tinted clear resin' },
    black: { tint: 0x17181c, opacity: 1, label: 'Black — solid plastic (MJF nylon)' },
    grey: { tint: 0x8b8e93, opacity: 1, label: 'Natural Grey — solid plastic (MJF nylon)' }
  };
  var swatchName = document.getElementById('pv-colour-name');
  function setColour(name) {
    var info = colourInfo[name]; if (!info) return;
    document.querySelectorAll('.pv-swatch').forEach(function (el) {
      el.classList.toggle('active', el.getAttribute('data-colour') === name);
    });
    if (swatchName) swatchName.textContent = info.label;
    if (info.opacity < 1) {
      shellMat.transparent = true; shellMat.opacity = info.opacity; shellMat.color.setHex(info.tint);
      shellMat.roughness = 0.12; shellMat.metalness = 0; shellMat.depthWrite = false;
    } else {
      shellMat.transparent = false; shellMat.opacity = 1; shellMat.color.setHex(info.tint);
      shellMat.roughness = 0.48; shellMat.metalness = 0.12; shellMat.depthWrite = true;
    }
    shellMat.needsUpdate = true;
  }
  document.querySelectorAll('.pv-swatch').forEach(function (btn) {
    btn.addEventListener('click', function () { setColour(btn.getAttribute('data-colour')); });
  });
  setColour('black');

  /* ---------- LED colour ---------- */
  document.querySelectorAll('.pv-led').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.pv-led').forEach(function (x) { x.classList.remove('active'); });
      btn.classList.add('active');
      var col = new THREE.Color(btn.getAttribute('data-led'));
      ledMat.emissive.copy(col); ledPcbMat.emissive.copy(col);
    });
  });

  /* ---------- auto-rotate + camera views ---------- */
  var spinBtn = document.getElementById('pv-spin'), spinning = false;
  if (spinBtn) spinBtn.addEventListener('click', function () {
    spinning = !spinning; controls.autoRotate = spinning; controls.autoRotateSpeed = 1.6;
    spinBtn.textContent = spinning ? 'Auto-rotate: On' : 'Auto-rotate: Off';
    spinBtn.setAttribute('aria-pressed', spinning ? 'true' : 'false');
    spinBtn.classList.toggle('active', spinning);
  });
  var views = {
    hero: { p: [118, 96, 138], t: [0, 20, 2] },
    front: { p: [0, 42, 168], t: [0, 22, 0] },
    top: { p: [0, 185, 28], t: [0, 10, 4] },
    inside: { p: [86, 74, 112], t: [0, 18, 0] }
  };
  var camAnim = false;
  document.querySelectorAll('.pv-view').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.pv-view').forEach(function (x) { x.classList.remove('active'); });
      btn.classList.add('active'); camAnim = true;
      var v = views[btn.getAttribute('data-view')];
      camTargetPos.set(v.p[0], v.p[1], v.p[2]); camTargetLook.set(v.t[0], v.t[1], v.t[2]);
      if (btn.getAttribute('data-view') === 'inside') { animateAngle(105); setColour('clear'); }
      if (btn.getAttribute('data-view') === 'front') { animateAngle(0); }
      if (btn.getAttribute('data-view') === 'top') { animateAngle(105); }
    });
  });

  /* ---------- boot screen loop on the model's screen ---------- */
  var bootStart = performance.now(), lastBootDraw = 0;
  function updateBoot(now) {
    if (now - lastBootDraw < 120) return; lastBootDraw = now;
    var t = ((now - bootStart) % 3600) / 3600;
    bootProgress = 0.06 + 0.94 * t;
    drawBoot(); bootTex.needsUpdate = true;
  }

  /* ---------- resize + render ---------- */
  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize); resize();

  var clock = new THREE.Clock();
  function loop() {
    requestAnimationFrame(loop);
    var dt = Math.min(clock.getDelta(), 0.05), now = performance.now();
    if (animT < 1) {
      animT = Math.min(1, animT + dt / 0.85);
      var e = 1 - Math.pow(1 - animT, 3);
      setAngle(animFrom + (animTo - animFrom) * e);
    }
    if (camAnim) {
      camera.position.lerp(camTargetPos, 0.07);
      controls.target.lerp(camTargetLook, 0.07);
      if (camera.position.distanceTo(camTargetPos) < 1.2) camAnim = false;
    }
    updateBoot(now);
    controls.update();
    renderer.render(scene, camera);
  }
  loop();
  renderer.domElement.addEventListener('pointerdown', function () { camAnim = false; });
  renderer.domElement.addEventListener('wheel', function () { camAnim = false; }, { passive: true });
})();
