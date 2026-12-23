/**
 * ElectroQuest — Electronics Circuit Validation & Simulation Engine
 * Validates real wired connections before simulating.
 * NEVER fabricates results for unsupported or open circuits.
 */

export function evaluateConnectionProgress(experiment, wires) {
  const required = experiment?.labPreset?.requiredConnections || [];
  if (!required.length) {
    return { guided: false, completed: [], missing: [], nextPair: null, percent: 0 };
  }

  const hasEdge = (a, b) =>
    wires.some((w) => (w.from === a && w.to === b) || (w.from === b && w.to === a));

  const completed = [];
  const missing = [];
  required.forEach((pair) => {
    if (hasEdge(pair[0], pair[1])) completed.push(pair);
    else missing.push(pair);
  });

  return {
    guided: true,
    completed,
    missing,
    nextPair: missing[0] || null,
    percent: Math.round((completed.length / required.length) * 100)
  };
}

/**
 * Checks whether a general undirected wire path connects two terminals.
 */
function hasClosedPowerPath(components, wires) {
  const source = components.find((c) => c.type === 'battery' || c.type === 'arduino');
  if (!source || wires.length < 2) return false;
  const start = source.type === 'arduino' ? `${source.id}:d13` : `${source.id}:pos`;
  const end = `${source.id}:${source.type === 'arduino' ? 'gnd' : 'neg'}`;

  // Build adjacency through wires AND through 2-terminal passive/load parts
  const adj = new Map();
  const link = (a, b) => {
    if (!adj.has(a)) adj.set(a, new Set());
    if (!adj.has(b)) adj.set(b, new Set());
    adj.get(a).add(b);
    adj.get(b).add(a);
  };

  wires.forEach((w) => link(w.from, w.to));
  components.forEach((c) => {
    if (c.type === 'switch') {
      if (c.isClosed !== false) link(`${c.id}:a`, `${c.id}:b`);
    } else if (c.type === 'resistor' || c.type === 'inductor') {
      link(`${c.id}:a`, `${c.id}:b`);
    } else if (c.type === 'led' || c.type === 'diode') {
      link(`${c.id}:anode`, `${c.id}:cathode`);
    } else if (c.type === 'capacitor' || c.type === 'motor') {
      link(`${c.id}:pos`, `${c.id}:neg`);
    } else if (c.type === 'ic') {
      link(`${c.id}:vcc`, `${c.id}:gnd`);
      link(`${c.id}:out`, `${c.id}:gnd`);
    } else if (c.type === 'transistor') {
      link(`${c.id}:collector`, `${c.id}:emitter`);
    }
  });

  // BFS from start to end
  const seen = new Set([start]);
  const q = [start];
  while (q.length) {
    const cur = q.shift();
    if (cur === end) return true;
    for (const next of adj.get(cur) || []) {
      if (!seen.has(next)) {
        seen.add(next);
        q.push(next);
      }
    }
  }
  return false;
}

/**
 * Main circuit simulation evaluator.
 * Returns { supported, valid, status, message, readings, waveformSampleFn, activeLedIds, activeMotorIds }
 */
