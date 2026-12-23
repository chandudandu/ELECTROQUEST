/**
 * ElectroQuest — Procedural Three.js 3D Electronics Models & Workbench Environment
 * Generates realistic wooden lab table, breadboard, digital oscilloscope,
 * bench multimeter, and interactive electronic components with terminal anchors.
 */

import * as THREE from 'three';

/* ---------------- Procedural Canvas Textures ---------------- */

export function createWoodTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Rich warm walnut/oak lab bench base
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#5a3821');
  grad.addColorStop(0.5, '#6e472c');
  grad.addColorStop(1, '#52321c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle wood grain fibers
  for (let i = 0; i < 220; i++) {
    const y = (i / 220) * 512;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(35,18,8,0.22)' : 'rgba(130,88,52,0.12)';
    ctx.lineWidth = 1 + Math.random() * 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 64) {
      ctx.lineTo(x, y + Math.sin(x * 0.02 + i * 0.35) * 4);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBreadboardTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#e7ebf0';
  ctx.fillRect(0, 0, 1024, 512);

  // Power rails (red & blue lines)
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(48, 22, 928, 6);
  ctx.fillRect(48, 444, 928, 6);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(48, 86, 928, 6);
  ctx.fillRect(48, 486, 928, 6);

  // Center ravine shade
  ctx.fillStyle = '#c5cdd8';
  ctx.fillRect(0, 240, 1024, 32);

  // Hole grid
  ctx.fillStyle = '#1e293b';
  const drawHole = (x, y) => ctx.fillRect(x - 4, y - 4, 8, 8);

  for (let col = 0; col < 30; col++) {
    const x = 66 + col * 30.8;
    // Top & bottom power rails
    if (col % 6 !== 5) {
      drawHole(x, 42);
      drawHole(x, 70);
      drawHole(x, 458);
      drawHole(x, 474);
    }
    // Terminal strips A-E and F-J
    for (let r = 0; r < 5; r++) {
      drawHole(x, 126 + r * 22);
      drawHole(x, 294 + r * 22);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLabelTexture(text, bg = '#0f172a', fg = '#e2e8f0') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = 'rgba(0,229,255,0.4)';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 248, 88);
  ctx.fillStyle = fg;
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text.slice(0, 10), 128, 50);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createScopeScreenTexture() {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 200;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#031320';
  ctx.fillRect(0, 0, 320, 200);
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.16)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 320; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 200); ctx.stroke(); }
  for (let y = 0; y <= 200; y += 25) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(320, y); ctx.stroke(); }
  // Sine wave CH1
  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= 320; x += 3) {
    const y = 100 - Math.sin((x / 320) * Math.PI * 4) * 58;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  // Square wave CH2
  ctx.strokeStyle = '#fcd34d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= 320; x += 2) {
    const y = Math.floor(x / 40) % 2 === 0 ? 145 : 70;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ---------------- Terminal Pin Helper ---------------- */

function makeTerminal(parentId, pinKey, label, x, y, z, color = 0xcbd5e1) {
  const geo = new THREE.SphereGeometry(0.11, 16, 16);
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: 0x001a2a,
    emissiveIntensity: 0.4,
    metalness: 0.72,
    roughness: 0.25
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.userData = {
    isTerminal: true,
    componentId: parentId,
    pinKey,
    terminalId: `${parentId}:${pinKey}`,
    label,
    baseColor: color
  };
  return mesh;
}

/* ---------------- Lab Environment (Table + Breadboard + Props) ---------------- */

export function buildLabEnvironment(scene) {
  // Workbench wooden surface
  const woodTex = createWoodTexture();
  const tableGeo = new THREE.BoxGeometry(11.6, 0.36, 6.2);
  const tableMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.62,
    metalness: 0.06
  });
  const table = new THREE.Mesh(tableGeo, tableMat);
  table.position.set(0, -0.18, 0);
  table.receiveShadow = true;
  table.name = 'workbench';
  scene.add(table);

  // Subtle dark brushed metallic edge trim
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(11.74, 0.14, 6.34),
    new THREE.MeshStandardMaterial({ color: 0x162235, metalness: 0.6, roughness: 0.4 })
  );
  trim.position.set(0, -0.34, 0);
  scene.add(trim);

  // Table legs
  const legGeo = new THREE.BoxGeometry(0.32, 3.2, 0.32);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1b2638, metalness: 0.5, roughness: 0.48 });
  [[-5.2, -2.5], [5.2, -2.5], [-5.2, 2.5], [5.2, 2.5]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(x, -1.96, z);
    scene.add(leg);
  });

  // Back ESD anti-static mat glow line
  const esdLine = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.015, 3.6),
    new THREE.MeshStandardMaterial({ color: 0x0b1a2e, roughness: 0.85, metalness: 0.1 })
  );
  esdLine.position.set(0, 0.006, 0.25);
  esdLine.receiveShadow = true;
  scene.add(esdLine);

  // Realistic Solderless Breadboard on center bench
  const bbTex = createBreadboardTexture();
  const bbMat = new THREE.MeshStandardMaterial({ map: bbTex, roughness: 0.42, metalness: 0.05 });
  const bbSide = new THREE.MeshStandardMaterial({ color: 0xdbe1e8, roughness: 0.55 });
  const breadboard = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.18, 2.7),
    [bbSide, bbSide, bbMat, bbSide, bbSide, bbSide]
  );
  breadboard.position.set(0, 0.09, 0.15);
  breadboard.receiveShadow = true;
  breadboard.castShadow = true;
  breadboard.name = 'breadboard';
  scene.add(breadboard);

  // Bench Digital Oscilloscope (back-left decorative prop)
  const scopeGroup = new THREE.Group();
  const scopeBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 1.45, 1.1),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.35 })
  );
  scopeBody.castShadow = true;
  scopeGroup.add(scopeBody);
  const scopeScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.48, 0.92),
    new THREE.MeshBasicMaterial({ map: createScopeScreenTexture() })
  );
  scopeScreen.position.set(-0.34, 0.1, 0.56);
  scopeGroup.add(scopeScreen);
  for (let i = 0; i < 3; i++) {
    const knob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.12, 16),
      new THREE.MeshStandardMaterial({ color: 0x00b4d8, metalness: 0.5, roughness: 0.3 })
    );
    knob.rotation.x = Math.PI / 2;
    knob.position.set(0.78, 0.35 - i * 0.34, 0.58);
    scopeGroup.add(knob);
  }
  scopeGroup.position.set(-3.3, 0.72, -2.25);
  scopeGroup.rotation.y = 0.22;
  scene.add(scopeGroup);

  // Bench Digital Multimeter (back-right decorative prop)
  const dmmGroup = new THREE.Group();
  const dmmCase = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.36, 1.65),
    new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.48, metalness: 0.12 })
  );
  dmmCase.castShadow = true;
  dmmGroup.add(dmmCase);
  const dmmScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.42),
    new THREE.MeshBasicMaterial({ map: createLabelTexture('5.00 V', '#0f2922', '#6ee7b7') })
  );
  dmmScreen.rotation.x = -Math.PI / 2;
  dmmScreen.position.set(0, 0.185, -0.45);
  dmmGroup.add(dmmScreen);
  const dmmDial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.08, 24),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
  );
  dmmDial.position.set(0, 0.2, 0.22);
  dmmGroup.add(dmmDial);
  dmmGroup.position.set(3.9, 0.18, -2.0);
  dmmGroup.rotation.y = -0.32;
  scene.add(dmmGroup);

  return { table, breadboard, esdLine };
}

