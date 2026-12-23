/**
 * ElectroQuest — Complete Practical Electronics Experiments Library
 * All 20 requested ECE / EEE / Electrical Engineering experiments with:
 * Aim, Required Components, Theory, SVG Circuit Diagram, Pin Connections,
 * Step-by-Step Procedure, Observation Table, Expected Output, Calculations,
 * Result, Applications, Precautions, Chart.js Waveform Type, and 3D Lab Preset.
 */

const SCH = (inner, vb = '0 0 420 150') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" class="svg-diagram exp-schematic" fill="none" stroke="#00e5ff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

export const EXPERIMENT_CATEGORIES = [
  'All',
  'Basic Electronics',
  'Rectifiers & Power',
  'Diodes',
  'Amplifiers',
  'Timers & Oscillators',
  'Digital Logic',
  'Op-Amps',
  'Microcontrollers'
];

export const EXPERIMENTS_DATA = [
  {
    id: 'led-blink',
    number: 1,
    title: 'LED Blinking Experiment',
    category: 'Basic Electronics',
    difficulty: 'Beginner',
    duration: '15 min',
    thumbnail: 'assets/images/hero-lab.jpg',
    aim: 'To construct a current-limited LED circuit with a switch/pulse source and verify safe forward-bias illumination using Ohm’s law.',
    requiredComponents: ['5V DC Battery / Supply', '220Ω Carbon Film Resistor', '5mm LED (Cyan/Red)', 'Push Button Switch', 'Breadboard & Jumper Wires'],
    theory: 'An LED conducts in forward bias when the supply voltage exceeds its forward voltage drop (Vf ≈ 2.0 V for red, 3.0 V for cyan/blue). Without a series resistor, excessive current destroys the PN junction. The limiting resistor value is calculated as R = (Vs − Vf) / If.',
    circuitSvg: SCH(`
      <text x="20" y="78" fill="#fcd34d" stroke="none" font-size="11" font-family="monospace">+5V</text>
      <circle cx="58" cy="75" r="18"/><text x="58" y="79" fill="#00e5ff" stroke="none" font-size="10" font-family="monospace" text-anchor="middle">DC</text>
      <line x1="58" y1="57" x2="58" y2="38"/><line x1="58" y1="38" x2="112" y2="38"/>
      <circle cx="116" cy="38" r="4"/><circle cx="148" cy="38" r="4"/><line x1="118" y1="35" x2="146" y2="25"/>
      <text x="132" y="18" fill="#94a3b8" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">SW1</text>
      <line x1="152" y1="38" x2="195" y2="38"/>
      <polyline points="195,38 202,26 210,50 218,26 226,50 234,26 242,38"/>
      <text x="218" y="18" fill="#e2e8f0" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">R = 220Ω</text>
      <line x1="242" y1="38" x2="296" y2="38"/>
      <polygon points="296,24 296,52 324,38" fill="rgba(0,229,255,0.28)"/><line x1="324" y1="24" x2="324" y2="52"/>
      <path d="M312 20l10-10M318 10h4v4" stroke="#fcd34d" stroke-width="1.8"/>
      <text x="310" y="68" fill="#00e5ff" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">LED</text>
      <line x1="324" y1="38" x2="365" y2="38"/><line x1="365" y1="38" x2="365" y2="112"/>
      <line x1="365" y1="112" x2="58" y2="112"/><line x1="58" y1="112" x2="58" y2="93"/>
      <line x1="200" y1="112" x2="200" y2="128"/><line x1="186" y1="128" x2="214" y2="128"/><line x1="191" y1="134" x2="209" y2="134"/>
    `),
    pinConnections: [
      { from: 'Battery + (5V)', to: 'Switch Terminal 1', color: '#ef4444', note: 'Positive supply feed' },
      { from: 'Switch Terminal 2', to: 'Resistor (220Ω) Pin 1', color: '#f59e0b', note: 'Switched feed into limiter' },
      { from: 'Resistor (220Ω) Pin 2', to: 'LED Anode (+)', color: '#00e5ff', note: 'Current-limited anode' },
      { from: 'LED Cathode (−)', to: 'Battery − (GND)', color: '#3b82f6', note: 'Return path to ground' }
    ],
    procedure: [
      'Place the 5V DC supply, switch, 220Ω resistor, and LED on the virtual workbench.',
      'Connect Battery (+) to Switch Terminal 1 using a red jumper wire.',
      'Connect Switch Terminal 2 to one lead of the 220Ω resistor.',
      'Connect the other resistor lead to the LED Anode (longer lead).',
      'Connect the LED Cathode (flat side) back to Battery (−) GND.',
      'Click Run to start the simulation and verify current (~13.6 mA for red LED) and LED glow.'
    ],
    observationTable: {
      headers: ['Resistance (Ω)', 'Supply Vs (V)', 'LED Vf (V)', 'Measured If (mA)', 'LED State'],
      rows: [
        ['100 Ω', '5.0 V', '2.0 V', '30.0 mA', 'Very Bright (Near Max)'],
        ['220 Ω', '5.0 V', '2.0 V', '13.6 mA', 'Bright & Safe'],
        ['330 Ω', '5.0 V', '2.0 V', '9.1 mA', 'Normal Glow'],
        ['1000 Ω', '5.0 V', '2.0 V', '3.0 mA', 'Dim Glow']
      ]
    },
    expectedOutput: 'The LED illuminates steadily when the switch is closed and blinks smoothly in pulsed mode with safe forward current between 10–15 mA.',
    calculations: 'If = (Vs − Vf) / R = (5.0 V − 2.0 V) / 220 Ω = 13.64 mA. Power in resistor P = I²R = (0.01364)² × 220 = 40.9 mW (safe for 0.25 W resistor).',
    result: 'The current-limited LED circuit was assembled and verified successfully. Measured current closely matches theoretical Ohm’s law calculations.',
    applications: ['Status indicators', 'Emergency beacons', 'Optical signaling', 'Embedded debugging'],
    precautions: ['Never connect an LED directly to a 5V/9V supply without a series resistor.', 'Observe LED anode/cathode polarity carefully.'],
    waveformType: 'led_blink',
    labPreset: {
      simMode: 'led_blink',
      components: [
        { type: 'battery', id: 'bat1', x: -3.2, z: 0.4, label: '5V DC' },
        { type: 'switch', id: 'sw1', x: -1.4, z: -0.9, label: 'SW1' },
        { type: 'resistor', id: 'r1', x: 0.2, z: -0.9, label: '220Ω', value: 220 },
        { type: 'led', id: 'led1', x: 1.9, z: -0.2, label: 'LED1', color: '#00e5ff' }
      ],
      requiredConnections: [
        ['bat1:pos', 'sw1:a'],
        ['sw1:b', 'r1:a'],
        ['r1:b', 'led1:anode'],
        ['led1:cathode', 'bat1:neg']
      ]
    }
  },
  {
    id: 'half-wave-rectifier',
    number: 2,
    title: 'Half-Wave Rectifier',
    category: 'Rectifiers & Power',
    difficulty: 'Beginner',
    duration: '20 min',
    thumbnail: 'assets/images/comp-diode.jpg',
    aim: 'To study the conversion of AC voltage into pulsating DC using a single PN junction diode and measure ripple factor with and without a filter capacitor.',
    requiredComponents: ['AC Source (12Vrms, 50Hz)', '1N4007 Diode', '1kΩ Load Resistor', '470µF Filter Capacitor', 'Oscilloscope'],
    theory: 'During the positive half-cycle of the AC input, the diode is forward biased and conducts current through RL. During the negative half-cycle, it is reverse biased and blocks current, leaving only positive pulses. Vdc = Vm / π (ideal), Ripple Factor γ = 1.21 (without filter).',
    circuitSvg: SCH(`
      <circle cx="52" cy="75" r="22"/><path d="M40 75 Q46 60 52 75 T64 75" stroke="#fcd34d"/>
      <text x="52" y="110" fill="#fcd34d" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">12V AC</text>
      <line x1="52" y1="53" x2="52" y2="38"/><line x1="52" y1="38" x2="145" y2="38"/>
      <polygon points="145,24 145,52 175,38" fill="rgba(0,229,255,0.22)"/><line x1="175" y1="24" x2="175" y2="52"/>
      <text x="160" y="18" fill="#00e5ff" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">D1 (1N4007)</text>
      <line x1="175" y1="38" x2="310" y2="38"/>
      <line x1="250" y1="38" x2="250" y2="68"/><line x1="236" y1="68" x2="264" y2="68"/><line x1="236" y1="77" x2="264" y2="77"/><line x1="250" y1="77" x2="250" y2="112"/>
      <text x="272" y="76" fill="#94a3b8" stroke="none" font-size="9" font-family="monospace">C (opt)</text>
      <line x1="310" y1="38" x2="310" y2="56"/><polyline points="310,56 300,62 320,70 300,78 320,86 310,92"/><line x1="310" y1="92" x2="310" y2="112"/>
      <text x="336" y="76" fill="#e2e8f0" stroke="none" font-size="9" font-family="monospace">RL 1kΩ</text>
      <line x1="310" y1="112" x2="52" y2="112"/><line x1="52" y1="112" x2="52" y2="97"/>
    `),
    pinConnections: [
      { from: 'AC Source (+)', to: 'Diode D1 Anode', color: '#ef4444', note: 'Alternating input' },
      { from: 'Diode D1 Cathode', to: 'Load Resistor RL Pin 1', color: '#00e5ff', note: 'Rectified positive output' },
      { from: 'Load Resistor RL Pin 2', to: 'AC Source (GND)', color: '#3b82f6', note: 'Common return' }
    ],
    procedure: [
      'Place the AC source (simulated by battery/signal generator), 1N4007 diode, and 1kΩ load resistor.',
      'Connect the AC supply positive terminal to the diode anode.',
      'Connect the diode cathode to the load resistor RL.',
      'Connect the opposite end of RL back to ground/negative return.',
      'Run the simulation and observe the single-half-cycle waveform on the oscilloscope panel.'
    ],
    observationTable: {
      headers: ['Filter', 'Vm (V)', 'Vdc (V)', 'Vrms (V)', 'Ripple Factor γ'],
      rows: [
        ['No Filter', '16.97 V', '5.18 V', '8.14 V', '1.21'],
        ['470µF Cap', '16.27 V', '15.4 V', '15.6 V', '0.16']
      ]
    },
    expectedOutput: 'Output waveform shows only positive half-cycles (minus 0.7 V diode drop). Adding a capacitor smooths the pulses toward DC.',
    calculations: 'Vm = √2 × 12 = 16.97 V; Vm(out) = 16.97 − 0.7 = 16.27 V; Vdc = 16.27 / π = 5.18 V; η(max) = 40.6%.',
    result: 'Half-wave rectification was observed with the oscilloscope showing clipped negative half-cycles and expected DC average voltage.',
    applications: ['Battery trickle chargers', 'AM envelope demodulators', 'Low-cost indicator supplies'],
    precautions: ['Check diode cathode band polarity before powering on.', 'Do not exceed diode PIV rating.'],
    waveformType: 'half_wave',
    labPreset: {
      simMode: 'half_wave',
      components: [
        { type: 'battery', id: 'ac1', x: -2.8, z: 0.2, label: '12V AC' },
        { type: 'diode', id: 'd1', x: -0.6, z: -0.7, label: '1N4007' },
        { type: 'resistor', id: 'rl', x: 1.5, z: -0.7, label: 'RL 1kΩ', value: 1000 },
        { type: 'capacitor', id: 'c1', x: 1.5, z: 0.9, label: '470µF' }
      ],
      requiredConnections: [
        ['ac1:pos', 'd1:anode'],
        ['d1:cathode', 'rl:a'],
        ['rl:b', 'ac1:neg']
      ]
    }
  },
  {
    id: 'full-wave-rectifier',
    number: 3,
    title: 'Full-Wave Center-Tapped Rectifier',
    category: 'Rectifiers & Power',
    difficulty: 'Beginner',
    duration: '25 min',
    thumbnail: 'assets/images/comp-capacitor.jpg',
    aim: 'To construct a center-tapped full-wave rectifier using two diodes and verify doubled output ripple frequency (100 Hz) and higher efficiency.',
    requiredComponents: ['12-0-12V Center-Tapped Transformer', '2 × 1N4007 Diodes', '1kΩ Load Resistor', '470µF Capacitor', 'Oscilloscope'],
    theory: 'During the positive half-cycle, D1 conducts and D2 is reverse biased. During the negative half-cycle, D2 conducts and D1 is off. In both halves, current flows through RL in the same direction. Vdc = 2Vm / π, η(max) = 81.2%, γ = 0.482.',
    circuitSvg: SCH(`
      <text x="20" y="75" fill="#fcd34d" stroke="none" font-size="9" font-family="monospace">12-0-12V</text>
      <path d="M90 32 A8 8 0 0 0 90 48 A8 8 0 0 0 90 64 A8 8 0 0 0 90 80 A8 8 0 0 0 90 96"/>
      <line x1="90" y1="32" x2="155" y2="32"/><polygon points="155,20 155,44 182,32" fill="rgba(0,229,255,0.22)"/><line x1="182" y1="20" x2="182" y2="44"/>
      <text x="168" y="14" fill="#00e5ff" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">D1</text>
      <line x1="90" y1="96" x2="155" y2="96"/><polygon points="155,84 155,108 182,96" fill="rgba(0,229,255,0.22)"/><line x1="182" y1="84" x2="182" y2="108"/>
      <text x="168" y="122" fill="#00e5ff" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">D2</text>
      <line x1="182" y1="32" x2="232" y2="32"/><line x1="182" y1="96" x2="232" y2="96"/><line x1="232" y1="32" x2="232" y2="96"/>
      <line x1="232" y1="64" x2="310" y2="64"/>
      <polyline points="310,64 316,54 323,74 330,54 337,74 343,64"/>
      <line x1="343" y1="64" x2="365" y2="64"/><line x1="365" y1="64" x2="365" y2="130"/><line x1="365" y1="130" x2="120" y2="130"/><line x1="120" y1="130" x2="120" y2="64"/><line x1="120" y1="64" x2="90" y2="64"/>
      <text x="326" y="46" fill="#e2e8f0" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">RL</text>
    `),
    pinConnections: [
      { from: 'Supply (+)', to: 'D1 Anode', color: '#ef4444', note: 'Upper winding half' },
      { from: 'D1 Cathode', to: 'RL Pin 1', color: '#00e5ff', note: 'Joined rectifier output' },
      { from: 'D2 Cathode', to: 'RL Pin 1', color: '#00e5ff', note: 'Joined rectifier output' },
      { from: 'RL Pin 2', to: 'Supply (−)', color: '#3b82f6', note: 'Center-tap ground' }
    ],
    procedure: ['Place two 1N4007 diodes, load resistor RL, and source.', 'Join both diode cathodes together to feed RL.', 'Return the other side of RL to the center-tap ground.', 'Run simulation and inspect full-wave rectified pulses at 100 Hz.'],
    observationTable: {
      headers: ['Parameter', 'Half-Wave', 'Full-Wave'],
      rows: [
        ['Vdc (12Vrms)', '5.18 V', '10.36 V'],
        ['Ripple Freq.', '50 Hz', '100 Hz'],
        ['Max Efficiency', '40.6%', '81.2%'],
        ['Ripple Factor', '1.21', '0.482']
      ]
    },
    expectedOutput: 'Both positive and negative AC half-cycles appear as positive pulses across RL at twice the input frequency (100 Hz).',
    calculations: 'Vdc = 2 × (Vm − 0.7) / π = 2 × 16.27 / 3.1416 = 10.36 V.',
    result: 'Full-wave rectification doubled both average DC output and ripple frequency compared to half-wave rectification.',
    applications: ['Dual-rail analog power supplies', 'Audio amplifier power stages'],
    precautions: ['PIV rating of each diode must be ≥ 2Vm.'],
    waveformType: 'full_wave',
    labPreset: {
      simMode: 'full_wave',
      components: [
        { type: 'battery', id: 'ac1', x: -3.0, z: 0.1, label: '12-0-12 AC' },
        { type: 'diode', id: 'd1', x: -0.9, z: -0.9, label: 'D1 1N4007' },
        { type: 'diode', id: 'd2', x: -0.9, z: 0.9, label: 'D2 1N4007' },
        { type: 'resistor', id: 'rl', x: 1.4, z: 0, label: 'RL 1kΩ', value: 1000 }
      ],
      requiredConnections: [
        ['ac1:pos', 'd1:anode'],
        ['d1:cathode', 'rl:a'],
        ['d2:cathode', 'rl:a'],
        ['rl:b', 'ac1:neg']
      ]
    }
  },
  {
    id: 'bridge-rectifier',
    number: 4,
    title: 'Bridge Rectifier',
    category: 'Rectifiers & Power',
    difficulty: 'Beginner',
    duration: '25 min',
    thumbnail: 'assets/images/comp-diode.jpg',
    aim: 'To assemble a 4-diode full-wave bridge rectifier without needing a center-tapped transformer and analyze filtered DC regulation.',
    requiredComponents: ['12V AC Source', '4 × 1N4007 Diodes', '1kΩ Load Resistor', '470µF Filter Capacitor'],
    theory: 'Two diagonally opposite diodes conduct in each AC half-cycle, routing unidirectional current through RL. Unlike center-tap rectifiers, two diode drops occur (2 × 0.7 V = 1.4 V), and each diode needs only half the PIV (Vm).',
    circuitSvg: SCH(`
      <polygon points="180,22 250,75 180,128 110,75" fill="rgba(0,229,255,0.06)"/>
      <text x="180" y="79" fill="#94a3b8" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">BRIDGE (4×1N4007)</text>
      <line x1="40" y1="75" x2="110" y2="75"/><text x="20" y="78" fill="#fcd34d" stroke="none" font-size="9" font-family="monospace">AC</text>
      <line x1="250" y1="75" x2="325" y2="75"/><polyline points="325,75 332,65 339,85 346,65 353,85 360,75"/>
      <text x="342" y="54" fill="#e2e8f0" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">RL</text>
      <line x1="180" y1="22" x2="380" y2="22"/><line x1="380" y1="22" x2="380" y2="75"/><line x1="380" y1="75" x2="360" y2="75"/>
      <text x="275" y="15" fill="#10b981" stroke="none" font-size="9" font-family="monospace">+ DC OUT</text>
      <line x1="180" y1="128" x2="320" y2="128"/><text x="255" y="142" fill="#3b82f6" stroke="none" font-size="9" font-family="monospace">− GND</text>
    `),
    pinConnections: [
      { from: 'AC (+)', to: 'D1 Anode', color: '#f59e0b', note: 'Bridge AC input node' },
      { from: 'D1 Cathode', to: 'RL Pin 1 (+DC)', color: '#ef4444', note: 'Positive DC rail' },
      { from: 'D2 Cathode', to: 'RL Pin 1 (+DC)', color: '#ef4444', note: 'Positive DC rail' },
      { from: 'RL Pin 2', to: 'Supply (−)', color: '#3b82f6', note: 'Negative DC return' }
    ],
    procedure: ['Wire the four diodes in a diamond bridge orientation.', 'Connect AC across the left/right vertices.', 'Connect RL (and optional filter cap) across the top/bottom DC vertices.', 'Run simulation and compare peak drop (1.4 V) with full-wave center tap.'],
    observationTable: {
      headers: ['Input (Vrms)', 'Peak Vm', '2×Vf Drop', 'Vdc Unfiltered', 'Vdc Filtered'],
      rows: [['12 V AC', '16.97 V', '1.40 V', '9.91 V', '14.8 V']]
    },
    expectedOutput: 'Full-wave 100 Hz pulsating DC with peak voltage ≈ Vm − 1.4 V; smooth near-flat DC with 470µF capacitor.',
    calculations: 'Vdc = 2 × (16.97 − 1.4) / π = 9.91 V.',
    result: 'The bridge rectifier delivered efficient full-wave DC without requiring a center-tapped transformer.',
    applications: ['Almost all laptop/phone AC-DC adapters', 'Lab bench power supplies'],
    precautions: ['Orient all four cathode bands correctly to prevent AC dead-short.'],
    waveformType: 'bridge',
    labPreset: {
      simMode: 'bridge',
      components: [
        { type: 'battery', id: 'ac1', x: -3.1, z: 0, label: '12V AC' },
        { type: 'diode', id: 'd1', x: -1.1, z: -0.9, label: 'D1' },
        { type: 'diode', id: 'd2', x: -1.1, z: 0.9, label: 'D2' },
        { type: 'capacitor', id: 'c1', x: 0.9, z: 0.8, label: '470µF' },
        { type: 'resistor', id: 'rl', x: 2.0, z: -0.3, label: 'RL 1kΩ', value: 1000 }
      ],
      requiredConnections: [
        ['ac1:pos', 'd1:anode'],
        ['d1:cathode', 'rl:a'],
        ['d2:cathode', 'rl:a'],
        ['rl:b', 'ac1:neg']
      ]
    }
  },
  {
    id: 'zener-char',
    number: 5,
    title: 'Zener Diode Characteristics',
    category: 'Diodes',
    difficulty: 'Beginner',
    duration: '20 min',
    thumbnail: 'assets/images/comp-diode.jpg',
    aim: 'To plot the forward and reverse V-I characteristics of a 5.1V Zener diode and determine its breakdown voltage Vz.',
    requiredComponents: ['Variable DC Supply (0–12V)', '1N4733A (5.1V Zener Diode)', '470Ω Series Resistor', 'Digital Multimeter'],
    theory: 'In forward bias, a Zener behaves like a standard silicon diode (knee ≈ 0.7 V). In reverse bias, negligible leakage flows until reverse voltage reaches the Zener breakdown voltage Vz (5.1 V), where current rises sharply while voltage remains clamped.',
    circuitSvg: SCH(`
      <text x="18" y="75" fill="#38bdf8" stroke="none" font-size="9" font-family="monospace">0-12V</text>
      <line x1="58" y1="36" x2="145" y2="36"/><polyline points="145,36 152,26 160,46 168,26 176,46 184,36"/><line x1="184" y1="36" x2="290" y2="36"/>
      <text x="164" y="18" fill="#e2e8f0" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">Rs 470Ω</text>
      <line x1="250" y1="36" x2="250" y2="56"/><polygon points="236,86 264,86 250,56" fill="rgba(0,229,255,0.22)"/><polyline points="234,56 266,56"/><line x1="250" y1="86" x2="250" y2="112"/>
      <text x="278" y="76" fill="#00e5ff" stroke="none" font-size="9" font-family="monospace">Vz=5.1V</text>
      <line x1="58" y1="112" x2="290" y2="112"/><line x1="58" y1="36" x2="58" y2="112"/>
    `),
    pinConnections: [
      { from: 'Supply (+)', to: 'Series Resistor Rs Pin 1', color: '#ef4444', note: 'Input current limit' },
      { from: 'Rs Pin 2', to: 'Zener Cathode', color: '#00e5ff', note: 'Reverse-bias regulated node' },
      { from: 'Zener Anode', to: 'Supply (−)', color: '#3b82f6', note: 'Ground reference' }
    ],
    procedure: ['Connect the Zener diode in reverse bias across the regulated node.', 'Place a 470Ω resistor in series to limit breakdown current.', 'Sweep input voltage from 0 V to 12 V.', 'Record Zener voltage Vz and current Iz to verify clamping at 5.1 V.'],
    observationTable: {
      headers: ['Vin (V)', 'Vz (V)', 'Iz (mA)'],
      rows: [['2.0 V', '2.00 V', '0.01 mA'], ['4.5 V', '4.49 V', '0.05 mA'], ['6.0 V', '5.08 V', '1.96 mA'], ['9.0 V', '5.10 V', '8.30 mA'], ['12.0 V', '5.12 V', '14.6 mA']]
    },
    expectedOutput: 'Sharp reverse breakdown knee at Vz ≈ 5.1 V; output remains nearly flat even as Vin climbs to 12 V.',
    calculations: 'Iz = (Vin − Vz) / Rs = (12 − 5.1) / 470 = 14.68 mA.',
    result: 'The Zener diode successfully clamped reverse voltage near 5.1 V above the breakdown threshold.',
    applications: ['Shunt voltage regulators', 'ESD/surge clamps', 'Reference voltages'],
    precautions: ['Always include a series limiting resistor to prevent thermal runaway.'],
    waveformType: 'zener_iv',
    labPreset: {
      simMode: 'zener',
      components: [
        { type: 'battery', id: 'bat1', x: -2.8, z: 0.2, label: '12V DC' },
        { type: 'resistor', id: 'rs', x: -0.6, z: -0.8, label: '470Ω', value: 470 },
        { type: 'diode', id: 'dz', x: 1.5, z: -0.1, label: 'Zener 5.1V' }
      ],
      requiredConnections: [
        ['bat1:pos', 'rs:a'],
        ['rs:b', 'dz:cathode'],
        ['dz:anode', 'bat1:neg']
      ]
    }
  },
  {
    id: 'pn-diode-char',
    number: 6,
    title: 'PN Junction Diode Characteristics',
    category: 'Diodes',
    difficulty: 'Beginner',
    duration: '20 min',
    thumbnail: 'assets/images/comp-diode.jpg',
    aim: 'To obtain the forward-bias V-I characteristic curve of a silicon PN junction diode (1N4007) and determine cut-in voltage (Vγ).',
    requiredComponents: ['Variable DC Supply (0–5V)', '1N4007 Diode', '330Ω Series Resistor', 'Multimeter'],
    theory: 'Current follows Shockley’s diode equation: I = Is (e^(V / nVt) − 1). Current rises exponentially above the silicon barrier potential of ~0.6–0.7 V.',
    circuitSvg: SCH(`
      <text x="18" y="75" fill="#38bdf8" stroke="none" font-size="9" font-family="monospace">0-5V</text>
      <line x1="58" y1="38" x2="128" y2="38"/><polyline points="128,38 136,28 144,48 152,28 160,48 168,38"/>
      <line x1="168" y1="38" x2="236" y2="38"/><polygon points="236,24 236,52 266,38" fill="rgba(0,229,255,0.22)"/><line x1="266" y1="24" x2="266" y2="52"/>
      <line x1="266" y1="38" x2="320" y2="38"/><line x1="320" y1="38" x2="320" y2="112"/><line x1="320" y1="112" x2="58" y2="112"/><line x1="58" y1="112" x2="58" y2="38"/>
      <text x="251" y="18" fill="#00e5ff" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">1N4007</text>
    `),
    pinConnections: [
      { from: 'Supply (+)', to: '330Ω Resistor', color: '#ef4444', note: 'Current limiter' },
      { from: 'Resistor', to: 'Diode Anode', color: '#00e5ff', note: 'Forward bias' },
      { from: 'Diode Cathode', to: 'Supply (−)', color: '#3b82f6', note: 'Return path' }
    ],
    procedure: ['Wire the silicon diode in forward bias with a 330Ω resistor.', 'Increase voltage gradually and observe exponential current rise above 0.6 V.', 'Measure knee voltage from the V-I curve.'],
    observationTable: {
      headers: ['Vd (V)', '0.2 V', '0.5 V', '0.65 V', '0.72 V', '0.78 V'],
      rows: [['Id (mA)', '0.00', '0.12', '2.10', '9.80', '18.5']]
    },
    expectedOutput: 'Exponential current increase beyond the cut-in knee voltage of ~0.68–0.70 V.',
    calculations: 'Static resistance Rf = Vd / Id = 0.72 / 0.0098 = 73.5 Ω.',
    result: 'Forward cut-in voltage of the silicon PN junction diode was found to be approximately 0.7 V.',
    applications: ['Rectification', 'Demodulation', 'Signal clipping'],
    precautions: ['Do not exceed maximum forward current rating.'],
    waveformType: 'pn_iv',
    labPreset: {
      simMode: 'pn_diode',
      components: [
        { type: 'battery', id: 'bat1', x: -2.8, z: 0.2, label: '5V DC' },
        { type: 'resistor', id: 'r1', x: -0.6, z: -0.7, label: '330Ω', value: 330 },
        { type: 'diode', id: 'd1', x: 1.5, z: -0.2, label: '1N4007' }
      ],
      requiredConnections: [
        ['bat1:pos', 'r1:a'],
        ['r1:b', 'd1:anode'],
        ['d1:cathode', 'bat1:neg']
      ]
    }
  },
  {
    id: 'ce-amplifier',
    number: 7,
    title: 'Common Emitter (CE) Amplifier',
    category: 'Amplifiers',
    difficulty: 'Intermediate',
    duration: '35 min',
    thumbnail: 'assets/images/comp-resistor.jpg',
    aim: 'To design a voltage-divider biased BJT Common Emitter amplifier and measure its voltage gain (Av) and 180° phase inversion.',
    requiredComponents: ['BC547 / 2N2222 NPN BJT', 'Bias Resistors (R1, R2, Rc, Re)', 'Coupling Capacitors (10µF)', '12V DC Supply'],
    theory: 'In the CE configuration, the emitter is common to input and output. It provides high voltage gain (Av ≈ −Rc / re) and high current gain with a 180° phase inversion between input and output.',
    circuitSvg: SCH(`
      <text x="200" y="14" fill="#38bdf8" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">+12V Vcc</text>
      <line x1="160" y1="20" x2="245" y2="20"/>
      <line x1="220" y1="20" x2="220" y2="56"/><text x="234" y="42" fill="#e2e8f0" stroke="none" font-size="8" font-family="monospace">Rc</text>
      <line x1="190" y1="54" x2="190" y2="90"/><line x1="190" y1="62" x2="220" y2="48"/><line x1="190" y1="82" x2="220" y2="96"/>
      <line x1="220" y1="96" x2="220" y2="128"/><text x="234" y="114" fill="#e2e8f0" stroke="none" font-size="8" font-family="monospace">Re</text>
      <line x1="120" y1="72" x2="190" y2="72"/><text x="72" y="75" fill="#fcd34d" stroke="none" font-size="9" font-family="monospace">Vin →</text>
      <line x1="220" y1="48" x2="310" y2="48"/><text x="316" y="51" fill="#00e5ff" stroke="none" font-size="9" font-family="monospace">Vout (180° inv)</text>
    `),
    pinConnections: [
      { from: 'Vcc (+12V)', to: 'Rc Pin 1', color: '#ef4444', note: 'Collector load supply' },
      { from: 'Rc Pin 2', to: 'BJT Collector', color: '#f59e0b', note: 'Amplified output node' },
      { from: 'Input Resistor', to: 'BJT Base', color: '#00e5ff', note: 'AC signal + bias' },
      { from: 'BJT Emitter', to: 'GND', color: '#3b82f6', note: 'Common reference' }
    ],
    procedure: ['Place the NPN transistor and biasing resistors.', 'Connect Vcc to Rc and Rc to Collector.', 'Feed signal into Base through coupling resistor/capacitor.', 'Run simulation to observe amplified, inverted AC output.'],
    observationTable: {
      headers: ['Freq (Hz)', 'Vin (mVpp)', 'Vout (Vpp)', 'Gain (Av)', 'Phase Shift'],
      rows: [['100 Hz', '50 mV', '2.1 V', '42', '180°'], ['1 kHz', '50 mV', '3.4 V', '68', '180°'], ['10 kHz', '50 mV', '3.3 V', '66', '180°']]
    },
    expectedOutput: 'Strong sinusoidal amplification (Av ≈ 40–80) with exact 180° phase shift.',
    calculations: 'Av = −Rc / (re + Re_unbypassed). For Ic = 2 mA, re ≈ 25mV/2mA = 12.5 Ω.',
    result: 'The Common Emitter amplifier produced high voltage gain and confirmed 180° phase inversion.',
    applications: ['Audio preamplifiers', 'Small-signal voltage gain stages'],
    precautions: ['Verify Q-point sits near Vcc/2 to prevent clipping.'],
    waveformType: 'ce_amp',
    labPreset: {
      simMode: 'ce_amp',
      components: [
        { type: 'battery', id: 'vcc', x: -3.0, z: 0.2, label: '12V DC' },
        { type: 'resistor', id: 'rb', x: -1.1, z: -0.9, label: 'Rb 47kΩ', value: 47000 },
        { type: 'transistor', id: 'q1', x: 0.3, z: 0, label: 'BC547' },
        { type: 'resistor', id: 'rc', x: 1.7, z: -0.8, label: 'Rc 2.2kΩ', value: 2200 }
      ],
      requiredConnections: [
        ['vcc:pos', 'rc:a'],
        ['rc:b', 'q1:collector'],
        ['vcc:pos', 'rb:a'],
        ['rb:b', 'q1:base'],
        ['q1:emitter', 'vcc:neg']
      ]
    }
  },
  {
    id: 'cb-amplifier',
    number: 8,
    title: 'Common Base (CB) Amplifier',
    category: 'Amplifiers',
    difficulty: 'Intermediate',
    duration: '30 min',
    thumbnail: 'assets/images/comp-resistor.jpg',
    aim: 'To study the Common Base BJT amplifier and verify in-phase high voltage gain with unity current gain (α ≈ 0.99).',
    requiredComponents: ['BC547 NPN BJT', 'Bias Resistors', 'Coupling Capacitors', '12V DC Supply'],
    theory: 'In the CB configuration, the base is AC-grounded, input is applied at the emitter, and output is taken from the collector. It exhibits low input impedance, high output impedance, zero phase shift, and excellent high-frequency bandwidth.',
    circuitSvg: SCH(`<rect x="120" y="25" width="180" height="100" rx="8" fill="rgba(0,229,255,0.06)"/><text x="210" y="65" fill="#00e5ff" stroke="none" font-size="11" font-family="monospace" text-anchor="middle">CB AMPLIFIER</text><text x="210" y="88" fill="#94a3b8" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">In: Emitter | Out: Collector | Base: GND</text>`),
    pinConnections: [
      { from: 'Supply (+)', to: 'Rc → Collector', color: '#ef4444', note: 'Output stage' },
      { from: 'Signal', to: 'Emitter', color: '#fcd34d', note: 'Low-Z input' },
      { from: 'Base', to: 'GND (AC bypass)', color: '#3b82f6', note: 'Common base' }
    ],
    procedure: ['Bias the transistor in active mode.', 'Ground the base terminal for AC signals.', 'Inject input at emitter and measure in-phase output at collector.'],
    observationTable: {
      headers: ['Vin (mVpp)', 'Vout (Vpp)', 'Av', 'Phase Shift'],
      rows: [['40 mV', '2.2 V', '55', '0° (In-phase)']]
    },
    expectedOutput: 'Amplified output signal in-phase (0°) with the input across a wide bandwidth.',
    calculations: 'α = IC / IE ≈ β / (β + 1) ≈ 0.99; Av ≈ +Rc / re.',
    result: 'The Common Base amplifier verified high voltage gain with no phase inversion.',
    applications: ['RF front-end amplifiers', 'Cascode stages', 'Impedance matching (low → high)'],
    precautions: ['Keep base bypass capacitor close to the transistor pin.'],
    waveformType: 'cb_amp',
    labPreset: {
      simMode: 'cb_amp',
      components: [
        { type: 'battery', id: 'vcc', x: -2.8, z: 0.2, label: '12V DC' },
        { type: 'transistor', id: 'q1', x: 0, z: 0, label: 'BC547' },
        { type: 'resistor', id: 'rc', x: 1.7, z: -0.7, label: 'Rc 2.2kΩ', value: 2200 }
      ],
      requiredConnections: [['vcc:pos', 'rc:a'], ['rc:b', 'q1:collector'], ['q1:emitter', 'vcc:neg']]
    }
  },
  {
    id: 'cc-amplifier',
    number: 9,
    title: 'Common Collector (Emitter Follower)',
    category: 'Amplifiers',
    difficulty: 'Intermediate',
    duration: '25 min',
    thumbnail: 'assets/images/comp-resistor.jpg',
    aim: 'To verify unity voltage gain (Av ≈ 1), zero phase shift, and high current buffering of the Emitter Follower configuration.',
    requiredComponents: ['BC547 NPN BJT', 'Bias Resistors', 'Emitter Resistor Re (1kΩ)', '12V DC Supply'],
    theory: 'The output voltage at the emitter closely tracks the base input voltage (Ve = Vb − 0.7 V), giving Av ≈ 1 with very high input impedance and low output impedance—ideal as a voltage buffer.',
    circuitSvg: SCH(`<rect x="120" y="25" width="180" height="100" rx="8" fill="rgba(16,185,129,0.06)"/><text x="210" y="65" fill="#6ee7b7" stroke="none" font-size="11" font-family="monospace" text-anchor="middle">EMITTER FOLLOWER</text><text x="210" y="88" fill="#94a3b8" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">Av ≈ 1 · High Zin · Low Zout</text>`),
    pinConnections: [
      { from: 'Vcc (+12V)', to: 'Collector', color: '#ef4444', note: 'Direct collector tie' },
      { from: 'Input', to: 'Base', color: '#fcd34d', note: 'High-Z input' },
      { from: 'Emitter', to: 'Re → GND', color: '#00e5ff', note: 'Buffered output' }
    ],
    procedure: ['Connect collector directly to +12V.', 'Apply input signal to the base.', 'Measure output across emitter resistor Re and compare amplitude with input.'],
    observationTable: {
      headers: ['Vin (Vpp)', 'Vout (Vpp)', 'Voltage Gain Av', 'Phase'],
      rows: [['2.00 V', '1.94 V', '0.97', '0°']]
    },
    expectedOutput: 'Output voltage matches input amplitude (Av ≈ 0.97) in phase while delivering significantly higher load current.',
    calculations: 'Av = Re / (re + Re) ≈ 1; Current gain Ai ≈ β + 1.',
    result: 'The Emitter Follower acted as an effective unity-gain impedance buffer.',
    applications: ['Impedance matching buffers', 'Power supply pass stages'],
    precautions: ['Do not omit emitter load resistor Re.'],
    waveformType: 'cc_amp',
    labPreset: {
      simMode: 'cc_amp',
      components: [
        { type: 'battery', id: 'vcc', x: -2.8, z: 0.2, label: '12V DC' },
        { type: 'transistor', id: 'q1', x: 0, z: 0, label: 'BC547' },
        { type: 'resistor', id: 're', x: 1.6, z: 0.4, label: 'Re 1kΩ', value: 1000 }
      ],
      requiredConnections: [['vcc:pos', 'q1:collector'], ['q1:emitter', 're:a'], ['re:b', 'vcc:neg']]
    }
  },
  {
    id: 'timer-555-blink',
    number: 10,
    title: '555 Timer Astable LED Blinker',
    category: 'Timers & Oscillators',
    difficulty: 'Intermediate',
    duration: '30 min',
    thumbnail: 'assets/images/hero-lab.jpg',
    aim: 'To configure the NE555 IC in astable multivibrator mode and verify square-wave LED blinking frequency and duty cycle.',
    requiredComponents: ['NE555 Timer IC (DIP-8)', 'R1 = 1kΩ, R2 = 10kΩ', 'C1 = 47µF', '220Ω + LED', '5V/9V Battery'],
    theory: 'The capacitor charges through (R1 + R2) to 2/3 Vcc and discharges through R2 to 1/3 Vcc. Output toggles continuously at f = 1.44 / ((R1 + 2R2) × C).',
    circuitSvg: SCH(`
      <rect x="155" y="28" width="110" height="90" rx="6" fill="rgba(0,229,255,0.12)"/>
      <text x="210" y="76" fill="#00e5ff" stroke="none" font-size="14" font-family="monospace" font-weight="bold" text-anchor="middle">NE555</text>
      <line x1="70" y1="45" x2="155" y2="45"/><text x="36" y="49" fill="#94a3b8" stroke="none" font-size="8" font-family="monospace">TRIG/THR</text>
      <line x1="265" y1="73" x2="320" y2="73"/><polygon points="320,62 320,84 342,73" fill="rgba(0,229,255,0.28)"/><line x1="342" y1="62" x2="342" y2="84"/><line x1="342" y1="73" x2="375" y2="73"/>
      <text x="331" y="54" fill="#fcd34d" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">OUT(3)</text>
      <text x="210" y="138" fill="#94a3b8" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">f = 1.44 / ((R1 + 2·R2)·C)</text>
    `),
    pinConnections: [
      { from: 'Battery (+)', to: 'NE555 Pin 8 (VCC)', color: '#ef4444', note: 'Supply power' },
      { from: 'NE555 Pin 3 (OUT)', to: 'LED Anode (+)', color: '#00e5ff', note: 'Square wave output' },
      { from: 'LED Cathode (−)', to: 'Battery (−)', color: '#3b82f6', note: 'Ground return' },
      { from: 'NE555 Pin 1 (GND)', to: 'Battery (−)', color: '#3b82f6', note: 'IC ground' }
    ],
    procedure: ['Mount the NE555 timer IC, capacitor, resistor, and LED on the breadboard workbench.', 'Connect VCC (Pin 8) to Battery (+) and GND (Pin 1) to Battery (−).', 'Connect Output (Pin 3) through the LED to Ground.', 'Run simulation to observe rhythmic square-wave blinking and waveform graph.'],
    observationTable: {
      headers: ['R1', 'R2', 'C1', 'Theoretical f', 'Duty Cycle'],
      rows: [['1 kΩ', '10 kΩ', '47 µF', '1.46 Hz', '52.4%'], ['1 kΩ', '4.7 kΩ', '47 µF', '2.95 Hz', '54.8%']]
    },
    expectedOutput: 'Continuous square-wave oscillation between 0 V and Vcc causing the LED to blink rhythmically at ~1.46 Hz.',
    calculations: 'f = 1.44 / ((1000 + 2×10000) × 47×10⁻⁶) = 1.46 Hz; Duty = (1 + 10) / (1 + 20) = 52.4%.',
    result: 'The 555 timer astable oscillator produced a stable square wave blinking the LED as calculated.',
    applications: ['Clock generators', 'Flashing warning lights', 'PWM servo drivers', 'Square-wave buzzers'],
    precautions: ['Connect Pin 4 (RESET) to VCC to prevent accidental reset.'],
    waveformType: 'timer_555',
    labPreset: {
      simMode: 'timer_555',
      components: [
        { type: 'battery', id: 'bat1', x: -3.1, z: 0.2, label: '9V DC' },
        { type: 'ic', id: 'ic555', x: -0.6, z: -0.2, label: 'NE555' },
        { type: 'resistor', id: 'r1', x: 0.8, z: -1.1, label: '10kΩ', value: 10000 },
        { type: 'capacitor', id: 'c1', x: -0.6, z: 1.2, label: '47µF' },
        { type: 'led', id: 'led1', x: 2.0, z: 0.1, label: 'OUT LED', color: '#00e5ff' }
      ],
      requiredConnections: [
        ['bat1:pos', 'ic555:vcc'],
        ['ic555:gnd', 'bat1:neg'],
        ['ic555:out', 'led1:anode'],
        ['led1:cathode', 'bat1:neg']
      ]
    }
  },
  {
    id: 'logic-gates',
    number: 11,
    title: 'Logic Gate Truth Table Verification',
    category: 'Digital Logic',
    difficulty: 'Beginner',
    duration: '25 min',
    thumbnail: 'assets/images/comp-capacitor.jpg',
    aim: 'To verify the Boolean truth tables of AND, OR, NOT, NAND, NOR, and XOR logic gates.',
    requiredComponents: ['74xx Logic Gate ICs', '5V DC Supply', 'Input Switches', 'Output LEDs'],
    theory: 'Digital logic gates implement Boolean algebra functions using binary voltage levels (LOW = 0 V, HIGH = 5 V). NAND and NOR are universal gates capable of implementing any logic circuit.',
    circuitSvg: SCH(`
      <line x1="50" y1="50" x2="140" y2="50"/><line x1="50" y1="90" x2="140" y2="90"/>
      <path d="M140 35h40a35 35 0 0 1 0 70h-40z" fill="rgba(0,229,255,0.16)"/>
      <text x="172" y="75" fill="#00e5ff" stroke="none" font-size="12" font-family="monospace" text-anchor="middle">AND</text>
      <line x1="215" y1="70" x2="310" y2="70"/><circle cx="322" cy="70" r="10" fill="rgba(16,185,129,0.28)"/>
      <text x="38" y="54" fill="#fcd34d" stroke="none" font-size="10" font-family="monospace">A</text>
      <text x="38" y="94" fill="#fcd34d" stroke="none" font-size="10" font-family="monospace">B</text>
      <text x="355" y="74" fill="#6ee7b7" stroke="none" font-size="10" font-family="monospace">Y=A·B</text>
    `),
    pinConnections: [
      { from: 'Vcc (+5V)', to: 'IC Pin 14 (VCC)', color: '#ef4444', note: 'TTL power' },
      { from: 'IC Output', to: 'LED Anode', color: '#00e5ff', note: 'Logic state display' },
      { from: 'IC Pin 7 (GND)', to: 'GND', color: '#3b82f6', note: 'Ground' }
    ],
    procedure: ['Power the 74xx IC with regulated +5V.', 'Toggle inputs A and B through all 4 combinations: 00, 01, 10, 11.', 'Record output LED state and compare with Boolean equations.'],
    observationTable: {
      headers: ['A', 'B', 'AND', 'OR', 'NAND', 'NOR', 'XOR'],
      rows: [['0', '0', '0', '0', '1', '1', '0'], ['0', '1', '0', '1', '1', '0', '1'], ['1', '0', '0', '1', '1', '0', '1'], ['1', '1', '1', '1', '0', '0', '0']]
    },
    expectedOutput: 'Output states match exact Boolean truth tables for every input combination.',
    calculations: 'AND: Y=A·B | OR: Y=A+B | XOR: Y=A⊕B.',
    result: 'All fundamental digital logic gates were verified against their theoretical truth tables.',
    applications: ['ALUs', 'Control systems', 'Digital memory & decoders'],
    precautions: ['Never exceed +5.5 V on TTL 74xx ICs.'],
    waveformType: 'logic_square',
    labPreset: {
      simMode: 'logic_gate',
      components: [
        { type: 'battery', id: 'bat1', x: -3.0, z: 0.2, label: '5V DC' },
        { type: 'ic', id: 'ic7408', x: -0.5, z: -0.1, label: '7408 AND' },
        { type: 'led', id: 'led1', x: 1.8, z: -0.1, label: 'OUT', color: '#10b981' }
      ],
      requiredConnections: [['bat1:pos', 'ic7408:vcc'], ['ic7408:gnd', 'bat1:neg'], ['ic7408:out', 'led1:anode'], ['led1:cathode', 'bat1:neg']]
    }
  },
  {
    id: 'half-adder',
    number: 12,
    title: 'Half Adder Circuit',
    category: 'Digital Logic',
    difficulty: 'Beginner',
    duration: '20 min',
    thumbnail: 'assets/images/comp-inductor.jpg',
    aim: 'To design and verify a 1-bit Half Adder using an XOR gate (Sum) and an AND gate (Carry).',
    requiredComponents: ['7486 XOR IC', '7408 AND IC', '2 Input Switches', '2 LEDs', '5V Supply'],
    theory: 'A Half Adder adds two single-bit binary digits A and B producing Sum = A ⊕ B and Carry = A · B.',
    circuitSvg: SCH(`<rect x="115" y="26" width="190" height="96" rx="8" fill="rgba(0,229,255,0.08)"/><text x="210" y="64" fill="#00e5ff" stroke="none" font-size="12" font-family="monospace" text-anchor="middle">HALF ADDER</text><text x="210" y="90" fill="#94a3b8" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">S = A ⊕ B  |  C = A · B</text>`),
    pinConnections: [
      { from: '5V Supply', to: 'Logic IC VCC', color: '#ef4444', note: 'Power' },
      { from: 'XOR Output', to: 'Sum LED', color: '#00e5ff', note: 'Sum bit' },
      { from: 'AND Output', to: 'Carry LED', color: '#10b981', note: 'Carry bit' }
    ],
    procedure: ['Wire inputs A and B to both XOR and AND gates.', 'Connect outputs to Sum and Carry LEDs.', 'Verify all 4 binary addition states.'],
    observationTable: {
      headers: ['A', 'B', 'Sum (S)', 'Carry (C)'],
      rows: [['0', '0', '0', '0'], ['0', '1', '1', '0'], ['1', '0', '1', '0'], ['1', '1', '0', '1']]
    },
    expectedOutput: '1 + 1 produces Sum = 0, Carry = 1 (binary 10).',
    calculations: 'S = A′B + AB′ = A ⊕ B; C = A·B.',
    result: 'The Half Adder correctly computed Sum and Carry for all binary input pairs.',
    applications: ['Building block for Full Adders and ALUs'],
    precautions: ['Keep unused IC inputs tied to GND or VCC.'],
    waveformType: 'logic_square',
    labPreset: {
      simMode: 'logic_gate',
      components: [
        { type: 'battery', id: 'bat1', x: -3.0, z: 0.2, label: '5V DC' },
        { type: 'ic', id: 'ic_ha', x: -0.4, z: -0.1, label: 'HALF ADDER' },
        { type: 'led', id: 'led1', x: 1.9, z: -0.1, label: 'SUM', color: '#00e5ff' }
      ],
      requiredConnections: [['bat1:pos', 'ic_ha:vcc'], ['ic_ha:gnd', 'bat1:neg'], ['ic_ha:out', 'led1:anode'], ['led1:cathode', 'bat1:neg']]
    }
  },
  {
    id: 'full-adder',
    number: 13,
    title: 'Full Adder Circuit',
    category: 'Digital Logic',
    difficulty: 'Intermediate',
    duration: '30 min',
    thumbnail: 'assets/images/comp-inductor.jpg',
    aim: 'To construct a Full Adder using two Half Adders and an OR gate to add three bits (A, B, Cin).',
    requiredComponents: ['7486 XOR IC', '7408 AND IC', '7432 OR IC', '5V Supply', 'LEDs'],
    theory: 'A Full Adder adds A, B, and carry-in Cin: Sum = A ⊕ B ⊕ Cin; Cout = AB + Cin(A ⊕ B).',
    circuitSvg: SCH(`<rect x="110" y="26" width="200" height="96" rx="8" fill="rgba(59,130,246,0.1)"/><text x="210" y="64" fill="#93c5fd" stroke="none" font-size="12" font-family="monospace" text-anchor="middle">FULL ADDER</text><text x="210" y="90" fill="#94a3b8" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">S = A⊕B⊕Cin | Cout = AB+Cin(A⊕B)</text>`),
    pinConnections: [
      { from: '5V', to: 'IC VCC', color: '#ef4444', note: 'Supply' },
      { from: 'IC OUT', to: 'LED Anode', color: '#00e5ff', note: 'Sum output' },
      { from: 'GND', to: 'Battery −', color: '#3b82f6', note: 'Common ground' }
    ],
    procedure: ['Cascade two Half Adders and OR their carry outputs.', 'Test all 8 combinations of A, B, Cin (000 to 111).', 'Confirm 1+1+1 outputs Sum=1, Cout=1.'],
    observationTable: {
      headers: ['A', 'B', 'Cin', 'Sum', 'Cout'],
      rows: [['0','0','0','0','0'],['0','1','0','1','0'],['1','1','0','0','1'],['1','1','1','1','1']]
    },
    expectedOutput: 'Correct 2-bit binary sum across all 8 input states.',
    calculations: 'S = A ⊕ B ⊕ Cin; Cout = (A·B) + Cin·(A ⊕ B).',
    result: 'Full Adder truth table verified for all 8 combinations.',
    applications: ['Multi-bit ripple-carry adders', 'DSP arithmetic'],
    precautions: ['Check IC notch orientation before connecting VCC.'],
    waveformType: 'logic_square',
    labPreset: {
      simMode: 'logic_gate',
      components: [
        { type: 'battery', id: 'bat1', x: -3.0, z: 0.2, label: '5V DC' },
        { type: 'ic', id: 'ic_fa', x: -0.4, z: -0.1, label: 'FULL ADDER' },
        { type: 'led', id: 'led1', x: 1.9, z: -0.1, label: 'SUM', color: '#00e5ff' }
      ],
      requiredConnections: [['bat1:pos', 'ic_fa:vcc'], ['ic_fa:gnd', 'bat1:neg'], ['ic_fa:out', 'led1:anode'], ['led1:cathode', 'bat1:neg']]
    }
  },
  {
    id: 'four-bit-adder',
    number: 14,
    title: 'Four-Bit Binary Adder (7483)',
    category: 'Digital Logic',
    difficulty: 'Intermediate',
    duration: '35 min',
    thumbnail: 'assets/images/comp-inductor.jpg',
    aim: 'To verify 4-bit parallel binary addition of two nibbles (A3–A0 + B3–B0) using IC 74LS83.',
    requiredComponents: ['74LS83 4-Bit Adder IC', '5V Supply', 'DIP Input Switches', '5 Output LEDs'],
    theory: 'Four cascaded Full Adders propagate carries from LSB (bit 0) to MSB (bit 3), producing a 4-bit sum S3–S0 and carry-out C4 (range 0–30).',
    circuitSvg: SCH(`<rect x="105" y="24" width="210" height="100" rx="8" fill="rgba(139,92,246,0.12)" stroke="#8b5cf6"/><text x="210" y="64" fill="#c4b5fd" stroke="none" font-size="12" font-family="monospace" text-anchor="middle">74LS83 4-BIT ADDER</text><text x="210" y="90" fill="#94a3b8" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">A[3:0] + B[3:0] + C0 → S[3:0], C4</text>`),
    pinConnections: [
      { from: '5V', to: 'Pin 5 (VCC)', color: '#ef4444', note: 'IC power' },
      { from: 'GND', to: 'Pin 12 (GND)', color: '#3b82f6', note: 'IC ground' },
      { from: 'S3–S0', to: 'Output LEDs', color: '#00e5ff', note: 'Binary sum' }
    ],
    procedure: ['Power 74LS83 (Pin 5 = +5V, Pin 12 = GND).', 'Tie carry-in C0 to GND.', 'Apply test pairs like 0101 + 0011 = 1000 (5 + 3 = 8).'],
    observationTable: {
      headers: ['A (Dec)', 'B (Dec)', 'Binary Sum', 'C4', 'Result'],
      rows: [['0101 (5)', '0011 (3)', '1000', '0', '8'], ['1011 (11)', '0110 (6)', '0001', '1', '17']]
    },
    expectedOutput: 'Correct 5-bit binary sum (C4 + S3..S0).',
    calculations: 'Example: 11 + 6 = 17 → 10001₂ (C4=1, S=0001).',
    result: '4-bit parallel binary addition was verified with carry propagation.',
    applications: ['CPU Arithmetic Logic Units', 'BCD adders'],
    precautions: ['Note non-standard VCC/GND pin locations (5 & 12) on 7483.'],
    waveformType: 'logic_square',
    labPreset: {
      simMode: 'logic_gate',
      components: [
        { type: 'battery', id: 'bat1', x: -3.0, z: 0.2, label: '5V DC' },
        { type: 'ic', id: 'ic7483', x: -0.4, z: -0.1, label: '74LS83' },
        { type: 'led', id: 'led1', x: 1.9, z: -0.1, label: 'S0', color: '#00e5ff' }
      ],
      requiredConnections: [['bat1:pos', 'ic7483:vcc'], ['ic7483:gnd', 'bat1:neg'], ['ic7483:out', 'led1:anode'], ['led1:cathode', 'bat1:neg']]
    }
  },
  {
    id: 'opamp-inv',
    number: 15,
    title: 'Op-Amp Inverting Amplifier',
    category: 'Op-Amps',
    difficulty: 'Intermediate',
    duration: '30 min',
    thumbnail: 'assets/images/comp-resistor.jpg',
    aim: 'To construct an inverting amplifier using LM741 and verify closed-loop gain Av = −Rf / Rin.',
    requiredComponents: ['LM741 Op-Amp IC', 'Rin = 1kΩ', 'Rf = 10kΩ', '±12V Dual Supply', 'Oscilloscope'],
    theory: 'By virtual ground at the inverting node (Pin 2 ≈ 0 V), current through Rin equals current through Rf, giving exact gain Vout = −(Rf / Rin) × Vin.',
    circuitSvg: SCH(`
      <polygon points="180,38 180,114 272,76" fill="rgba(0,229,255,0.14)"/>
      <text x="192" y="64" fill="#00e5ff" stroke="none" font-size="13" font-family="monospace">−</text>
      <text x="192" y="96" fill="#00e5ff" stroke="none" font-size="13" font-family="monospace">+</text>
      <line x1="65" y1="60" x2="95" y2="60"/><polyline points="95,60 103,50 111,70 119,50 127,70 135,60"/><line x1="135" y1="60" x2="180" y2="60"/>
      <text x="115" y="42" fill="#e2e8f0" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">Rin=1k</text>
      <line x1="158" y1="60" x2="158" y2="20"/><line x1="158" y1="20" x2="205" y2="20"/><polyline points="205,20 213,10 221,30 229,10 237,30 245,20"/><line x1="245" y1="20" x2="290" y2="20"/><line x1="290" y1="20" x2="290" y2="76"/>
      <text x="225" y="8" fill="#fcd34d" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">Rf=10k</text>
      <line x1="272" y1="76" x2="345" y2="76"/><text x="350" y="79" fill="#00e5ff" stroke="none" font-size="9" font-family="monospace">Vout</text>
      <line x1="158" y1="92" x2="180" y2="92"/><line x1="158" y1="92" x2="158" y2="122"/><line x1="142" y1="122" x2="174" y2="122"/>
    `),
    pinConnections: [
      { from: 'Supply (+)', to: 'LM741 Pin 7 (VCC)', color: '#ef4444', note: 'Positive rail' },
      { from: 'Rin', to: 'LM741 Pin 2 (IN−)', color: '#fcd34d', note: 'Inverting input' },
      { from: 'Rf', to: 'Pin 2 ↔ Pin 6', color: '#00e5ff', note: 'Negative feedback' },
      { from: 'GND', to: 'LM741 Pin 4', color: '#3b82f6', note: 'Negative/GND rail' }
    ],
    procedure: ['Mount LM741 and connect power rails.', 'Wire Rin (1kΩ) to inverting input Pin 2 and ground Pin 3.', 'Connect feedback resistor Rf (10kΩ) between Pin 2 and Pin 6.', 'Run simulation and verify 10× inverted amplification.'],
    observationTable: {
      headers: ['Rin', 'Rf', 'Vin (Vpp)', 'Vout (Vpp)', 'Gain Av'],
      rows: [['1 kΩ', '10 kΩ', '0.5 V', '5.0 V', '−10.0']]
    },
    expectedOutput: 'Output sine wave is 10× larger than input and inverted by 180°.',
    calculations: 'Av = −Rf / Rin = −10 kΩ / 1 kΩ = −10.',
    result: 'The LM741 inverting amplifier achieved exact resistor-controlled gain with 180° phase shift.',
    applications: ['Signal conditioning', 'Audio mixers', 'ADC scaling'],
    precautions: ['Do not exceed supply rails to avoid output saturation clipping.'],
    waveformType: 'opamp_inv',
    labPreset: {
      simMode: 'opamp_inv',
      components: [
        { type: 'battery', id: 'vcc', x: -3.0, z: 0.2, label: '12V Supply' },
        { type: 'resistor', id: 'rin', x: -1.3, z: -0.6, label: 'Rin 1kΩ', value: 1000 },
        { type: 'ic', id: 'op1', x: 0.3, z: -0.1, label: 'LM741' },
        { type: 'resistor', id: 'rf', x: 1.5, z: -1.0, label: 'Rf 10kΩ', value: 10000 }
      ],
      requiredConnections: [['vcc:pos', 'op1:vcc'], ['op1:gnd', 'vcc:neg'], ['rin:b', 'rf:a']]
    }
  },
  {
    id: 'opamp-non-inv',
    number: 16,
    title: 'Op-Amp Non-Inverting Amplifier',
    category: 'Op-Amps',
    difficulty: 'Intermediate',
    duration: '30 min',
    thumbnail: 'assets/images/comp-resistor.jpg',
    aim: 'To verify in-phase voltage amplification using LM741 with gain Av = 1 + (Rf / R1).',
    requiredComponents: ['LM741 Op-Amp', 'R1 = 1kΩ', 'Rf = 10kΩ', '±12V Supply'],
    theory: 'Applying the input signal directly to the non-inverting input (Pin 3) provides extremely high input impedance and zero phase shift with Av = 1 + Rf / R1.',
    circuitSvg: SCH(`<rect x="115" y="26" width="190" height="96" rx="8" fill="rgba(0,229,255,0.08)"/><text x="210" y="64" fill="#00e5ff" stroke="none" font-size="11" font-family="monospace" text-anchor="middle">NON-INV OP-AMP</text><text x="210" y="90" fill="#94a3b8" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">Av = 1 + (Rf / R1) = +11</text>`),
    pinConnections: [
      { from: 'VCC', to: 'LM741 Pin 7', color: '#ef4444', note: 'Supply' },
      { from: 'GND', to: 'LM741 Pin 4', color: '#3b82f6', note: 'Ground' },
      { from: 'R1/Rf', to: 'Pin 2 & 6', color: '#00e5ff', note: 'Feedback divider' }
    ],
    procedure: ['Wire R1 (1kΩ) from Pin 2 to GND and Rf (10kΩ) from Pin 2 to Pin 6.', 'Apply input sine wave to Pin 3 (+).', 'Verify gain Av = +11 and 0° phase shift.'],
    observationTable: {
      headers: ['R1', 'Rf', 'Vin (Vpp)', 'Vout (Vpp)', 'Av'],
      rows: [['1 kΩ', '10 kΩ', '0.5 V', '5.5 V', '+11.0']]
    },
    expectedOutput: 'Amplified in-phase output with gain = 11.',
    calculations: 'Av = 1 + 10k / 1k = +11.',
    result: 'The non-inverting amplifier verified in-phase gain matching theory.',
    applications: ['High-impedance sensor buffers', 'Instrumentation stages'],
    precautions: ['Ensure solid ground reference on R1.'],
    waveformType: 'opamp_non_inv',
    labPreset: {
      simMode: 'opamp_non_inv',
      components: [
        { type: 'battery', id: 'vcc', x: -3.0, z: 0.2, label: '12V Supply' },
        { type: 'ic', id: 'op1', x: 0.1, z: -0.1, label: 'LM741' },
        { type: 'resistor', id: 'rf', x: 1.7, z: -0.8, label: 'Rf 10kΩ', value: 10000 }
      ],
      requiredConnections: [['vcc:pos', 'op1:vcc'], ['op1:gnd', 'vcc:neg']]
    }
  },
  {
    id: 'schmitt-trigger',
    number: 17,
    title: 'Schmitt Trigger Comparator',
    category: 'Op-Amps',
    difficulty: 'Intermediate',
    duration: '30 min',
    thumbnail: 'assets/images/comp-capacitor.jpg',
    aim: 'To convert a noisy or sinusoidal input into a clean hysteresis-stabilized square wave using positive feedback.',
    requiredComponents: ['LM741 Op-Amp', 'R1 = 10kΩ, R2 = 10kΩ', '±12V Supply', 'Oscilloscope'],
    theory: 'Positive feedback creates two distinct switching thresholds: Upper Threshold Point (UTP) and Lower Threshold Point (LTP). Hysteresis (UTP − LTP) eliminates false triggering from noise.',
    circuitSvg: SCH(`<rect x="115" y="26" width="190" height="96" rx="8" fill="rgba(245,158,11,0.08)" stroke="#f59e0b"/><text x="210" y="64" fill="#fcd34d" stroke="none" font-size="11" font-family="monospace" text-anchor="middle">SCHMITT TRIGGER</text><text x="210" y="90" fill="#94a3b8" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">UTP / LTP Hysteresis Square Out</text>`),
    pinConnections: [
      { from: 'Supply', to: 'LM741 VCC/GND', color: '#ef4444', note: 'Rails' },
      { from: 'Positive Feedback', to: 'Pin 6 ↔ Pin 3', color: '#00e5ff', note: 'Creates hysteresis' }
    ],
    procedure: ['Wire resistor divider from output (Pin 6) back to non-inverting input (Pin 3).', 'Feed sine wave into inverting input (Pin 2).', 'Observe crisp square-wave transitions at UTP and LTP.'],
    observationTable: {
      headers: ['±Vsat', 'R1', 'R2', 'UTP', 'LTP', 'Hysteresis'],
      rows: [['±10 V', '10 kΩ', '10 kΩ', '+5.0 V', '−5.0 V', '10.0 V']]
    },
    expectedOutput: 'Sharp square wave switching cleanly at ±UTP/LTP thresholds.',
    calculations: 'Vref = ±Vsat × (R1 / (R1 + R2)) = ±5 V.',
    result: 'Schmitt trigger converted sinusoidal input to clean square wave with defined hysteresis.',
    applications: ['Switch debouncing', 'Wave shaping', 'Noise-immune comparators'],
    precautions: ['Do not confuse positive feedback with negative feedback.'],
    waveformType: 'schmitt',
    labPreset: {
      simMode: 'schmitt',
      components: [
        { type: 'battery', id: 'vcc', x: -3.0, z: 0.2, label: '12V Supply' },
        { type: 'ic', id: 'op1', x: 0.1, z: -0.1, label: 'LM741' },
        { type: 'resistor', id: 'r1', x: 1.6, z: -0.8, label: 'R1 10kΩ', value: 10000 }
      ],
      requiredConnections: [['vcc:pos', 'op1:vcc'], ['op1:gnd', 'vcc:neg']]
    }
  },
  {
    id: 'arduino-led',
    number: 18,
    title: 'Arduino LED Interfacing',
    category: 'Microcontrollers',
    difficulty: 'Beginner',
    duration: '20 min',
    thumbnail: 'assets/images/hero-lab.jpg',
    aim: 'To interface an external LED with Arduino Uno Digital Pin 13 using a 220Ω resistor and execute a timed blink sketch.',
    requiredComponents: ['Arduino Uno R3', '220Ω Resistor', '5mm LED', 'Jumper Wires'],
    theory: 'Configuring pinMode(13, OUTPUT) allows digitalWrite(13, HIGH) to output +5 V (up to 20 mA recommended) and LOW (0 V) to switch the LED ON and OFF at software-controlled intervals.',
    circuitSvg: SCH(`
      <rect x="45" y="26" width="125" height="96" rx="8" fill="rgba(0,151,157,0.18)"/>
      <text x="107" y="68" fill="#00e5ff" stroke="none" font-size="11" font-family="monospace" font-weight="bold" text-anchor="middle">ARDUINO</text>
      <text x="107" y="85" fill="#94a3b8" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">UNO R3</text>
      <line x1="170" y1="54" x2="220" y2="54"/><polyline points="220,54 227,44 235,64 243,44 251,64 259,54"/><line x1="259" y1="54" x2="295" y2="54"/>
      <polygon points="295,42 295,66 320,54" fill="rgba(0,229,255,0.28)"/><line x1="320" y1="42" x2="320" y2="66"/>
      <line x1="320" y1="54" x2="355" y2="54"/><line x1="355" y1="54" x2="355" y2="104"/><line x1="355" y1="104" x2="170" y2="104"/>
      <text x="184" y="47" fill="#fcd34d" stroke="none" font-size="8" font-family="monospace">D13</text>
      <text x="184" y="118" fill="#3b82f6" stroke="none" font-size="8" font-family="monospace">GND</text>
    `),
    pinConnections: [
      { from: 'Arduino D13', to: '220Ω Resistor Pin 1', color: '#f59e0b', note: 'Digital output pin' },
      { from: 'Resistor Pin 2', to: 'LED Anode (+)', color: '#00e5ff', note: 'Current-limited feed' },
      { from: 'LED Cathode (−)', to: 'Arduino GND', color: '#3b82f6', note: 'Board ground' }
    ],
    procedure: ['Place the Arduino Uno, 220Ω resistor, and LED on the 3D workbench.', 'Connect D13 to the resistor, then resistor to LED Anode.', 'Connect LED Cathode back to Arduino GND.', 'Click Run to execute the virtual blink program (1 Hz toggle).'],
    observationTable: {
      headers: ['Delay (ms)', 'Period', 'Frequency', 'LED State'],
      rows: [['500 ms', '1.0 s', '1.0 Hz', 'Steady Blink'], ['100 ms', '0.2 s', '5.0 Hz', 'Fast Strobe']]
    },
    expectedOutput: 'LED blinks reliably every 500 ms controlled by Arduino D13.',
    calculations: 'I = (5.0 − 2.0) / 220 = 13.6 mA (safe within Arduino 20 mA pin limit).',
    result: 'External LED interfacing with Arduino Uno D13 was verified successfully.',
    applications: ['Microcontroller status alerts', 'Smart home indicators', 'IoT dashboards'],
    precautions: ['Never draw >40 mA from a single Arduino GPIO pin.'],
    waveformType: 'led_blink',
    labPreset: {
      simMode: 'arduino_blink',
      components: [
        { type: 'arduino', id: 'ard1', x: -2.0, z: 0.2, label: 'Arduino Uno' },
        { type: 'resistor', id: 'r1', x: 0.6, z: -0.6, label: '220Ω', value: 220 },
        { type: 'led', id: 'led1', x: 2.3, z: -0.2, label: 'LED13', color: '#10b981' }
      ],
      requiredConnections: [
        ['ard1:d13', 'r1:a'],
        ['r1:b', 'led1:anode'],
        ['led1:cathode', 'ard1:gnd']
      ]
    }
  },
  {
    id: 'transistor-switch',
    number: 19,
    title: 'Transistor Switching Circuit',
    category: 'Basic Electronics',
    difficulty: 'Beginner',
    duration: '20 min',
    thumbnail: 'assets/images/comp-resistor.jpg',
    aim: 'To operate an NPN BJT (BC547/2N2222) as an electronic low-side switch controlling a DC load / LED.',
    requiredComponents: ['2N2222 / BC547 NPN BJT', '1kΩ Base Resistor', '5V/9V Supply', 'LED or DC Motor Load', 'Switch'],
    theory: 'Driving the base with sufficient current (IB > IC / βmin) saturates the transistor (Vce(sat) ≈ 0.2 V), turning the load fully ON. With zero base current, the transistor is in cutoff and the load is OFF.',
    circuitSvg: SCH(`<rect x="115" y="26" width="190" height="96" rx="8" fill="rgba(0,229,255,0.08)"/><text x="210" y="64" fill="#00e5ff" stroke="none" font-size="11" font-family="monospace" text-anchor="middle">BJT LOW-SIDE SWITCH</text><text x="210" y="90" fill="#94a3b8" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">Cutoff (OFF) ↔ Saturation (ON)</text>`),
    pinConnections: [
      { from: 'Supply (+)', to: 'Switch → Rb (1kΩ) → Base', color: '#f59e0b', note: 'Control input' },
      { from: 'Supply (+)', to: 'LED/Motor → Collector', color: '#ef4444', note: 'Switched load' },
      { from: 'Emitter', to: 'Supply (−)', color: '#3b82f6', note: 'Ground' }
    ],
    procedure: ['Place the NPN transistor, base resistor, LED/motor load, and switch.', 'Connect Emitter to Ground.', 'Control Base through switch & 1kΩ resistor.', 'Run simulation to verify load toggles ON/OFF with tiny base current.'],
    observationTable: {
      headers: ['Switch State', 'IB (mA)', 'IC (mA)', 'Vce (V)', 'Load'],
      rows: [['OPEN', '0.00 mA', '0.00 mA', '9.0 V', 'OFF'], ['CLOSED', '4.3 mA', '18.5 mA', '0.2 V', 'ON']]
    },
    expectedOutput: 'Small base current (~4 mA) cleanly switches higher collector load current.',
    calculations: 'IB = (5.0 − 0.7) / 1000 = 4.3 mA; Saturation forced β ≈ IC / IB.',
    result: 'The BJT reliably operated between cutoff and saturation as a solid-state switch.',
    applications: ['Relay drivers', 'Motor drivers', 'Microcontroller load switching'],
    precautions: ['Add a flyback diode when switching inductive loads like relays/motors.'],
    waveformType: 'transistor_sw',
    labPreset: {
      simMode: 'transistor_switch',
      components: [
        { type: 'battery', id: 'bat1', x: -3.0, z: 0.2, label: '9V DC' },
        { type: 'switch', id: 'sw1', x: -1.5, z: -1.0, label: 'SW1' },
        { type: 'resistor', id: 'rb', x: -0.2, z: -1.0, label: '1kΩ', value: 1000 },
        { type: 'transistor', id: 'q1', x: 0.9, z: 0, label: '2N2222' },
        { type: 'motor', id: 'm1', x: 2.3, z: 0.2, label: 'DC Motor' }
      ],
      requiredConnections: [
        ['bat1:pos', 'sw1:a'],
        ['sw1:b', 'rb:a'],
        ['rb:b', 'q1:base'],
        ['bat1:pos', 'm1:pos'],
        ['m1:neg', 'q1:collector'],
        ['q1:emitter', 'bat1:neg']
      ]
    }
  },
  {
    id: 'regulated-psu',
    number: 20,
    title: 'Regulated +5V DC Power Supply',
    category: 'Rectifiers & Power',
    difficulty: 'Intermediate',
    duration: '40 min',
    thumbnail: 'assets/images/comp-capacitor.jpg',
    aim: 'To design a complete AC-to-regulated-5V-DC power supply using a step-down transformer, bridge rectifier, filter capacitor, and LM7805 regulator.',
    requiredComponents: ['230V→12V Transformer', 'Bridge Rectifier (4×1N4007)', '1000µF Filter Cap', 'LM7805 Regulator IC', '0.1µF Bypass Cap', 'LED Indicator'],
    theory: 'Four cascaded stages convert mains AC into clean DC: (1) Step-down transformer isolates & lowers voltage, (2) Bridge rectifier converts AC to pulsating DC, (3) Electrolytic capacitor smooths ripple, (4) LM7805 holds output steady at +5.0 V.',
    circuitSvg: SCH(`
      <rect x="20" y="45" width="70" height="55" rx="6" fill="rgba(245,158,11,0.12)" stroke="#f59e0b"/><text x="55" y="76" fill="#fcd34d" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">12V AC</text>
      <line x1="90" y1="72" x2="112" y2="72"/>
      <rect x="112" y="45" width="75" height="55" rx="6" fill="rgba(0,229,255,0.12)"/><text x="149" y="76" fill="#00e5ff" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">BRIDGE</text>
      <line x1="187" y1="72" x2="210" y2="72"/>
      <rect x="210" y="45" width="65" height="55" rx="6" fill="rgba(59,130,246,0.12)"/><text x="242" y="76" fill="#93c5fd" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">1000µF</text>
      <line x1="275" y1="72" x2="298" y2="72"/>
      <rect x="298" y="45" width="70" height="55" rx="6" fill="rgba(16,185,129,0.14)" stroke="#10b981"/><text x="333" y="76" fill="#6ee7b7" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">LM7805</text>
      <line x1="368" y1="72" x2="405" y2="72"/><text x="392" y="60" fill="#6ee7b7" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">+5.0V</text>
    `),
    pinConnections: [
      { from: 'Unregulated DC (+)', to: 'LM7805 IN', color: '#ef4444', note: '9–15V filtered input' },
      { from: 'LM7805 GND', to: 'Common GND', color: '#3b82f6', note: 'Reference' },
      { from: 'LM7805 OUT', to: 'Load / LED', color: '#10b981', note: 'Regulated +5.0V DC' }
    ],
    procedure: ['Assemble bridge rectifier and filter capacitor stages.', 'Feed filtered DC (≥ 7.5 V) into LM7805 Pin 1 (IN).', 'Ground Pin 2 and monitor steady +5.0 V output at Pin 3 (OUT).', 'Inspect flat DC trace against pulsating rectifier input on the oscilloscope.'],
    observationTable: {
      headers: ['Stage', 'Signal Type', 'Voltage'],
      rows: [['Transformer Sec', 'AC Sine', '12.0 Vrms'], ['After Bridge', 'Pulsating DC', '9.9 Vdc'], ['After 1000µF', 'Filtered DC', '14.5 V (Low Ripple)'], ['After LM7805', 'Regulated DC', '5.00 V (Flat)']]
    },
    expectedOutput: 'Rock-solid +5.00 V regulated DC output with <20 mV ripple.',
    calculations: 'Power dissipated in LM7805: P = (Vin − 5.0) × I_load.',
    result: 'The regulated power supply successfully delivered a stable +5.0 V DC output across varying input voltages.',
    applications: ['Microcontroller power rails', 'Breadboard bench supplies', 'Embedded prototypes'],
    precautions: ['Attach a heatsink to LM7805 for load currents above 250 mA.'],
    waveformType: 'regulated_psu',
    labPreset: {
      simMode: 'regulated_psu',
      components: [
        { type: 'battery', id: 'ac1', x: -3.1, z: 0.2, label: '12V Input' },
        { type: 'diode', id: 'd1', x: -1.6, z: -0.6, label: 'Bridge' },
        { type: 'capacitor', id: 'c1', x: -0.2, z: 0.7, label: '1000µF' },
        { type: 'ic', id: 'reg1', x: 0.8, z: -0.2, label: 'LM7805' },
        { type: 'led', id: 'led1', x: 2.3, z: -0.1, label: '5V OK', color: '#10b981' }
      ],
      requiredConnections: [
        ['ac1:pos', 'd1:anode'],
        ['d1:cathode', 'reg1:vcc'],
        ['reg1:gnd', 'ac1:neg'],
        ['reg1:out', 'led1:anode'],
        ['led1:cathode', 'ac1:neg']
      ]
    }
  }
];
