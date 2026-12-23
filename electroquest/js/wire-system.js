/**
 * ElectroQuest — Interactive 3D Wire Connection System
 * Smooth TubeGeometry jumper wires connecting real component terminals.
 * Supports live preview following cursor, color selection, deletion,
 * guided terminal highlighting, and full JSON serialize/restore.
 */

import * as THREE from 'three';

export const WIRE_COLORS = [
  { name: 'Red (+V)', hex: '#ef4444' },
  { name: 'Cyan (Signal)', hex: '#00e5ff' },
  { name: 'Blue (GND)', hex: '#3b82f6' },
  { name: 'Amber', hex: '#f59e0b' },
  { name: 'Emerald', hex: '#10b981' },
  { name: 'Violet', hex: '#8b5cf6' }
];

export class WireSystem {
  constructor(scene, onChange) {
    this.scene = scene;
    this.onChange = onChange;
    this.wires = []; // { id, from, to, color, mesh }
    this.activeColor = '#00e5ff';
    this.startTerminal = null;
    this.previewMesh = null;
    this.highlightRings = [];
    this.group = new THREE.Group();
    this.group.name = 'wiresGroup';
    this.scene.add(this.group);
  }

  setColor(hex) {
    this.activeColor = hex;
  }

  findTerminalMesh(terminalId, componentGroups) {
    for (const grp of componentGroups) {
      const terms = grp.userData.terminals || [];
      for (const t of terms) {
        if (t.userData.terminalId === terminalId) return t;
      }
    }
    return null;
  }

  getWorldPos(obj) {
    const v = new THREE.Vector3();
    obj.getWorldPosition(v);
    return v;
  }