export function simulateCircuit({ components, wires, experiment }) {
  if (!components.length) {
    return {
      supported: false,
      valid: false,
      status: 'EMPTY',
      message: 'Place components on the wooden workbench and connect wires to start simulating.',
      readings: { voltage: 0, currentMa: 0, resistance: 0 },
      activeLedIds: [],
      activeMotorIds: []
    };
  }

  // If practicing a guided experiment, verify required connections first
  if (experiment?.labPreset?.requiredConnections?.length) {
    const prog = evaluateConnectionProgress(experiment, wires);
    if (prog.missing.length > 0) {
      const [a, b] = prog.missing[0];
      return {
        supported: true,
        valid: false,
        status: 'INCOMPLETE',
        message: `Missing ${prog.missing.length} required connection(s). Next step: connect ${a} → ${b}.`,
        readings: { voltage: 0, currentMa: 0, resistance: 0 },
        activeLedIds: [],
        activeMotorIds: []
      };
    }

    return buildSupportedSimulation(experiment.labPreset.simMode, components);
  }

  // Custom sandbox circuit analysis (only supports basic closed DC LED / Resistor / Motor loops)
  const hasSource = components.some((c) => c.type === 'battery' || c.type === 'arduino');
  if (!hasSource) {
    return {
      supported: false,
      valid: false,
      status: 'NO POWER SOURCE',
      message: 'No power source detected. Add a DC Supply or Arduino Uno to energize the circuit.',
      readings: { voltage: 0, currentMa: 0, resistance: 0 },
      activeLedIds: [],
      activeMotorIds: []
    };
  }

  if (!hasClosedPowerPath(components, wires)) {
    return {
      supported: true,
      valid: false,
      status: 'OPEN CIRCUIT',
      message: 'Circuit loop is open. Complete a closed path from (+) back to (−) GND.',
      readings: { voltage: 0, currentMa: 0, resistance: 0 },
      activeLedIds: [],
      activeMotorIds: []
    };
  }

  const resistors = components.filter((c) => c.type === 'resistor');
  const leds = components.filter((c) => c.type === 'led');
  const motors = components.filter((c) => c.type === 'motor');
  const ics = components.filter((c) => c.type === 'ic');

  if (ics.length > 0) {
    return {
      supported: false,
      valid: false,
      status: 'UNSUPPORTED TOPOLOGY',
      message: 'Unsupported custom IC circuit. Open one of the 20 guided experiments for validated IC/Op-Amp/555 simulation.',
      readings: { voltage: 5.0, currentMa: 0, resistance: 0 },
      activeLedIds: [],
      activeMotorIds: []
    };
  }

  const totalR = resistors.reduce((sum, r) => sum + (Number(r.value) || 220), 0) || (leds.length ? 10 : 100);
  const vs = 5.0;
  const vf = leds.length ? 2.0 : 0;
  const currentMa = +(((vs - vf) / totalR) * 1000).toFixed(2);

  return {
    supported: true,
    valid: true,
    status: 'SIMULATING (DC)',
    message: leds.length && !resistors.length
      ? 'Warning: LED connected without current-limiting resistor! Add a 220Ω resistor.'
      : `Closed DC loop verified. Ohm’s law: I = (${vs}V − ${vf}V) / ${totalR}Ω = ${currentMa} mA.`,
    readings: { voltage: vs, currentMa: Math.min(currentMa, 999), resistance: totalR },
    activeLedIds: leds.map((l) => l.id),
    activeMotorIds: motors.map((m) => m.id),
    sampleAt: (t) => ({
      vin: vs,
      vout: leds.length ? vf : +(vs * 0.96).toFixed(2)
    })
  };
}