/* ---------------- Component Palette Metadata ---------------- */

export const LAB_COMPONENT_CATALOG = [
  { type: 'resistor', name: 'Resistor', sub: '220Ω–10kΩ', icon: '⚡', defaultLabel: '220Ω', defaultValue: 220 },
  { type: 'capacitor', name: 'Capacitor', sub: '47–1000µF', icon: '🔋', defaultLabel: '470µF', defaultValue: 470 },
  { type: 'inductor', name: 'Inductor', sub: '10mH Coil', icon: '🌀', defaultLabel: '10mH', defaultValue: 10 },
  { type: 'led', name: 'LED (5mm)', sub: 'Cyan/Red', icon: '💡', defaultLabel: 'LED1', color: '#00e5ff' },
  { type: 'diode', name: 'Diode', sub: '1N4007', icon: '▶', defaultLabel: '1N4007' },
  { type: 'transistor', name: 'BJT NPN', sub: 'BC547/2N2222', icon: '🔺', defaultLabel: 'BC547' },
  { type: 'ic', name: 'DIP IC', sub: '555/741/74xx', icon: '⬛', defaultLabel: 'NE555' },
  { type: 'arduino', name: 'Arduino Uno', sub: 'ATmega328P', icon: '🟦', defaultLabel: 'Arduino Uno' },
  { type: 'battery', name: 'DC Supply', sub: '5V / 9V / 12V', icon: '🔌', defaultLabel: '5V DC' },
  { type: 'switch', name: 'Switch', sub: 'Push Button', icon: '🔘', defaultLabel: 'SW1' },
  { type: 'motor', name: 'DC Motor', sub: '3–12V Brush', icon: '⚙', defaultLabel: 'DC Motor' }
];