  buildWireMesh(p1, p2, colorHex, isPreview = false) {
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    const dist = p1.distanceTo(p2);
    mid.y = Math.max(p1.y, p2.y) + Math.min(1.6, 0.35 + dist * 0.24);

    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    const geo = new THREE.TubeGeometry(curve, 24, isPreview ? 0.032 : 0.038, 10, false);
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex),
      emissive: new THREE.Color(colorHex),
      emissiveIntensity: isPreview ? 0.55 : 0.14,
      transparent: isPreview,
      opacity: isPreview ? 0.72 : 1,
      roughness: 0.38,
      metalness: 0.15
    });
    return new THREE.Mesh(geo, mat);
  }

  startWire(terminalMesh) {
    this.cancelPreview();
    this.startTerminal = terminalMesh;
    terminalMesh.material.emissive.setHex(0x00e5ff);
    terminalMesh.material.emissiveIntensity = 1.2;
  }

  updatePreview(cursorWorldPoint) {
    if (!this.startTerminal) return;
    if (this.previewMesh) {
      this.previewMesh.geometry.dispose();
      this.previewMesh.material.dispose();
      this.group.remove(this.previewMesh);
    }
    const p1 = this.getWorldPos(this.startTerminal);
    this.previewMesh = this.buildWireMesh(p1, cursorWorldPoint, this.activeColor, true);
    this.group.add(this.previewMesh);
  }

  cancelPreview() {
    if (this.startTerminal) {
      this.startTerminal.material.emissive.setHex(0x001a2a);
      this.startTerminal.material.emissiveIntensity = 0.4;
      this.startTerminal = null;
    }
    if (this.previewMesh) {
      this.previewMesh.geometry.dispose();
      this.previewMesh.material.dispose();
      this.group.remove(this.previewMesh);
      this.previewMesh = null;
    }
  }

  completeWire(endTerminalMesh, componentGroups) {
    if (!this.startTerminal) return { ok: false, reason: 'No starting terminal selected.' };
    const fromId = this.startTerminal.userData.terminalId;
    const toId = endTerminalMesh.userData.terminalId;

    if (fromId === toId) {
      this.cancelPreview();
      return { ok: false, reason: 'Cannot connect a terminal to itself.' };
    }
    if (this.startTerminal.userData.componentId === endTerminalMesh.userData.componentId) {
      this.cancelPreview();
      return { ok: false, reason: 'Invalid connection: cannot short two terminals of the same component directly.' };
    }
    const duplicate = this.wires.some(
      (w) => (w.from === fromId && w.to === toId) || (w.from === toId && w.to === fromId)
    );
    if (duplicate) {
      this.cancelPreview();
      return { ok: false, reason: 'Those two terminals are already connected.' };
    }

    const color = this.activeColor;
    this.cancelPreview();
    this.addWire(fromId, toId, color, componentGroups);
    return { ok: true, from: fromId, to: toId, color };
  }

  addWire(fromId, toId, color, componentGroups, wireId = null) {
    const tA = this.findTerminalMesh(fromId, componentGroups);
    const tB = this.findTerminalMesh(toId, componentGroups);
    if (!tA || !tB) return null;

    const p1 = this.getWorldPos(tA);
    const p2 = this.getWorldPos(tB);
    const mesh = this.buildWireMesh(p1, p2, color, false);
    const id = wireId || `w_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    mesh.userData = { isWire: true, wireId: id, from: fromId, to: toId };
    this.group.add(mesh);

    const record = { id, from: fromId, to: toId, color, mesh };
    this.wires.push(record);
    this.onChange?.();
    return record;
  }

  refreshAllWires(componentGroups) {
    this.wires.forEach((w) => {
      const tA = this.findTerminalMesh(w.from, componentGroups);
      const tB = this.findTerminalMesh(w.to, componentGroups);
      if (!tA || !tB) return;
      const p1 = this.getWorldPos(tA);
      const p2 = this.getWorldPos(tB);
      this.group.remove(w.mesh);
      w.mesh.geometry.dispose();
      w.mesh.material.dispose();
      const newMesh = this.buildWireMesh(p1, p2, w.color, false);
      newMesh.userData = { isWire: true, wireId: w.id, from: w.from, to: w.to };
      this.group.add(newMesh);
      w.mesh = newMesh;
    });
  }

  removeWire(wireId) {
    const idx = this.wires.findIndex((w) => w.id === wireId);
    if (idx === -1) return false;
    const [w] = this.wires.splice(idx, 1);
    this.group.remove(w.mesh);
    w.mesh.geometry.dispose();
    w.mesh.material.dispose();
    this.onChange?.();
    return true;
  }

  removeWiresForComponent(componentId) {
    const targets = this.wires.filter(
      (w) => w.from.startsWith(`${componentId}:`) || w.to.startsWith(`${componentId}:`)
    );
    targets.forEach((t) => this.removeWire(t.id));
  }

  clearAll() {
    this.cancelPreview();
    this.wires.forEach((w) => {
      this.group.remove(w.mesh);
      w.mesh.geometry.dispose();
      w.mesh.material.dispose();
    });
    this.wires = [];
    this.clearHighlights();
    this.onChange?.();
  }

  highlightTerminals(terminalIds, componentGroups) {
    this.clearHighlights();
    terminalIds.forEach((tid) => {
      const mesh = this.findTerminalMesh(tid, componentGroups);
      if (!mesh) return;
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.18, 0.025, 10, 24),
        new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.92 })
      );
      ring.position.copy(this.getWorldPos(mesh));
      ring.rotation.x = Math.PI / 2;
      this.scene.add(ring);
      this.highlightRings.push(ring);
    });
  }

  clearHighlights() {
    this.highlightRings.forEach((r) => {
      this.scene.remove(r);
      r.geometry.dispose();
      r.material.dispose();
    });
    this.highlightRings = [];
  }

  animateHighlights(elapsed) {
    const s = 1 + Math.sin(elapsed * 5.2) * 0.18;
    this.highlightRings.forEach((r) => r.scale.setScalar(s));
  }

  serialize() {
    return this.wires.map(({ id, from, to, color }) => ({ id, from, to, color }));
  }

  hasConnection(a, b) {
    return this.wires.some(
      (w) => (w.from === a && w.to === b) || (w.from === b && w.to === a)
    );
  }
}