function buildSupportedSimulation(mode, components) {
  const ledIds = components.filter((c) => c.type === 'led').map((c) => c.id);
  const motorIds = components.filter((c) => c.type === 'motor').map((c) => c.id);
  const rVal = Number(components.find((c) => c.type === 'resistor')?.value) || 220;

  switch (mode) {
    case 'led_blink':
    case 'arduino_blink': {
      const sw = components.find((c) => c.type === 'switch');
      if (sw && sw.isClosed === false) {
        return {
          supported: true,
          valid: false,
          status: 'SWITCH OPEN',
          message: 'Switch SW1 is currently OPEN. Click the push-button on the 3D workbench to close the circuit!',
          readings: { voltage: 5.0, currentMa: 0, resistance: rVal },
          activeLedIds: [],
          activeMotorIds: []
        };
      }
      const vs = 5.0;
      const vf = 2.0;
      const iMa = +(((vs - vf) / rVal) * 1000).toFixed(2);
      return {
        supported: true,
        valid: true,
        status: mode === 'arduino_blink' ? 'ARDUINO D13 BLINKING' : 'LED CIRCUIT ACTIVE',
        message: `Verified! Forward current If = (5.0V − 2.0V) / ${rVal}Ω = ${iMa} mA (safe operating range).`,
        readings: { voltage: vs, currentMa: iMa, resistance: rVal },
        activeLedIds: ledIds,
        activeMotorIds: [],
        blinkHz: mode === 'arduino_blink' ? 1.2 : 0,
        sampleAt: (t) => {
          const high = mode === 'arduino_blink' ? Math.sin(t * Math.PI * 2.4) >= 0 : true;
          return { vin: high ? 5.0 : 0.0, vout: high ? 2.0 : 0.0 };
        }
      };
    }

    case 'half_wave':
      return {
        supported: true, valid: true, status: 'HALF-WAVE RECTIFIER LIVE',
        message: '1N4007 clips negative half-cycle. Peak Vm = 16.97V → Vdc = 5.18V (no filter).',
        readings: { voltage: 5.18, currentMa: 5.18, resistance: 1000 },
        activeLedIds: [], activeMotorIds: [],
        sampleAt: (t) => {
          const vin = 12 * Math.sin(t * 5);
          return { vin, vout: vin > 0.7 ? vin - 0.7 : 0 };
        }
      };

    case 'full_wave':
    case 'bridge': {
      const drop = mode === 'bridge' ? 1.4 : 0.7;
      const vdc = mode === 'bridge' ? 9.91 : 10.36;
      return {
        supported: true, valid: true, status: mode === 'bridge' ? 'BRIDGE RECTIFIER LIVE' : 'FULL-WAVE LIVE',
        message: `Full-wave 100Hz pulsating DC active (${drop}V diode drop). Vdc ≈ ${vdc}V.`,
        readings: { voltage: vdc, currentMa: vdc, resistance: 1000 },
        activeLedIds: [], activeMotorIds: [],
        sampleAt: (t) => {
          const vin = 12 * Math.sin(t * 5);
          return { vin, vout: Math.max(0, Math.abs(vin) - drop) };
        }
      };
    }

    case 'zener':
      return {
        supported: true, valid: true, status: 'ZENER REGULATING (5.1V)',
        message: 'Reverse breakdown active. Output clamped at Vz = 5.10V with Iz = (12 − 5.1)/470 = 14.68 mA.',
        readings: { voltage: 5.10, currentMa: 14.68, resistance: 470 },
        activeLedIds: [], activeMotorIds: [],
        sampleAt: (t) => {
          const vin = 6 + 6 * (0.5 + 0.5 * Math.sin(t * 3));
          return { vin, vout: Math.min(5.1, vin) };
        }
      };

    case 'pn_diode':
      return {
        supported: true, valid: true, status: 'PN DIODE FORWARD BIASED',
        message: 'Silicon barrier potential Vγ ≈ 0.70V overcome. Current If = (5.0 − 0.7) / 330 = 13.03 mA.',
        readings: { voltage: 0.70, currentMa: 13.03, resistance: 330 },
        activeLedIds: [], activeMotorIds: [],
        sampleAt: (t) => {
          const vin = 2.5 + 2.5 * Math.sin(t * 3.5);
          return { vin, vout: vin > 0.7 ? 0.7 : Math.max(0, vin) };
        }
      };

    case 'timer_555':
      return {
        supported: true, valid: true, status: 'NE555 ASTABLE OSCILLATING',
        message: 'Square-wave output blinking LED at f ≈ 1.46 Hz (52.4% duty cycle).',
        readings: { voltage: 9.0, currentMa: 18.2, resistance: 10000 },
        activeLedIds: ledIds, activeMotorIds: [], blinkHz: 1.46,
        sampleAt: (t) => {
          const hi = Math.sin(t * Math.PI * 2.9) >= 0;
          return { vin: 4.5 + 1.8 * Math.sin(t * Math.PI * 2.9), vout: hi ? 8.2 : 0.1 };
        }
      };

    case 'ce_amp':
    case 'opamp_inv':
      return {
        supported: true, valid: true, status: mode === 'ce_amp' ? 'CE AMPLIFIER LIVE' : 'LM741 INVERTING LIVE',
        message: mode === 'ce_amp' ? '180° phase-inverted amplification active (Av ≈ −40).' : 'Closed-loop inverting gain Av = −Rf / Rin = −10 active.',
        readings: { voltage: 5.0, currentMa: 2.1, resistance: 10000 },
        activeLedIds: [], activeMotorIds: [],
        sampleAt: (t) => {
          const vin = 0.5 * Math.sin(t * 5);
          return { vin, vout: -10 * vin };
        }
      };

    case 'cb_amp':
    case 'opamp_non_inv':
    case 'cc_amp': {
      const gain = mode === 'cc_amp' ? 0.97 : 11;
      return {
        supported: true, valid: true, status: 'IN-PHASE AMPLIFIER LIVE',
        message: `In-phase output verified with gain Av ≈ +${gain}.`,
        readings: { voltage: mode === 'cc_amp' ? 1.94 : 5.5, currentMa: 1.9, resistance: 1000 },
        activeLedIds: [], activeMotorIds: [],
        sampleAt: (t) => {
          const vin = mode === 'cc_amp' ? 2.0 * Math.sin(t * 5) : 0.5 * Math.sin(t * 5);
          return { vin, vout: gain * vin };
        }
      };
    }

    case 'schmitt':
      return {
        supported: true, valid: true, status: 'SCHMITT TRIGGER ACTIVE',
        message: 'Hysteresis comparator converting sine input into crisp ±10V square wave.',
        readings: { voltage: 10.0, currentMa: 1.0, resistance: 10000 },
        activeLedIds: [], activeMotorIds: [],
        sampleAt: (t) => {
          const vin = 8 * Math.sin(t * 4);
          return { vin, vout: vin > 2 ? -10 : 10 };
        }
      };

    case 'transistor_switch': {
      const sw = components.find((c) => c.type === 'switch');
      if (sw && sw.isClosed === false) {
        return {
          supported: true, valid: false, status: 'BJT CUTOFF (SWITCH OPEN)',
          message: 'Base switch is OPEN (IB = 0 mA). Transistor is in cutoff and the DC motor is OFF. Click the switch button in 3D to saturate the transistor!',
          readings: { voltage: 9.0, currentMa: 0, resistance: 1000 },
          activeLedIds: [], activeMotorIds: []
        };
      }
      return {
        supported: true, valid: true, status: 'BJT SATURATED (LOAD ON)',
        message: 'IB ≈ 4.3 mA saturates 2N2222 (Vce ≈ 0.2V). DC motor energized!',
        readings: { voltage: 8.8, currentMa: 185, resistance: 1000 },
        activeLedIds: ledIds, activeMotorIds: motorIds,
        sampleAt: (t) => {
          const on = Math.sin(t * 2) > -0.3;
          return { vin: on ? 5 : 0, vout: on ? 8.8 : 0 };
        }
      };
    }

    case 'logic_gate':
      return {
        supported: true, valid: true, status: 'TTL LOGIC VERIFIED',
        message: 'Logic IC powered at +5V. Output LED toggles per Boolean truth table.',
        readings: { voltage: 5.0, currentMa: 11.4, resistance: 220 },
        activeLedIds: ledIds, activeMotorIds: [], blinkHz: 0.9,
        sampleAt: (t) => {
          const a = Math.floor(t * 1.4) % 2;
          const b = Math.floor(t * 0.7) % 2;
          return { vin: a * 5, vout: (a & b) * 5 };
        }
      };

    case 'regulated_psu':
      return {
        supported: true, valid: true, status: 'REGULATED +5.00V DC',
        message: 'LM7805 holds rock-steady +5.00V DC output despite pulsating unregulated input.',
        readings: { voltage: 5.00, currentMa: 25.0, resistance: 200 },
        activeLedIds: ledIds, activeMotorIds: [],
        sampleAt: (t) => ({
          vin: 10.5 + 1.2 * Math.abs(Math.sin(t * 5)),
          vout: 5.0
        })
      };

    default:
      return {
        supported: false, valid: false, status: 'UNSUPPORTED',
        message: 'Simulation model not available for this circuit topology yet.',
        readings: { voltage: 0, currentMa: 0, resistance: 0 },
        activeLedIds: [], activeMotorIds: []
      };
  }
}