/* ---------------- Detailed Procedural Component Builders ---------------- */

export function createComponent3D(spec) {
  const { id, type, label, color = '#00e5ff', value = 220 } = spec;
  const group = new THREE.Group();
  group.userData = {
    isComponent: true,
    componentId: id,
    type,
    label: label || type,
    value,
    color,
    terminals: []
  };

  const leadMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.9, roughness: 0.2 });

  const registerTerminal = (pinKey, pinLabel, x, y, z, col) => {
    const t = makeTerminal(id, pinKey, `${label || type} · ${pinLabel}`, x, y, z, col);
    group.add(t);
    group.userData.terminals.push(t);
    return t;
  };

  switch (type) {
    case 'resistor': {
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.72, 20),
        new THREE.MeshStandardMaterial({ color: 0xd6b98c, roughness: 0.5 })
      );
      body.rotation.z = Math.PI / 2;
      body.position.y = 0.34;
      body.castShadow = true;
      group.add(body);
      // 4 color bands
      const bandColors = value >= 10000
        ? [0x78350f, 0x0f172a, 0xea580c, 0xd4af37]
        : value >= 1000
          ? [0x78350f, 0x0f172a, 0xdc2626, 0xd4af37]
          : [0xdc2626, 0xdc2626, 0x78350f, 0xd4af37];
      [-0.22, -0.07, 0.08, 0.24].forEach((bx, idx) => {
        const band = new THREE.Mesh(
          new THREE.CylinderGeometry(0.168, 0.168, 0.06, 20),
          new THREE.MeshStandardMaterial({ color: bandColors[idx], roughness: 0.35 })
        );
        band.rotation.z = Math.PI / 2;
        band.position.set(bx, 0.34, 0);
        group.add(band);
      });
      // Leads
      const lead = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.32, 10), leadMat);
      lead.rotation.z = Math.PI / 2;
      lead.position.y = 0.34;
      group.add(lead);
      [-0.65, 0.65].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.26, 10), leadMat);
        leg.position.set(lx, 0.21, 0);
        group.add(leg);
      });
      registerTerminal('a', 'Lead A', -0.65, 0.22, 0);
      registerTerminal('b', 'Lead B', 0.65, 0.22, 0);
      break;
    }

    case 'capacitor': {
      const can = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.26, 0.72, 24),
        new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.35, roughness: 0.32 })
      );
      can.position.y = 0.56;
      can.castShadow = true;
      group.add(can);
      const top = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.04, 24),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.25 })
      );
      top.position.y = 0.92;
      group.add(top);
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.70, 0.06),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })
      );
      stripe.position.set(0.24, 0.56, 0);
      group.add(stripe);
      [-0.14, 0.14].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 10), leadMat);
        leg.position.set(lx, 0.12, 0);
        group.add(leg);
      });
      registerTerminal('pos', 'Anode (+)', -0.22, 0.24, 0, 0xef4444);
      registerTerminal('neg', 'Cathode (−)', 0.22, 0.24, 0, 0x3b82f6);
      break;
    }

    case 'inductor': {
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.12, 16, 32),
        new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.78, roughness: 0.28 })
      );
      torus.position.y = 0.48;
      torus.castShadow = true;
      group.add(torus);
      registerTerminal('a', 'Coil A', -0.45, 0.22, 0);
      registerTerminal('b', 'Coil B', 0.45, 0.22, 0);
      break;
    }

    case 'led': {
      const colObj = new THREE.Color(color || '#00e5ff');
      const ledMat = new THREE.MeshStandardMaterial({
        color: colObj,
        emissive: colObj,
        emissiveIntensity: 0.18,
        transparent: true,
        opacity: 0.88,
        roughness: 0.18
      });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.34, 24), ledMat);
      body.position.y = 0.45;
      body.castShadow = true;
      group.add(body);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), ledMat);
      dome.position.y = 0.62;
      group.add(dome);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.06, 24), ledMat);
      rim.position.y = 0.29;
      group.add(rim);
      const glow = new THREE.PointLight(colObj, 0, 3.2);
      glow.position.set(0, 0.78, 0);
      group.add(glow);
      group.userData.ledMaterial = ledMat;
      group.userData.ledLight = glow;

      [-0.12, 0.12].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.26, 10), leadMat);
        leg.position.set(lx, 0.14, 0);
        group.add(leg);
      });
      registerTerminal('anode', 'Anode (+)', -0.22, 0.22, 0, 0xef4444);
      registerTerminal('cathode', 'Cathode (−)', 0.22, 0.22, 0, 0x3b82f6);
      break;
    }

    case 'diode': {
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.15, 0.64, 20),
        new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.36, metalness: 0.2 })
      );
      body.rotation.z = Math.PI / 2;
      body.position.y = 0.32;
      body.castShadow = true;
      group.add(body);
      // Silver cathode ring
      const ring = new THREE.Mesh(
        new THREE.CylinderGeometry(0.158, 0.158, 0.12, 20),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.22 })
      );
      ring.rotation.z = Math.PI / 2;
      ring.position.set(0.2, 0.32, 0);
      group.add(ring);
      const lead = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.28, 10), leadMat);
      lead.rotation.z = Math.PI / 2;
      lead.position.y = 0.32;
      group.add(lead);
      registerTerminal('anode', 'Anode (A)', -0.64, 0.22, 0, 0xef4444);
      registerTerminal('cathode', 'Cathode (K)', 0.64, 0.22, 0, 0xe2e8f0);
      break;
    }

    case 'transistor': {
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.42, 16, 1, false, 0, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4 })
      );
      body.position.y = 0.48;
      body.rotation.y = Math.PI / 2;
      body.castShadow = true;
      group.add(body);
      const flatBack = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.42, 0.18),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
      );
      flatBack.position.set(0, 0.48, -0.05);
      group.add(flatBack);
      registerTerminal('collector', 'Collector (C)', -0.34, 0.22, 0.08, 0xf59e0b);
      registerTerminal('base', 'Base (B)', 0, 0.22, 0.22, 0x00e5ff);
      registerTerminal('emitter', 'Emitter (E)', 0.34, 0.22, 0.08, 0x3b82f6);
      break;
    }

    case 'ic': {
      const chipMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.15 });
      const topLabel = new THREE.MeshBasicMaterial({ map: createLabelTexture(label || 'IC', '#0f172a', '#00e5ff') });
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.28, 0.68),
        [chipMat, chipMat, topLabel, chipMat, chipMat, chipMat]
      );
      body.position.y = 0.32;
      body.castShadow = true;
      group.add(body);
      for (let i = 0; i < 4; i++) {
        const px = -0.39 + i * 0.26;
        [-0.38, 0.38].forEach((pz) => {
          const pin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.06), leadMat);
          pin.position.set(px, 0.14, pz);
          group.add(pin);
        });
      }
      registerTerminal('vcc', 'VCC (Pin 8/14)', -0.45, 0.24, -0.48, 0xef4444);
      registerTerminal('gnd', 'GND (Pin 1/7)', -0.45, 0.24, 0.48, 0x3b82f6);
      registerTerminal('in', 'IN / TRIG', 0.05, 0.24, -0.48, 0xfcd34d);
      registerTerminal('out', 'OUT (Pin 3/6)', 0.48, 0.24, 0.48, 0x00e5ff);
      break;
    }

    case 'arduino': {
      const pcbMat = new THREE.MeshStandardMaterial({ color: 0x006b76, roughness: 0.42, metalness: 0.15 });
      const pcb = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.12, 1.55), pcbMat);
      pcb.position.y = 0.24;
      pcb.castShadow = true;
      group.add(pcb);
      // USB Port
      const usb = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.42), leadMat);
      usb.position.set(-0.95, 0.42, -0.2);
      group.add(usb);
      // ATmega chip
      const mcu = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 0.14, 0.32),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
      );
      mcu.position.set(0.28, 0.36, 0.22);
      group.add(mcu);
      // Pin headers
      const headerMat = new THREE.MeshStandardMaterial({ color: 0x111827 });
      const hdrTop = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.18, 0.14), headerMat);
      hdrTop.position.set(0.15, 0.36, -0.62);
      group.add(hdrTop);
      const hdrBot = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.18, 0.14), headerMat);
      hdrBot.position.set(0.22, 0.36, 0.62);
      group.add(hdrBot);

      registerTerminal('d13', 'Digital D13', 0.55, 0.46, -0.62, 0xf59e0b);
      registerTerminal('5v', '5V Power', -0.05, 0.46, 0.62, 0xef4444);
      registerTerminal('gnd', 'GND', 0.35, 0.46, 0.62, 0x3b82f6);
      break;
    }

    case 'battery': {
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.45 });
      const labelMat = new THREE.MeshBasicMaterial({ map: createLabelTexture(label || '5V DC', '#0b162c', '#fcd34d') });
      const pack = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 1.05, 0.62),
        [bodyMat, bodyMat, bodyMat, bodyMat, labelMat, bodyMat]
      );
      pack.position.y = 0.56;
      pack.castShadow = true;
      group.add(pack);
      const capPos = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.4 }));
      capPos.position.set(-0.24, 1.14, 0);
      group.add(capPos);
      const capNeg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0x3b82f6, metalness: 0.4 }));
      capNeg.position.set(0.24, 1.14, 0);
      group.add(capNeg);
      registerTerminal('pos', 'Positive (+)', -0.24, 1.24, 0, 0xef4444);
      registerTerminal('neg', 'Negative (−)', 0.24, 1.24, 0, 0x3b82f6);
      break;
    }

    case 'switch': {
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.24, 0.56),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 })
      );
      base.position.y = 0.28;
      base.castShadow = true;
      group.add(base);
      const isClosed = spec.isClosed !== undefined ? Boolean(spec.isClosed) : true;
      const capMat = new THREE.MeshStandardMaterial({
        color: isClosed ? 0x10b981 : 0x00e5ff,
        emissive: isClosed ? 0x10b981 : 0x001a2a,
        emissiveIntensity: isClosed ? 0.65 : 0.15,
        roughness: 0.3
      });
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.18, 20),
        capMat
      );
      cap.position.y = isClosed ? 0.41 : 0.49;
      cap.userData = { isSwitchCap: true, componentId: id };
      group.add(cap);
      group.userData.isClosed = isClosed;
      group.userData.switchCap = cap;
      group.userData.switchCapMaterial = capMat;
      registerTerminal('a', 'Term A', -0.44, 0.22, 0);
      registerTerminal('b', 'Term B', 0.44, 0.22, 0);
      break;
    }

    case 'motor': {
      const shell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.38, 0.92, 24),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.28 })
      );
      shell.rotation.z = Math.PI / 2;
      shell.position.y = 0.48;
      shell.castShadow = true;
      group.add(shell);
      // Rotating shaft + blade so students clearly see spinning state
      const rotor = new THREE.Group();
      rotor.position.set(0.56, 0.48, 0);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.36, 12), leadMat);
      shaft.rotation.z = Math.PI / 2;
      rotor.add(shaft);
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.72, 0.12),
        new THREE.MeshStandardMaterial({ color: 0x00e5ff, roughness: 0.3 })
      );
      blade.position.x = 0.16;
      rotor.add(blade);
      group.add(rotor);
      group.userData.motorRotor = rotor;

      registerTerminal('pos', 'Motor (+)', -0.58, 0.32, -0.18, 0xef4444);
      registerTerminal('neg', 'Motor (−)', -0.58, 0.32, 0.18, 0x3b82f6);
      break;
    }
  }

  return group;
}
