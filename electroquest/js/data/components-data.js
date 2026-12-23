/**
 * ElectroQuest — Comprehensive Electronic Components Library Dataset
 * Covers all 29 requested categories with accurate engineering specs,
 * pin configurations, IEEE/IEC SVG symbols, application circuit SVGs,
 * working principles, advantages, disadvantages, and related experiments.
 */

export const COMPONENT_CATEGORIES = [
  'All',
  'Resistors',
  'Capacitors',
  'Inductors',
  'Transformers',
  'Diodes',
  'LEDs',
  'Zener Diodes',
  'Transistors',
  'BJT',
  'MOSFET',
  'JFET',
  'Integrated Circuits',
  'Op-Amps',
  '555 Timer IC',
  'Logic Gates',
  'Microprocessors',
  'Microcontrollers',
  'Arduino',
  'ESP32',
  'Sensors',
  'Displays',
  'Relays',
  'Switches',
  'Motors',
  'Power Supply Components',
  'Communication Modules',
  'Connectors',
  'PCB Components',
  'Other Components'
];

// Helper to build consistent crisp SVG electronic symbols (dark theme cyan strokes)
const S = (inner, vb = '0 0 180 90') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" class="svg-diagram" fill="none" stroke="#00e5ff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

// Wikimedia Commons helper for authentic real-life CC photos
const wm = (filename) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}?width=640`;

export const COMPONENTS_DATA = [
  // 1. Resistors
  {
    id: 'resistor-carbon',
    name: 'Carbon Film Resistor (1/4W)',
    category: 'Resistors',
    package: 'Axial Through-Hole',
    image: 'assets/images/comp-resistor.jpg',
    fallbackImage: wm('Electronic-Axial-Lead-Resistors-Array.jpg'),
    symbolSvg: S(`<line x1="15" y1="45" x2="45" y2="45"/><polyline points="45,45 53,28 67,62 81,28 95,62 109,28 123,62 131,45"/><line x1="131" y1="45" x2="165" y2="45"/><text x="90" y="18" fill="#94a3b8" stroke="none" font-size="11" font-family="monospace" text-anchor="middle">R (Ω)</text>`),
    circuitSvg: S(`<text x="18" y="28" fill="#38bdf8" stroke="none" font-size="10" font-family="monospace">+V</text><line x1="36" y1="24" x2="62" y2="24"/><polyline points="62,24 67,15 74,33 81,15 88,33 93,24"/><line x1="93" y1="24" x2="122" y2="24"/><text x="77" y="11" fill="#e2e8f0" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">R1</text><line x1="122" y1="24" x2="122" y2="42"/><polyline points="122,42 114,47 130,54 114,61 130,68 122,73"/><line x1="122" y1="73" x2="122" y2="82"/><line x1="112" y1="82" x2="132" y2="82"/><text x="142" y="60" fill="#e2e8f0" stroke="none" font-size="9" font-family="monospace">R2</text><circle cx="122" cy="24" r="3" fill="#00e5ff"/><line x1="122" y1="24" x2="152" y2="24"/><text x="155" y="27" fill="#00e5ff" stroke="none" font-size="9" font-family="monospace">Vout</text>`),
    pinout: [
      { pin: '1', name: 'Lead A', desc: 'Non-polarized resistive terminal.' },
      { pin: '2', name: 'Lead B', desc: 'Non-polarized resistive terminal.' }
    ],
    workingPrinciple: 'Limits electrical current by converting a controlled portion of electrical energy into heat, obeying Ohm’s law (V = I × R). Value is encoded using 4-band or 5-band color rings.',
    specifications: [
      ['Value Range', '1 Ω to 10 MΩ'],
      ['Power Rating', '0.25 W (1/4 W)'],
      ['Tolerance', '±5% (Gold band) / ±1% Metal Film'],
      ['Max Working Voltage', '250 V'],
      ['Temp. Coefficient', '±350 ppm/°C']
    ],
    applications: ['LED current limiting', 'Voltage divider networks', 'Transistor biasing', 'Pull-up / pull-down logic pins'],
    advantages: ['Very inexpensive and widely available', 'Non-polarized and rugged', 'Predictable linear behavior'],
    disadvantages: ['Higher thermal noise than metal film', 'Limited power dissipation in 1/4W size'],
    relatedExperiments: ['led-blink', 'ce-amplifier', 'opamp-inv', 'zener-char']
  },

  // 2. Capacitors
  {
    id: 'capacitor-electrolytic',
    name: 'Electrolytic & Ceramic Capacitors',
    category: 'Capacitors',
    package: 'Radial Can / Disc',
    image: 'assets/images/comp-capacitor.jpg',
    fallbackImage: wm('Capacitors_(7189597135).jpg'),
    symbolSvg: S(`<line x1="20" y1="45" x2="78" y2="45"/><line x1="78" y1="20" x2="78" y2="70"/><path d="M98 20 Q88 45 98 70"/><line x1="94" y1="45" x2="160" y2="45"/><text x="68" y="25" fill="#00e5ff" stroke="none" font-size="14" font-family="monospace">+</text><text x="90" y="84" fill="#94a3b8" stroke="none" font-size="10" font-family="monospace" text-anchor="middle">C (µF)</text>`),
    circuitSvg: S(`<text x="16" y="26" fill="#38bdf8" stroke="none" font-size="9" font-family="monospace">Vin</text><line x1="36" y1="22" x2="58" y2="22"/><polyline points="58,22 64,14 71,30 78,14 85,30 91,22"/><line x1="91" y1="22" x2="132" y2="22"/><line x1="115" y1="22" x2="115" y2="44"/><line x1="100" y1="44" x2="130" y2="44"/><line x1="100" y1="53" x2="130" y2="53"/><line x1="115" y1="53" x2="115" y2="76"/><line x1="103" y1="76" x2="127" y2="76"/><text x="136" y="25" fill="#00e5ff" stroke="none" font-size="9" font-family="monospace">Vout</text><text x="92" y="52" fill="#e2e8f0" stroke="none" font-size="9" font-family="monospace">C</text>`),
    pinout: [
      { pin: '1 (+)', name: 'Anode (Longer Lead)', desc: 'Connect to higher positive potential (electrolytic only).' },
      { pin: '2 (−)', name: 'Cathode (Stripe Side)', desc: 'Connect to ground or lower potential.' }
    ],
    workingPrinciple: 'Stores energy in an electrostatic field between two conductive plates separated by a dielectric. Blocks DC once charged and passes AC signals (Xc = 1 / 2πfC).',
    specifications: [
      ['Electrolytic Range', '1 µF to 10,000 µF'],
      ['Ceramic Range', '1 pF to 10 µF'],
      ['Voltage Rating', '16 V / 25 V / 50 V / 63 V DC'],
      ['Polarization', 'Electrolytic: Polarized | Ceramic: Non-polarized'],
      ['Time Constant', 'τ = R × C']
    ],
    applications: ['Rectifier ripple smoothing filters', 'Decoupling / bypass near ICs', '555 timer oscillation timing', 'AC coupling in amplifiers'],
    advantages: ['High capacitance per volume (electrolytic)', 'Low ESR and high-frequency stability (ceramic)'],
    disadvantages: ['Reverse polarity destroys electrolytic capacitors', 'Leakage current and aging over time'],
    relatedExperiments: ['half-wave-rectifier', 'full-wave-rectifier', 'bridge-rectifier', 'timer-555-blink', 'regulated-psu']
  },

  // 3. Inductors
  {
    id: 'inductor-toroid',
    name: 'Toroidal & Drum Core Inductor',
    category: 'Inductors',
    package: 'Wound Ferrite Core',
    image: 'assets/images/comp-inductor.jpg',
    fallbackImage: wm('Toroid_coil.jpg'),
    symbolSvg: S(`<line x1="18" y1="48" x2="42" y2="48"/><path d="M42 48 A12 12 0 0 1 66 48 A12 12 0 0 1 90 48 A12 12 0 0 1 114 48 A12 12 0 0 1 138 48"/><line x1="138" y1="48" x2="162" y2="48"/><line x1="42" y1="30" x2="138" y2="30" stroke-dasharray="5 3"/><text x="90" y="74" fill="#94a3b8" stroke="none" font-size="10" font-family="monospace" text-anchor="middle">L (mH / µH)</text>`),
    circuitSvg: S(`<line x1="20" y1="45" x2="48" y2="45"/><path d="M48 45 A9 9 0 0 1 66 45 A9 9 0 0 1 84 45 A9 9 0 0 1 102 45"/><line x1="102" y1="45" x2="130" y2="45"/><line x1="130" y1="45" x2="130" y2="55"/><line x1="118" y1="55" x2="142" y2="55"/><line x1="118" y1="62" x2="142" y2="62"/><line x1="130" y1="62" x2="130" y2="76"/><line x1="120" y1="76" x2="140" y2="76"/><text x="75" y="28" fill="#00e5ff" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">LC Low-Pass Filter</text>`),
    pinout: [
      { pin: '1', name: 'Winding Start', desc: 'Non-polarized coil terminal.' },
      { pin: '2', name: 'Winding End', desc: 'Non-polarized coil terminal.' }
    ],
    workingPrinciple: 'Stores energy in a magnetic field generated by flowing current (V = L × dI/dt). Opposes rapid changes in current while passing DC freely and attenuating high-frequency AC (XL = 2πfL).',
    specifications: [
      ['Inductance Range', '1 µH to 100 mH'],
      ['Current Rating', '0.5 A to 10 A'],
      ['Core Material', 'Ferrite / Powdered Iron'],
      ['DC Resistance', '0.02 Ω to 2 Ω']
    ],
    applications: ['Buck/Boost SMPS converters', 'EMI / RFI suppression chokes', 'RF tuned LC filters', 'Inductive power filtering'],
    advantages: ['High efficiency magnetic energy storage', 'Toroid self-shields magnetic flux'],
    disadvantages: ['Bulky at low frequencies', 'Core saturation above rated current'],
    relatedExperiments: ['regulated-psu']
  },

  // 4. Transformers
  {
    id: 'transformer-stepdown',
    name: 'Step-Down Transformer (230V to 12V)',
    category: 'Transformers',
    package: 'E-I Laminated Core',
    image: wm('Small_transformer_front.jpg'),
    fallbackImage: wm('SmallTransformer.JPG'),
    symbolSvg: S(`<line x1="20" y1="22" x2="55" y2="22"/><path d="M55 22 A10 8 0 0 1 55 38 A10 8 0 0 1 55 54 A10 8 0 0 1 55 70"/><line x1="20" y1="70" x2="55" y2="70"/><line x1="84" y1="16" x2="84" y2="76"/><line x1="94" y1="16" x2="94" y2="76"/><line x1="124" y1="22" x2="160" y2="22"/><path d="M124 22 A10 8 0 0 0 124 38 A10 8 0 0 0 124 54 A10 8 0 0 0 124 70"/><line x1="124" y1="70" x2="160" y2="70"/><text x="36" y="15" fill="#94a3b8" stroke="none" font-size="9" font-family="monospace">Pri</text><text x="136" y="15" fill="#00e5ff" stroke="none" font-size="9" font-family="monospace">Sec</text>`),
    circuitSvg: S(`<text x="10" y="48" fill="#fcd34d" stroke="none" font-size="9" font-family="monospace">AC</text><path d="M36 22 A8 8 0 0 1 36 38 A8 8 0 0 1 36 54 A8 8 0 0 1 36 70"/><line x1="56" y1="18" x2="56" y2="72"/><line x1="62" y1="18" x2="62" y2="72"/><path d="M82 22 A8 8 0 0 0 82 38 A8 8 0 0 0 82 54 A8 8 0 0 0 82 70"/><line x1="82" y1="22" x2="112" y2="22"/><polygon points="112,14 112,30 128,22" fill="rgba(0,229,255,0.2)"/><line x1="128" y1="14" x2="128" y2="30"/><line x1="128" y1="22" x2="155" y2="22"/><line x1="82" y1="70" x2="155" y2="70"/><text x="136" y="48" fill="#00e5ff" stroke="none" font-size="9" font-family="monospace">12V</text>`),
    pinout: [
      { pin: 'Pri 1–2', name: 'Primary Winding', desc: 'AC mains input (e.g., 230V AC, 50Hz).' },
      { pin: 'Sec 1–3', name: 'Secondary Outer', desc: 'Stepped-down AC output (e.g., 12V-0-12V).' },
      { pin: 'CT', name: 'Center Tap (0V)', desc: 'Midpoint reference for full-wave rectification.' }
    ],
    workingPrinciple: 'Transfers AC electrical energy between electrically isolated windings via mutual electromagnetic induction (Vs / Vp = Ns / Np).',
    specifications: [
      ['Primary Voltage', '230 V AC, 50 Hz'],
      ['Secondary Output', '12-0-12 V AC (Center-Tapped)'],
      ['Current Rating', '500 mA to 2 A'],
      ['Isolation', '> 1.5 kV AC']
    ],
    applications: ['Linear DC power supplies', 'Full-wave & bridge rectifiers', 'Galvanic isolation', 'Impedance matching'],
    advantages: ['Provides safe electrical isolation', 'High efficiency (85–95%) with no moving parts'],
    disadvantages: ['Works only with AC (never DC)', 'Heavy iron core at 50/60 Hz'],
    relatedExperiments: ['half-wave-rectifier', 'full-wave-rectifier', 'bridge-rectifier', 'regulated-psu']
  },

  // 5. Diodes
  {
    id: 'diode-1n4007',
    name: 'PN Junction Diode (1N4007)',
    category: 'Diodes',
    package: 'DO-41 Axial',
    image: 'assets/images/comp-diode.jpg',
    fallbackImage: wm('Diode_1N4007.jpg'),
    symbolSvg: S(`<line x1="20" y1="45" x2="72" y2="45"/><polygon points="72,24 72,66 112,45" fill="rgba(0,229,255,0.16)"/><line x1="112" y1="24" x2="112" y2="66"/><line x1="112" y1="45" x2="160" y2="45"/><text x="58" y="26" fill="#94a3b8" stroke="none" font-size="10" font-family="monospace">A</text><text x="120" y="26" fill="#00e5ff" stroke="none" font-size="10" font-family="monospace">K</text>`),
    circuitSvg: S(`<text x="14" y="48" fill="#fcd34d" stroke="none" font-size="9" font-family="monospace">AC</text><line x1="34" y1="44" x2="58" y2="44"/><polygon points="58,32 58,56 80,44" fill="rgba(0,229,255,0.2)"/><line x1="80" y1="32" x2="80" y2="56"/><line x1="80" y1="44" x2="122" y2="44"/><rect x="115" y="44" width="14" height="28" rx="2"/><line x1="122" y1="72" x2="122" y2="82"/><line x1="108" y1="82" x2="136" y2="82"/><text x="136" y="61" fill="#e2e8f0" stroke="none" font-size="9" font-family="monospace">RL</text>`),
    pinout: [
      { pin: '1', name: 'Anode (A)', desc: 'P-type semiconductor side; positive lead for forward bias.' },
      { pin: '2', name: 'Cathode (K)', desc: 'N-type side marked with a silver/white ring.' }
    ],
    workingPrinciple: 'A semiconductor PN junction allowing current to flow easily in forward bias (above ~0.7 V for silicon) and blocking current in reverse bias up to its PIV rating.',
    specifications: [
      ['Forward Voltage (Vf)', '~0.7 V (Silicon)'],
      ['Max Forward Current', '1 A'],
      ['Peak Inverse Voltage', '1000 V (1N4007)'],
      ['Reverse Leakage', '< 5 µA']
    ],
    applications: ['AC to DC rectification', 'Reverse polarity protection', 'Flyback diodes across relays', 'Clipper and clamper circuits'],
    advantages: ['Simple two-terminal unidirectional switch', 'Very low cost and high PIV'],
    disadvantages: ['0.7 V forward drop causes power loss', 'Slow reverse recovery for RF use'],
    relatedExperiments: ['pn-diode-char', 'half-wave-rectifier', 'full-wave-rectifier', 'bridge-rectifier']
  },

  // 6. LEDs
  {
    id: 'led-5mm',
    name: 'Light Emitting Diode (5mm LED)',
    category: 'LEDs',
    package: '5mm T-1 3/4 Dome',
    image: wm('LED_-_5mm_Green.jpg'),
    fallbackImage: wm('LEDs.jpg'),
    symbolSvg: S(`<line x1="20" y1="50" x2="72" y2="50"/><polygon points="72,30 72,70 110,50" fill="rgba(0,229,255,0.2)"/><line x1="110" y1="30" x2="110" y2="70"/><line x1="110" y1="50" x2="160" y2="50"/><path d="M98 28l14-14M106 14h6v6M114 34l14-14M122 20h6v6" stroke="#fcd34d" stroke-width="2"/>`),
    circuitSvg: S(`<text x="12" y="48" fill="#38bdf8" stroke="none" font-size="9" font-family="monospace">5V</text><line x1="30" y1="44" x2="48" y2="44"/><polyline points="48,44 53,35 59,53 65,35 71,53 76,44"/><line x1="76" y1="44" x2="96" y2="44"/><text x="62" y="28" fill="#e2e8f0" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">220Ω</text><polygon points="96,32 96,56 118,44" fill="rgba(0,229,255,0.3)"/><line x1="118" y1="32" x2="118" y2="56"/><line x1="118" y1="44" x2="145" y2="44"/><line x1="145" y1="44" x2="145" y2="68"/><line x1="133" y1="68" x2="157" y2="68"/>`),
    pinout: [
      { pin: '1 (+)', name: 'Anode (Long Lead)', desc: 'Connect to positive supply through a current-limiting resistor.' },
      { pin: '2 (−)', name: 'Cathode (Flat Rim)', desc: 'Shorter lead near the flat edge of the epoxy dome.' }
    ],
    workingPrinciple: 'Emits narrow-spectrum visible light by electroluminescence when electrons recombine with holes across a forward-biased direct-bandgap semiconductor junction.',
    specifications: [
      ['Vf (Red / Green / Blue)', '1.8–2.0 V / 2.2 V / 3.0–3.2 V'],
      ['Nominal Current', '10 mA to 20 mA'],
      ['Luminous Intensity', '1,000 – 15,000 mcd'],
      ['Viewing Angle', '25° to 40°']
    ],
    applications: ['Status indicators', 'Logic output visualization', 'PWM brightness control', 'Optical communication'],
    advantages: ['High efficiency and instant turn-on', 'Long lifespan (> 50,000 hrs)', 'Low operating voltage'],
    disadvantages: ['Always requires a series resistor', 'Sensitive to reverse over-voltage'],
    relatedExperiments: ['led-blink', 'timer-555-blink', 'arduino-led', 'transistor-switch']
  },

  // 7. Zener Diodes
  {
    id: 'zener-5v1',
    name: 'Zener Diode (5.1V, 1N4733A)',
    category: 'Zener Diodes',
    package: 'DO-41 Glass',
    image: wm('Zener_diode.jpg'),
    fallbackImage: 'assets/images/comp-diode.jpg',
    symbolSvg: S(`<line x1="20" y1="45" x2="72" y2="45"/><polygon points="72,24 72,66 112,45" fill="rgba(0,229,255,0.16)"/><polyline points="103,24 112,24 112,66 121,66"/><line x1="112" y1="45" x2="160" y2="45"/><text x="90" y="84" fill="#94a3b8" stroke="none" font-size="10" font-family="monospace" text-anchor="middle">Vz = 5.1V</text>`),
    circuitSvg: S(`<text x="10" y="28" fill="#38bdf8" stroke="none" font-size="9" font-family="monospace">Vin</text><line x1="30" y1="24" x2="54" y2="24"/><polyline points="54,24 60,15 67,33 74,15 81,33 87,24"/><line x1="87" y1="24" x2="146" y2="24"/><line x1="116" y1="24" x2="116" y2="40"/><polygon points="106,62 126,62 116,40" fill="rgba(0,229,255,0.2)"/><polyline points="104,40 128,40"/><line x1="116" y1="62" x2="116" y2="78"/><line x1="104" y1="78" x2="128" y2="78"/><text x="148" y="27" fill="#00e5ff" stroke="none" font-size="9" font-family="monospace">5.1V</text>`),
    pinout: [
      { pin: '1', name: 'Anode (A)', desc: 'Connected to ground in reverse voltage regulation mode.' },
      { pin: '2', name: 'Cathode (K, Band)', desc: 'Connected to regulated positive node via series resistor.' }
    ],
    workingPrinciple: 'Designed to operate reliably in reverse breakdown. Once reverse voltage hits Vz, it holds the voltage nearly constant across varying load currents.',
    specifications: [
      ['Zener Voltage (Vz)', '5.1 V (available 2.4 V–100 V)'],
      ['Power Rating', '1 W (1N4733A) / 0.5 W (BZX55C)'],
      ['Tolerance', '±5%'],
      ['Max Zener Current', '~178 mA']
    ],
    applications: ['Shunt voltage regulation', 'Over-voltage clamp protection', 'Precision voltage references', 'Waveform clipping'],
    advantages: ['Simple low-cost voltage stabilization', 'Compact footprint'],
    disadvantages: ['Continuous power waste in shunt mode', 'Lower precision than bandgap references'],
    relatedExperiments: ['zener-char', 'regulated-psu']
  },

  // 8. Transistors (General Overview)
  {
    id: 'transistor-general',
    name: 'Power Transistor (TIP31C)',
    category: 'Transistors',
    package: 'TO-220',
    image: wm('Transistor_-_1.jpg'),
    fallbackImage: wm('2N2222.jpg'),
    symbolSvg: S(`<circle cx="90" cy="45" r="30" stroke-opacity="0.45"/><line x1="30" y1="45" x2="78" y2="45"/><line x1="78" y1="25" x2="78" y2="65"/><line x1="78" y1="36" x2="112" y2="18"/><line x1="112" y1="18" x2="112" y2="8"/><line x1="78" y1="54" x2="112" y2="72"/><polygon points="103,62 112,72 98,72" fill="#00e5ff" stroke="none"/><line x1="112" y1="72" x2="112" y2="82"/>`),
    circuitSvg: S(`<text x="12" y="48" fill="#fcd34d" stroke="none" font-size="9" font-family="monospace">Ctrl</text><polyline points="38,44 45,36 52,52 59,36 66,44"/><line x1="66" y1="44" x2="92" y2="44"/><line x1="92" y1="28" x2="92" y2="60"/><line x1="92" y1="36" x2="118" y2="20"/><line x1="118" y1="20" x2="118" y2="8"/><line x1="92" y1="52" x2="118" y2="68"/><line x1="118" y1="68" x2="118" y2="80"/><text x="126" y="18" fill="#00e5ff" stroke="none" font-size="9" font-family="monospace">Load</text>`),
    pinout: [
      { pin: '1', name: 'Base / Gate', desc: 'Control terminal.' },
      { pin: '2', name: 'Collector / Drain', desc: 'Current sink / load terminal (connected to metal tab on TO-220).' },
      { pin: '3', name: 'Emitter / Source', desc: 'Common reference terminal.' }
    ],
    workingPrinciple: 'A three-terminal semiconductor device that amplifies small input signals or acts as a high-speed solid-state electronic switch.',
    specifications: [
      ['Collector Current', '3 A continuous (TIP31C)'],
      ['Vce (max)', '100 V'],
      ['Gain (hFE)', '25 – 50 at 1 A'],
      ['Power Dissipation', '40 W with heatsink']
    ],
    applications: ['DC motor drivers', 'Audio power amplifiers', 'Relay driving', 'Linear voltage regulation'],
    advantages: ['Solid-state reliability (no arcing)', 'Compact and fast switching'],
    disadvantages: ['Requires thermal heatsinking at high power'],
    relatedExperiments: ['transistor-switch', 'ce-amplifier']
  },

  // 9. BJT
  {
    id: 'bjt-bc547',
    name: 'BC547 / 2N2222 NPN BJT',
    category: 'BJT',
    package: 'TO-92',
    image: wm('2N2222.jpg'),
    fallbackImage: wm('Transistor_-_1.jpg'),
    symbolSvg: S(`<circle cx="90" cy="45" r="28" stroke-opacity="0.45"/><line x1="34" y1="45" x2="78" y2="45"/><line x1="78" y1="26" x2="78" y2="64"/><line x1="78" y1="36" x2="112" y2="18"/><line x1="78" y1="54" x2="112" y2="72"/><polygon points="103,62 112,72 99,71" fill="#00e5ff" stroke="none"/><text x="26" y="42" fill="#94a3b8" stroke="none" font-size="10" font-family="monospace">B</text><text x="120" y="20" fill="#00e5ff" stroke="none" font-size="10" font-family="monospace">C</text><text x="120" y="76" fill="#00e5ff" stroke="none" font-size="10" font-family="monospace">E</text>`),
    circuitSvg: S(`<text x="108" y="14" fill="#38bdf8" stroke="none" font-size="9" font-family="monospace">+9V</text><line x1="118" y1="18" x2="118" y2="28"/><text x="132" y="27" fill="#e2e8f0" stroke="none" font-size="8" font-family="monospace">Rc</text><line x1="118" y1="28" x2="118" y2="42"/><line x1="88" y1="42" x2="88" y2="64"/><line x1="88" y1="48" x2="118" y2="34"/><line x1="88" y1="58" x2="118" y2="72"/><line x1="118" y1="72" x2="118" y2="82"/><line x1="42" y1="53" x2="88" y2="53"/><text x="20" y="56" fill="#fcd34d" stroke="none" font-size="8" font-family="monospace">Vin</text>`),
    pinout: [
      { pin: '1', name: 'Collector (C)', desc: 'Current enters collector on NPN.' },
      { pin: '2', name: 'Base (B)', desc: 'Small control current terminal (Vbe ≈ 0.7 V).' },
      { pin: '3', name: 'Emitter (E)', desc: 'Current leaves emitter (IE = IB + IC).' }
    ],
    workingPrinciple: 'Current-controlled bipolar junction transistor where a small base current IB controls a much larger collector current IC = β × IB across active, cutoff, and saturation regions.',
    specifications: [
      ['Type', 'NPN Silicon BJT'],
      ['Max Collector Current', '100 mA (BC547) / 800 mA (2N2222)'],
      ['Max Vce', '45 V (BC547)'],
      ['DC Gain (hFE / β)', '110 – 800'],
      ['Transition Freq. (fT)', '300 MHz']
    ],
    applications: ['CE, CB, and CC small-signal amplifiers', 'Low-side LED / relay switching', 'Oscillators and logic inverters'],
    advantages: ['High voltage gain in CE configuration', 'Low Vbe turn-on threshold (0.7 V)'],
    disadvantages: ['Draws continuous base drive current', 'Susceptible to thermal runaway without Re'],
    relatedExperiments: ['ce-amplifier', 'cb-amplifier', 'cc-amplifier', 'transistor-switch']
  },

  // 10. MOSFET
  {
    id: 'mosfet-irfz44n',
    name: 'N-Channel MOSFET (IRFZ44N)',
    category: 'MOSFET',
    package: 'TO-220',
    image: wm('MOSFET_transistors.jpg'),
    fallbackImage: wm('Transistor_-_1.jpg'),
    symbolSvg: S(`<line x1="28" y1="56" x2="72" y2="56"/><line x1="72" y1="24" x2="72" y2="66"/><line x1="82" y1="22" x2="82" y2="34"/><line x1="82" y1="39" x2="82" y2="51"/><line x1="82" y1="56" x2="82" y2="68"/><line x1="82" y1="28" x2="116" y2="28"/><line x1="116" y1="28" x2="116" y2="10"/><line x1="82" y1="45" x2="116" y2="45"/><line x1="116" y1="45" x2="116" y2="80"/><line x1="82" y1="62" x2="116" y2="62"/><polygon points="84,45 94,40 94,50" fill="#00e5ff" stroke="none"/><text x="20" y="54" fill="#94a3b8" stroke="none" font-size="10" font-family="monospace">G</text><text x="122" y="18" fill="#00e5ff" stroke="none" font-size="10" font-family="monospace">D</text><text x="122" y="76" fill="#00e5ff" stroke="none" font-size="10" font-family="monospace">S</text>`),
    circuitSvg: S(`<text x="108" y="15" fill="#38bdf8" stroke="none" font-size="9" font-family="monospace">12V</text><rect x="108" y="20" width="22" height="16" rx="2"/><text x="136" y="31" fill="#e2e8f0" stroke="none" font-size="8" font-family="monospace">Motor</text><line x1="119" y1="36" x2="119" y2="48"/><line x1="88" y1="44" x2="88" y2="66"/><line x1="94" y1="44" x2="94" y2="66"/><line x1="94" y1="48" x2="119" y2="48"/><line x1="94" y1="62" x2="119" y2="62"/><line x1="119" y1="62" x2="119" y2="80"/><line x1="40" y1="58" x2="88" y2="58"/><text x="14" y="61" fill="#fcd34d" stroke="none" font-size="8" font-family="monospace">PWM</text>`),
    pinout: [
      { pin: '1', name: 'Gate (G)', desc: 'Insulated voltage-controlled input (extremely high impedance).' },
      { pin: '2', name: 'Drain (D)', desc: 'Connected to load low side and TO-220 tab.' },
      { pin: '3', name: 'Source (S)', desc: 'Connected to power ground.' }
    ],
    workingPrinciple: 'Voltage-controlled field-effect transistor. Applying Vgs > Vth forms an inverted conductive silicon channel between Drain and Source with ultra-low on-resistance.',
    specifications: [
      ['Drain-Source Voltage', '55 V'],
      ['Continuous Id', '49 A'],
      ['Rds(on)', '17.5 mΩ'],
      ['Gate Threshold (Vgs th)', '2 V – 4 V']
    ],
    applications: ['PWM motor speed control', 'SMPS power switching', 'CMOS digital logic gates', 'Battery management switches'],
    advantages: ['Near-zero steady-state gate current', 'Ultra-fast switching and minimal Rds(on) loss'],
    disadvantages: ['Sensitive to ESD on the thin gate oxide'],
    relatedExperiments: ['transistor-switch']
  },

  // 11. JFET
  {
    id: 'jfet-2n5457',
    name: 'N-Channel JFET (BFW10 / 2N5457)',
    category: 'JFET',
    package: 'TO-92 / TO-72',
    image: wm('N-channel_JFET.JPG'),
    fallbackImage: wm('2N2222.jpg'),
    symbolSvg: S(`<line x1="28" y1="45" x2="78" y2="45"/><polygon points="78,45 66,40 66,50" fill="#00e5ff" stroke="none"/><line x1="78" y1="22" x2="78" y2="68"/><line x1="78" y1="28" x2="116" y2="28"/><line x1="116" y1="28" x2="116" y2="10"/><line x1="78" y1="62" x2="116" y2="62"/><line x1="116" y1="62" x2="116" y2="80"/><text x="18" y="42" fill="#94a3b8" stroke="none" font-size="10" font-family="monospace">G</text><text x="122" y="18" fill="#00e5ff" stroke="none" font-size="10" font-family="monospace">D</text><text x="122" y="76" fill="#00e5ff" stroke="none" font-size="10" font-family="monospace">S</text>`),
    circuitSvg: S(`<text x="108" y="14" fill="#38bdf8" stroke="none" font-size="9" font-family="monospace">+12V</text><line x1="116" y1="18" x2="116" y2="34"/><line x1="88" y1="28" x2="88" y2="64"/><line x1="88" y1="34" x2="116" y2="34"/><line x1="88" y1="58" x2="116" y2="58"/><line x1="116" y1="58" x2="116" y2="80"/><line x1="36" y1="46" x2="88" y2="46"/><text x="14" y="49" fill="#fcd34d" stroke="none" font-size="8" font-family="monospace">Vin</text>`),
    pinout: [
      { pin: '1', name: 'Drain (D)', desc: 'Main channel terminal connected to supply load.' },
      { pin: '2', name: 'Source (S)', desc: 'Common terminal for current exit.' },
      { pin: '3', name: 'Gate (G)', desc: 'Reverse-biased PN junction controlling channel width.' }
    ],
    workingPrinciple: 'Normally-ON depletion-mode device. Increasing reverse Vgs widens the depletion region, pinching off the conductive channel and reducing Id.',
    specifications: [
      ['Channel Type', 'N-Channel'],
      ['Idss', '1 mA – 5 mA (2N5457)'],
      ['Pinch-Off (Vgs off)', '−0.5 V to −6 V'],
      ['Input Impedance', '> 10⁹ Ω']
    ],
    applications: ['Ultra-low-noise audio preamps', 'RF front-end stages', 'Voltage-controlled resistors', 'Analog switches'],
    advantages: ['Extremely high input impedance', 'Very low noise figure'],
    disadvantages: ['Lower transconductance and gain than BJTs'],
    relatedExperiments: ['ce-amplifier']
  },

  // 12. Integrated Circuits
  {
    id: 'ic-dip14',
    name: 'DIP Integrated Circuits (ICs)',
    category: 'Integrated Circuits',
    package: 'DIP-8 / DIP-14 / DIP-16',
    image: wm('TexasInstruments_7400_chip,_view_and_element_placement.jpg'),
    fallbackImage: wm('SN7400_1965.jpg'),
    symbolSvg: S(`<rect x="52" y="16" width="76" height="58" rx="4" fill="rgba(0,229,255,0.08)"/><path d="M84 16 A6 6 0 0 0 96 16"/><path d="M32 28h20M32 45h20M32 62h20M128 28h20M128 45h20M128 62h20"/><text x="90" y="50" fill="#00e5ff" stroke="none" font-size="11" font-family="monospace" text-anchor="middle">IC</text>`),
    circuitSvg: S(`<rect x="58" y="16" width="64" height="58" rx="3" fill="rgba(59,130,246,0.12)"/><text x="90" y="48" fill="#f1f5f9" stroke="none" font-size="10" font-family="monospace" text-anchor="middle">DIP IC</text><line x1="28" y1="30" x2="58" y2="30"/><line x1="28" y1="60" x2="58" y2="60"/><line x1="122" y1="45" x2="152" y2="45"/><text x="12" y="33" fill="#94a3b8" stroke="none" font-size="8" font-family="monospace">IN</text><text x="155" y="48" fill="#00e5ff" stroke="none" font-size="8" font-family="monospace">OUT</text>`),
    pinout: [
      { pin: 'Notch', name: 'Pin 1 Marker', desc: 'Dot or notch marks Pin 1; count counter-clockwise around package.' },
      { pin: 'Vcc', name: 'Power Pin', desc: 'Typically highest pin (e.g., Pin 14 on DIP-14).' },
      { pin: 'GND', name: 'Ground Pin', desc: 'Typically bottom-left pin (e.g., Pin 7 on DIP-14).' }
    ],
    workingPrinciple: 'Integrates thousands to billions of transistors, resistors, and diodes on a single monolithic silicon die fabricated via photolithography.',
    specifications: [
      ['Supply Families', 'TTL (5 V) / CMOS (3 V–15 V)'],
      ['Package Pitch', '2.54 mm (breadboard friendly)'],
      ['Temp Range', '0°C to +70°C (commercial)']
    ],
    applications: ['Digital logic systems', 'Timers and oscillators', 'Amplifiers and regulators', 'Embedded computing'],
    advantages: ['Compact, reliable, and cost-effective', 'Replaces dozens of discrete parts'],
    disadvantages: ['Cannot be repaired internally if damaged'],
    relatedExperiments: ['logic-gates', 'half-adder', 'full-adder', 'four-bit-adder', 'timer-555-blink']
  },

  // 13. Op-Amps
  {
    id: 'opamp-lm741',
    name: 'LM741 Operational Amplifier',
    category: 'Op-Amps',
    package: 'DIP-8',
    image: wm('Lm741.png'),
    fallbackImage: wm('SN7400_1965.jpg'),
    symbolSvg: S(`<polygon points="56,16 56,74 128,45" fill="rgba(0,229,255,0.12)"/><line x1="22" y1="32" x2="56" y2="32"/><line x1="22" y1="58" x2="56" y2="58"/><line x1="128" y1="45" x2="162" y2="45"/><text x="64" y="36" fill="#00e5ff" stroke="none" font-size="13" font-family="monospace">−</text><text x="64" y="62" fill="#00e5ff" stroke="none" font-size="13" font-family="monospace">+</text>`),
    circuitSvg: S(`<polygon points="74,26 74,72 126,49" fill="rgba(0,229,255,0.12)"/><line x1="24" y1="38" x2="36" y2="38"/><polyline points="36,38 41,31 46,45 51,31 56,38"/><line x1="56" y1="38" x2="74" y2="38"/><line x1="64" y1="38" x2="64" y2="14"/><line x1="64" y1="14" x2="88" y2="14"/><polyline points="88,14 93,8 98,20 103,8 108,14"/><line x1="108" y1="14" x2="136" y2="14"/><line x1="136" y1="14" x2="136" y2="49"/><line x1="126" y1="49" x2="156" y2="49"/><line x1="62" y1="60" x2="74" y2="60"/><line x1="62" y1="60" x2="62" y2="78"/><line x1="52" y1="78" x2="72" y2="78"/><text x="98" y="6" fill="#fcd34d" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">Rf</text>`),
    pinout: [
      { pin: '1, 5', name: 'Offset Null', desc: 'Trimming input offset voltage.' },
      { pin: '2', name: 'Inverting Input (−)', desc: '180° phase-inverted input.' },
      { pin: '3', name: 'Non-Inverting Input (+)', desc: 'In-phase input.' },
      { pin: '4', name: '−Vcc (V−)', desc: 'Negative dual supply (e.g., −12 V).' },
      { pin: '6', name: 'Output', desc: 'Amplified single-ended output.' },
      { pin: '7', name: '+Vcc (V+)', desc: 'Positive dual supply (e.g., +12 V).' },
      { pin: '8', name: 'NC', desc: 'Not connected.' }
    ],
    workingPrinciple: 'Ultra-high-gain differential amplifier. With negative feedback, the inverting and non-inverting inputs track each other (“virtual short”), letting resistor ratios set exact closed-loop gain.',
    specifications: [
      ['Supply Voltage', '±5 V to ±18 V dual supply'],
      ['Open-Loop Gain', '~100,000 (100 dB)'],
      ['Gain-Bandwidth Product', '1 MHz'],
      ['Slew Rate', '0.5 V/µs'],
      ['Input Impedance', '~2 MΩ']
    ],
    applications: ['Inverting & non-inverting amplifiers', 'Schmitt trigger comparators', 'Active filters', 'Integrators & differentiators'],
    advantages: ['Predictable gain set purely by passive resistors', 'Built-in short-circuit protection'],
    disadvantages: ['Low slew rate; not rail-to-rail'],
    relatedExperiments: ['opamp-inv', 'opamp-non-inv', 'schmitt-trigger']
  },

  // 14. 555 Timer IC
  {
    id: 'ic-ne555',
    name: 'NE555 Precision Timer IC',
    category: '555 Timer IC',
    package: 'DIP-8',
    image: wm('NE555_DIP_&_SOIC.jpg'),
    fallbackImage: wm('Lm741.png'),
    symbolSvg: S(`<rect x="52" y="14" width="76" height="62" rx="5" fill="rgba(0,229,255,0.1)"/><text x="90" y="49" fill="#00e5ff" stroke="none" font-size="14" font-family="monospace" font-weight="bold" text-anchor="middle">NE555</text><line x1="28" y1="24" x2="52" y2="24"/><line x1="28" y1="45" x2="52" y2="45"/><line x1="28" y1="66" x2="52" y2="66"/><line x1="128" y1="24" x2="152" y2="24"/><line x1="128" y1="45" x2="152" y2="45"/><line x1="128" y1="66" x2="152" y2="66"/>`),
    circuitSvg: S(`<rect x="64" y="20" width="52" height="50" rx="3" fill="rgba(0,229,255,0.12)"/><text x="90" y="48" fill="#fff" stroke="none" font-size="10" font-family="monospace" text-anchor="middle">555</text><line x1="22" y1="30" x2="64" y2="30"/><text x="12" y="33" fill="#94a3b8" stroke="none" font-size="8" font-family="monospace">RC</text><line x1="116" y1="45" x2="148" y2="45"/><text x="148" y="38" fill="#00e5ff" stroke="none" font-size="8" font-family="monospace">Square</text><text x="90" y="84" fill="#94a3b8" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">f = 1.44 / ((R1+2R2)·C)</text>`),
    pinout: [
      { pin: '1', name: 'GND', desc: 'Ground reference (0 V).' },
      { pin: '2', name: 'TRIG', desc: 'Triggers output HIGH when < 1/3 Vcc.' },
      { pin: '3', name: 'OUT', desc: 'Push-pull square-wave output (up to 200 mA).' },
      { pin: '4', name: 'RESET', desc: 'Active-low reset; tie to Vcc when unused.' },
      { pin: '5', name: 'CTRL', desc: 'Control voltage (bypass with 10 nF to GND).' },
      { pin: '6', name: 'THRS', desc: 'Resets output LOW when > 2/3 Vcc.' },
      { pin: '7', name: 'DISCH', desc: 'Open-collector discharge pin for timing capacitor.' },
      { pin: '8', name: 'VCC', desc: 'Supply voltage (4.5 V to 16 V).' }
    ],
    workingPrinciple: 'Uses an internal 3×5 kΩ resistor divider, two comparators, an SR flip-flop, and a discharge transistor to produce precision delays (monostable) or continuous square waves (astable).',
    specifications: [
      ['Supply Voltage', '4.5 V to 16 V DC'],
      ['Max Output Current', '200 mA'],
      ['Max Frequency', '~500 kHz'],
      ['Duty Cycle (Astable)', '(R1 + R2) / (R1 + 2R2)']
    ],
    applications: ['LED flashers / blinkers', 'Tone & buzzer generators', 'PWM speed control', 'Debounced monostable timers'],
    advantages: ['Extremely robust and beginner friendly', 'Directly drives LEDs and small buzzers'],
    disadvantages: ['Cannot achieve <50% duty cycle without steering diode'],
    relatedExperiments: ['timer-555-blink']
  },

  // 15. Logic Gates
  {
    id: 'logic-gates-74xx',
    name: '74xx TTL Logic Gate ICs (AND/OR/NAND)',
    category: 'Logic Gates',
    package: 'DIP-14',
    image: wm('SN7400_1965.jpg'),
    fallbackImage: wm('7400_9N00.jpg'),
    symbolSvg: S(`<line x1="20" y1="30" x2="58" y2="30"/><line x1="20" y1="60" x2="58" y2="60"/><path d="M58 20h26a25 25 0 0 1 0 50H58z" fill="rgba(0,229,255,0.14)"/><circle cx="116" cy="45" r="5"/><line x1="121" y1="45" x2="160" y2="45"/><text x="79" y="49" fill="#00e5ff" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">NAND</text>`),
    circuitSvg: S(`<line x1="18" y1="30" x2="48" y2="30"/><line x1="18" y1="60" x2="48" y2="60"/><path d="M48 20h22a22 22 0 0 1 0 44H48z" fill="rgba(0,229,255,0.15)"/><line x1="92" y1="42" x2="114" y2="42"/><polygon points="114,32 114,52 132,42" fill="rgba(16,185,129,0.28)"/><line x1="132" y1="32" x2="132" y2="52"/><line x1="132" y1="42" x2="154" y2="42"/><text x="12" y="33" fill="#94a3b8" stroke="none" font-size="8" font-family="monospace">A</text><text x="12" y="63" fill="#94a3b8" stroke="none" font-size="8" font-family="monospace">B</text>`),
    pinout: [
      { pin: '1, 2', name: 'Gate 1 Inputs', desc: 'A and B logic inputs (TTL 0 V / 5 V).' },
      { pin: '3', name: 'Gate 1 Output', desc: 'Y = Boolean output.' },
      { pin: '7', name: 'GND', desc: '0 V ground reference.' },
      { pin: '14', name: 'VCC', desc: '+5 V regulated logic supply.' }
    ],
    workingPrinciple: 'Implements Boolean algebra operations (AND, OR, NOT, NAND, NOR, XOR, XNOR) using transistor switching stages.',
    specifications: [
      ['Supply Voltage (74LS)', '5 V ± 0.25 V'],
      ['Logic LOW / HIGH', '0–0.8 V / 2.0–5.0 V'],
      ['Propagation Delay', '~9 ns (74LS00)'],
      ['Series Examples', '7400 NAND, 7404 NOT, 7408 AND, 7432 OR, 7486 XOR']
    ],
    applications: ['Combinational adders & decoders', 'Sequential flip-flops & counters', 'Arithmetic Logic Units (ALU)', 'Digital control glue logic'],
    advantages: ['Deterministic digital noise immunity', 'Universal gates (NAND/NOR) build any Boolean function'],
    disadvantages: ['TTL consumes higher static current than CMOS'],
    relatedExperiments: ['logic-gates', 'half-adder', 'full-adder', 'four-bit-adder']
  },

  // 16. Microprocessors
  {
    id: 'mpu-8085',
    name: '8085 / 8086 Microprocessor IC',
    category: 'Microprocessors',
    package: 'DIP-40',
    image: wm('Intel_P8085AH-2.jpg'),
    fallbackImage: wm('Intel_D8085A.jpg'),
    symbolSvg: S(`<rect x="44" y="14" width="92" height="62" rx="4" fill="rgba(59,130,246,0.14)"/><text x="90" y="42" fill="#00e5ff" stroke="none" font-size="11" font-family="monospace" font-weight="bold" text-anchor="middle">MPU 8085</text><text x="90" y="58" fill="#94a3b8" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">ALU + CTRL</text><path d="M18 28h26M18 45h26M18 62h26M136 28h26M136 45h26M136 62h26"/>`),
    circuitSvg: S(`<rect x="20" y="22" width="44" height="46" rx="3" fill="rgba(0,229,255,0.12)"/><text x="42" y="48" fill="#fff" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">CPU</text><line x1="64" y1="34" x2="108" y2="34"/><line x1="64" y1="54" x2="108" y2="54"/><rect x="108" y="20" width="50" height="22" rx="2"/><text x="133" y="34" fill="#94a3b8" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">RAM</text><rect x="108" y="48" width="50" height="22" rx="2"/><text x="133" y="62" fill="#94a3b8" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">I/O</text>`),
    pinout: [
      { pin: '1–2', name: 'X1, X2', desc: 'Crystal clock input pins.' },
      { pin: '12–19', name: 'AD0–AD7', desc: 'Multiplexed address/data bus.' },
      { pin: '20 / 40', name: 'VSS / VCC', desc: '0 V ground and +5 V supply.' }
    ],
    workingPrinciple: 'General-purpose CPU that fetches instructions from external memory, decodes them, executes ALU/logic operations, and communicates via address, data, and control buses.',
    specifications: [
      ['Data Bus Width', '8-bit (8085) / 16-bit (8086)'],
      ['Address Bus', '16-bit (64 KB addressable)'],
      ['Clock Speed', '3–5 MHz (8085)'],
      ['Supply', '+5 V DC']
    ],
    applications: ['Microprocessor trainer kits', 'Foundational computer architecture labs', 'Legacy industrial controllers'],
    advantages: ['High external expandability for RAM/ROM/IO'],
    disadvantages: ['Requires external memory, latch, and peripheral chips'],
    relatedExperiments: ['four-bit-adder']
  },

  // 17. Microcontrollers
  {
    id: 'mcu-atmega328p',
    name: 'ATmega328P Microcontroller',
    category: 'Microcontrollers',
    package: 'DIP-28 / TQFP-32',
    image: wm('ATMEGA328P-PU.jpg'),
    fallbackImage: wm('TexasInstruments_7400_chip,_view_and_element_placement.jpg'),
    symbolSvg: S(`<rect x="44" y="14" width="92" height="62" rx="4" fill="rgba(0,229,255,0.1)"/><text x="90" y="42" fill="#00e5ff" stroke="none" font-size="10" font-family="monospace" font-weight="bold" text-anchor="middle">MCU</text><text x="90" y="57" fill="#94a3b8" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">CPU+RAM+FLASH</text><path d="M18 24h26M18 38h26M18 52h26M18 66h26M136 24h26M136 38h26M136 52h26M136 66h26"/>`),
    circuitSvg: S(`<rect x="52" y="18" width="76" height="54" rx="4" fill="rgba(0,229,255,0.12)"/><text x="90" y="41" fill="#fff" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">ATmega328P</text><text x="90" y="54" fill="#00e5ff" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">16 MHz</text><line x1="20" y1="32" x2="52" y2="32"/><line x1="128" y1="45" x2="160" y2="45"/>`),
    pinout: [
      { pin: '1', name: 'RESET', desc: 'Active-low chip reset.' },
      { pin: '7 / 8', name: 'VCC / GND', desc: '+5 V power and ground.' },
      { pin: '9–10', name: 'XTAL1 / XTAL2', desc: 'External 16 MHz crystal oscillator.' },
      { pin: '23–28', name: 'PC0–PC5', desc: '6-channel 10-bit ADC analog inputs.' }
    ],
    workingPrinciple: 'Single-chip embedded computer integrating CPU, Flash program memory, SRAM, EEPROM, timers, ADC, UART/SPI/I2C peripherals, and programmable GPIOs.',
    specifications: [
      ['Architecture', '8-bit AVR RISC'],
      ['Flash / SRAM', '32 KB / 2 KB'],
      ['Clock Speed', 'Up to 20 MHz'],
      ['Operating Voltage', '1.8 V – 5.5 V']
    ],
    applications: ['Embedded automation', 'Sensor nodes', 'Robotics controllers', 'Core chip inside Arduino Uno'],
    advantages: ['All-in-one standalone embedded controller', 'Low power sleep modes'],
    disadvantages: ['Limited RAM for heavy networking or graphics'],
    relatedExperiments: ['arduino-led']
  },

  // 18. Arduino
  {
    id: 'arduino-uno',
    name: 'Arduino Uno R3 Board',
    category: 'Arduino',
    package: 'Dev Board (68×53mm)',
    image: wm('Arduino_Uno_-_R3.jpg'),
    fallbackImage: wm('Arduino_UNO_+_HC-SR04_+_HC_05_+_breadboard_-_side_view_01.jpg'),
    symbolSvg: S(`<rect x="28" y="14" width="124" height="62" rx="6" fill="rgba(0,151,157,0.16)" stroke="#00e5ff"/><rect x="22" y="28" width="16" height="20" rx="2"/><text x="95" y="42" fill="#00e5ff" stroke="none" font-size="11" font-family="monospace" font-weight="bold" text-anchor="middle">ARDUINO</text><text x="95" y="56" fill="#94a3b8" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">UNO R3</text>`),
    circuitSvg: S(`<rect x="20" y="20" width="60" height="50" rx="4" fill="rgba(0,229,255,0.12)"/><text x="50" y="48" fill="#00e5ff" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">D13</text><line x1="80" y1="45" x2="96" y2="45"/><polyline points="96,45 101,37 106,53 111,37 116,45"/><line x1="116" y1="45" x2="128" y2="45"/><polygon points="128,36 128,54 146,45" fill="rgba(16,185,129,0.28)"/><line x1="146" y1="36" x2="146" y2="54"/><line x1="146" y1="45" x2="162" y2="45"/>`),
    pinout: [
      { pin: 'D0–D13', name: 'Digital I/O', desc: '14 digital pins (6 support PWM: 3,5,6,9,10,11).' },
      { pin: 'A0–A5', name: 'Analog Inputs', desc: '6 channels of 10-bit ADC (0–5 V).' },
      { pin: '5V / 3.3V', name: 'Power Rails', desc: 'Regulated board outputs for external circuits.' },
      { pin: 'GND', name: 'Ground', desc: 'Common reference ground (3 pins).' }
    ],
    workingPrinciple: 'Open-source prototyping board based on the ATmega328P with built-in USB-to-serial programmer, 5 V regulator, crystal oscillator, and easy C/C++ IDE ecosystem.',
    specifications: [
      ['Microcontroller', 'ATmega328P (5 V, 16 MHz)'],
      ['Digital / Analog Pins', '14 (6 PWM) / 6 ADC'],
      ['Input Voltage (Barrel)', '7 V – 12 V recommended'],
      ['USB Interface', 'Type-B via ATmega16U2']
    ],
    applications: ['Rapid prototyping', 'LED & display interfacing', 'Robotics & line followers', 'Academic lab projects'],
    advantages: ['Beginner-friendly IDE & huge library ecosystem', '5 V tolerant headers'],
    disadvantages: ['No built-in Wi-Fi or Bluetooth'],
    relatedExperiments: ['arduino-led', 'led-blink']
  },

  // 19. ESP32
  {
    id: 'esp32-devkit',
    name: 'ESP32 Wi-Fi + Bluetooth DevKit',
    category: 'ESP32',
    package: '30/38-Pin DevKit V1',
    image: wm('Espressif_ESP-WROOM-32_Wi-Fi_&_Bluetooth_Module.jpg'),
    fallbackImage: wm('Arduino_Uno_-_R3.jpg'),
    symbolSvg: S(`<rect x="34" y="14" width="112" height="62" rx="5" fill="rgba(59,130,246,0.14)"/><text x="90" y="42" fill="#00e5ff" stroke="none" font-size="12" font-family="monospace" font-weight="bold" text-anchor="middle">ESP32</text><text x="90" y="57" fill="#94a3b8" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">Wi-Fi · BLE</text><path d="M128 24 Q138 30 138 40" stroke="#fcd34d"/>`),
    circuitSvg: S(`<rect x="24" y="20" width="58" height="50" rx="4" fill="rgba(0,229,255,0.12)"/><text x="53" y="48" fill="#00e5ff" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">ESP32</text><line x1="82" y1="36" x2="112" y2="36"/><rect x="112" y="22" width="44" height="28" rx="3"/><text x="134" y="40" fill="#e2e8f0" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">Cloud</text>`),
    pinout: [
      { pin: '3V3 / GND', name: 'Logic Power', desc: 'Strict 3.3 V logic level (do NOT feed 5 V to GPIOs).' },
      { pin: 'GPIO 0–39', name: 'Multi-Function GPIOs', desc: 'PWM, touch, ADC, I2C, SPI, UART.' },
      { pin: 'EN', name: 'Enable / Reset', desc: 'Active-low hardware reset pin.' }
    ],
    workingPrinciple: 'Dual-core 32-bit Xtensa LX6 SoC with integrated 2.4 GHz Wi-Fi and Bluetooth Classic/BLE radio transceivers for connected IoT applications.',
    specifications: [
      ['CPU', 'Dual-core 32-bit @ 240 MHz'],
      ['Wireless', '802.11 b/g/n Wi-Fi + Bluetooth 4.2/BLE'],
      ['SRAM / Flash', '520 KB / 4 MB'],
      ['Logic Level', '3.3 V']
    ],
    applications: ['IoT smart home nodes', 'Cloud telemetry dashboards', 'Web servers on a chip', 'BLE wearables'],
    advantages: ['Powerful dual-core + built-in wireless at low cost'],
    disadvantages: ['3.3 V-only GPIOs require level shifting for 5 V sensors'],
    relatedExperiments: ['arduino-led']
  },

  // 20. Sensors
  {
    id: 'sensor-hcsr04',
    name: 'HC-SR04 Ultrasonic Distance Sensor',
    category: 'Sensors',
    package: 'PCB Module',
    image: wm('HC_SR04_Ultrasonic_Module.jpg'),
    fallbackImage: wm('HC_SR04_Ultrasonic_sensor_1480322_3_4_HDR_Enhancer.jpg'),
    symbolSvg: S(`<rect x="30" y="18" width="120" height="54" rx="6" fill="rgba(0,229,255,0.08)"/><circle cx="62" cy="45" r="16"/><circle cx="118" cy="45" r="16"/><text x="62" y="49" fill="#00e5ff" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">TX</text><text x="118" y="49" fill="#00e5ff" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">RX</text>`),
    circuitSvg: S(`<rect x="20" y="22" width="54" height="46" rx="3"/><text x="47" y="48" fill="#00e5ff" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">HC-SR04</text><line x1="74" y1="36" x2="108" y2="36"/><line x1="74" y1="54" x2="108" y2="54"/><rect x="108" y="22" width="48" height="46" rx="3"/><text x="132" y="48" fill="#e2e8f0" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">MCU</text>`),
    pinout: [
      { pin: '1', name: 'VCC', desc: '+5 V DC power supply.' },
      { pin: '2', name: 'TRIG', desc: '10 µs HIGH pulse triggers ultrasonic burst.' },
      { pin: '3', name: 'ECHO', desc: 'Outputs pulse width proportional to travel time.' },
      { pin: '4', name: 'GND', desc: '0 V ground.' }
    ],
    workingPrinciple: 'Transmits a 40 kHz ultrasonic burst and measures time-of-flight (t) for the echo to return: Distance = (speed of sound × t) / 2.',
    specifications: [
      ['Range', '2 cm to 400 cm'],
      ['Frequency', '40 kHz'],
      ['Supply Voltage', '5 V DC'],
      ['Accuracy', '±3 mm']
    ],
    applications: ['Obstacle-avoiding robots', 'Water tank level monitors', 'Parking distance sensors'],
    advantages: ['Non-contact measurement unaffected by ambient light'],
    disadvantages: ['Soft fabrics and angled surfaces scatter echoes'],
    relatedExperiments: ['arduino-led']
  },

  // 21. Displays
  {
    id: 'display-lcd16x2',
    name: '16×2 Character LCD Display',
    category: 'Displays',
    package: 'HD44780 Module',
    image: wm('16x2_LCD_Display.jpg'),
    fallbackImage: wm('7_Segment_LED.jpg'),
    symbolSvg: S(`<rect x="24" y="16" width="132" height="58" rx="4" fill="rgba(16,185,129,0.14)" stroke="#10b981"/><rect x="36" y="26" width="108" height="32" rx="2"/><text x="90" y="46" fill="#6ee7b7" stroke="none" font-size="10" font-family="monospace" text-anchor="middle">ELECTROQUEST</text>`),
    circuitSvg: S(`<rect x="20" y="20" width="52" height="50" rx="3"/><text x="46" y="48" fill="#e2e8f0" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">MCU</text><line x1="72" y1="30" x2="104" y2="30"/><line x1="72" y1="45" x2="104" y2="45"/><line x1="72" y1="60" x2="104" y2="60"/><rect x="104" y="20" width="54" height="50" rx="3"/><text x="131" y="48" fill="#6ee7b7" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">LCD 16x2</text>`),
    pinout: [
      { pin: '1–3', name: 'VSS / VDD / V0', desc: 'GND, +5 V, and contrast potentiometer pin.' },
      { pin: '4–6', name: 'RS / RW / E', desc: 'Register Select, Read/Write, Enable strobe.' },
      { pin: '7–14', name: 'D0–D7', desc: '8-bit or 4-bit parallel data bus.' },
      { pin: '15–16', name: 'A / K', desc: 'Backlight LED anode & cathode.' }
    ],
    workingPrinciple: 'Liquid crystals twist polarized light when voltage is applied across transparent ITO electrodes, forming 16 characters × 2 lines of 5×8 dot matrices.',
    specifications: [
      ['Resolution', '16 chars × 2 lines'],
      ['Controller', 'HD44780 compatible'],
      ['Supply', '5 V DC']
    ],
    applications: ['Digital multimeters', 'Sensor readouts', 'Menu interfaces'],
    advantages: ['Low power and crisp sunlight readability'],
    disadvantages: ['Parallel wiring uses many GPIOs without I2C backpack'],
    relatedExperiments: ['arduino-led']
  },

  // 22. Relays
  {
    id: 'relay-5v',
    name: 'Electromechanical Relay (5V SPDT)',
    category: 'Relays',
    package: 'Sugar-Cube PCB',
    image: wm('AutomotiveRelay.jpg'),
    fallbackImage: wm('Small_transformer_front.jpg'),
    symbolSvg: S(`<rect x="26" y="24" width="38" height="42" rx="3" fill="rgba(0,229,255,0.1)"/><line x1="26" y1="60" x2="64" y2="30"/><line x1="112" y1="24" x2="148" y2="24"/><line x1="112" y1="66" x2="148" y2="66"/><line x1="100" y1="45" x2="128" y2="26"/><circle cx="100" cy="45" r="3" fill="#00e5ff"/>`),
    circuitSvg: S(`<text x="14" y="48" fill="#fcd34d" stroke="none" font-size="8" font-family="monospace">BJT</text><line x1="34" y1="45" x2="64" y2="45"/><rect x="64" y="28" width="28" height="34" rx="2"/><text x="78" y="48" fill="#00e5ff" stroke="none" font-size="7" font-family="monospace" text-anchor="middle">COIL</text><line x1="110" y1="28" x2="148" y2="28"/><text x="128" y="20" fill="#e2e8f0" stroke="none" font-size="7" font-family="monospace" text-anchor="middle">AC Load</text>`),
    pinout: [
      { pin: '1–2', name: 'Coil', desc: 'Energizing coil (add flyback diode across coil!).' },
      { pin: '3', name: 'COM', desc: 'Common moving contact.' },
      { pin: '4', name: 'NO', desc: 'Normally Open contact (closes when energized).' },
      { pin: '5', name: 'NC', desc: 'Normally Closed contact.' }
    ],
    workingPrinciple: 'Low-power DC current through an electromagnet coil creates a magnetic field that pulls a mechanical armature to switch a high-power isolated AC/DC load.',
    specifications: [
      ['Coil Voltage', '5 V / 12 V DC'],
      ['Contact Rating', '10 A @ 250 V AC / 30 V DC'],
      ['Switch Config', 'SPDT (Single Pole Double Throw)']
    ],
    applications: ['Home automation AC switching', 'Motor direction reversal', 'Safety interlocks'],
    advantages: ['Complete galvanic isolation between control and load'],
    disadvantages: ['Mechanical contact wear and slower switching than MOSFETs'],
    relatedExperiments: ['transistor-switch']
  },

  // 23. Switches
  {
    id: 'switch-tactile',
    name: 'Tactile Push-Button & Toggle Switch',
    category: 'Switches',
    package: '4-Pin PCB Tact',
    image: wm('Tactile_switches.jpg'),
    fallbackImage: wm('AutomotiveRelay.jpg'),
    symbolSvg: S(`<line x1="20" y1="54" x2="66" y2="54"/><circle cx="66" cy="54" r="4"/><circle cx="114" cy="54" r="4"/><line x1="66" y1="42" x2="114" y2="42"/><line x1="90" y1="24" x2="90" y2="42"/><line x1="78" y1="24" x2="102" y2="24"/><line x1="114" y1="54" x2="160" y2="54"/>`),
    circuitSvg: S(`<text x="16" y="30" fill="#38bdf8" stroke="none" font-size="8" font-family="monospace">5V</text><line x1="34" y1="26" x2="68" y2="26"/><line x1="68" y1="26" x2="68" y2="46"/><circle cx="68" cy="46" r="3"/><circle cx="106" cy="46" r="3"/><line x1="68" y1="36" x2="106" y2="36"/><line x1="106" y1="46" x2="144" y2="46"/><text x="148" y="49" fill="#00e5ff" stroke="none" font-size="8" font-family="monospace">IN</text>`),
    pinout: [
      { pin: '1–2', name: 'Side A (Linked)', desc: 'Internally shorted pair.' },
      { pin: '3–4', name: 'Side B (Linked)', desc: 'Bridges to Side A while button is pressed.' }
    ],
    workingPrinciple: 'Makes or breaks electrical continuity using spring-loaded metal contacts. Momentary switches return when released; latching switches stay toggled.',
    specifications: [
      ['Contact Rating', '50 mA @ 12 V DC (tactile)'],
      ['Bounce Time', '1–5 ms (requires debounce in digital logic)'],
      ['Mechanical Life', '100,000+ cycles']
    ],
    applications: ['Reset buttons', 'Digital input triggers', 'Mode selection'],
    advantages: ['Simple zero-power manual control'],
    disadvantages: ['Mechanical contact bounce causes spurious digital pulses'],
    relatedExperiments: ['logic-gates', 'led-blink']
  },

  // 24. Motors
  {
    id: 'motor-dc',
    name: 'Brushed DC Motor (3–12V)',
    category: 'Motors',
    package: 'Cylindrical Can',
    image: wm('3V_DC_Motor.jpg'),
    fallbackImage: wm('DC_motor.JPG'),
    symbolSvg: S(`<line x1="20" y1="45" x2="62" y2="45"/><circle cx="90" cy="45" r="28" fill="rgba(0,229,255,0.1)"/><text x="90" y="52" fill="#00e5ff" stroke="none" font-size="18" font-family="monospace" font-weight="bold" text-anchor="middle">M</text><line x1="118" y1="45" x2="160" y2="45"/>`),
    circuitSvg: S(`<text x="16" y="48" fill="#38bdf8" stroke="none" font-size="8" font-family="monospace">PWM</text><line x1="40" y1="45" x2="72" y2="45"/><circle cx="96" cy="45" r="18"/><text x="96" y="50" fill="#00e5ff" stroke="none" font-size="12" font-family="monospace" text-anchor="middle">M</text><line x1="114" y1="45" x2="146" y2="45"/>`),
    pinout: [
      { pin: '1 (+)', name: 'Positive Terminal', desc: 'Reversing polarity reverses shaft rotation direction.' },
      { pin: '2 (−)', name: 'Negative Terminal', desc: 'Return path to driver / ground.' }
    ],
    workingPrinciple: 'Converts electrical energy into rotary mechanical torque via Lorentz force (F = BIL) acting on current-carrying armature windings inside a permanent magnet stator.',
    specifications: [
      ['Operating Voltage', '3 V to 12 V DC'],
      ['No-Load Speed', '3,000 – 12,000 RPM'],
      ['Stall Current', '0.5 A to 2.5 A']
    ],
    applications: ['Wheeled robots', 'Cooling fans', 'Actuators & pumps'],
    advantages: ['Simple speed control via PWM', 'Easy direction reversal with H-bridge'],
    disadvantages: ['Brush wear and inductive back-EMF spikes'],
    relatedExperiments: ['transistor-switch']
  },

  // 25. Power Supply Components
  {
    id: 'regulator-7805',
    name: 'LM7805 Linear Voltage Regulator',
    category: 'Power Supply Components',
    package: 'TO-220',
    image: wm('LM7805C_5_Volt_Regulator.jpg'),
    fallbackImage: wm('Regulador_7805.jpg'),
    symbolSvg: S(`<rect x="52" y="20" width="76" height="44" rx="4" fill="rgba(0,229,255,0.12)"/><text x="90" y="46" fill="#00e5ff" stroke="none" font-size="11" font-family="monospace" text-anchor="middle">7805</text><line x1="20" y1="36" x2="52" y2="36"/><line x1="128" y1="36" x2="160" y2="36"/><line x1="90" y1="64" x2="90" y2="80"/>`),
    circuitSvg: S(`<text x="10" y="39" fill="#fcd34d" stroke="none" font-size="8" font-family="monospace">9V</text><line x1="28" y1="36" x2="58" y2="36"/><rect x="58" y="22" width="60" height="28" rx="3"/><text x="88" y="40" fill="#00e5ff" stroke="none" font-size="9" font-family="monospace" text-anchor="middle">7805</text><line x1="118" y1="36" x2="152" y2="36"/><text x="152" y="30" fill="#6ee7b7" stroke="none" font-size="8" font-family="monospace">5V</text><line x1="88" y1="50" x2="88" y2="74"/><line x1="74" y1="74" x2="102" y2="74"/>`),
    pinout: [
      { pin: '1', name: 'IN', desc: 'Unregulated DC input (7.5 V to 35 V).' },
      { pin: '2', name: 'GND', desc: 'Common ground (and metal tab).' },
      { pin: '3', name: 'OUT', desc: 'Stable regulated +5.0 V DC output.' }
    ],
    workingPrinciple: 'Continuously adjusts an internal series pass transistor using a bandgap reference and error amplifier to maintain a rock-steady +5 V output.',
    specifications: [
      ['Output Voltage', '+5.0 V ±4%'],
      ['Max Current', '1 A (with heatsink)'],
      ['Dropout Voltage', '~2 V'],
      ['Protections', 'Thermal shutdown & short-circuit limit']
    ],
    applications: ['Regulated DC bench supplies', 'Logic rail power for 74xx & Arduino'],
    advantages: ['Very low output ripple and noise', 'Only 2 bypass capacitors required'],
    disadvantages: ['Dissipates excess (Vin − 5V)×I as heat'],
    relatedExperiments: ['regulated-psu', 'bridge-rectifier']
  },

  // 26. Communication Modules
  {
    id: 'comm-hc05',
    name: 'HC-05 Bluetooth Serial Module',
    category: 'Communication Modules',
    package: '6-Pin Wireless Module',
    image: wm('BorNE.NEUC.hc-05.jpg'),
    fallbackImage: wm('Espressif_ESP-WROOM-32_Wi-Fi_&_Bluetooth_Module.jpg'),
    symbolSvg: S(`<rect x="38" y="16" width="104" height="58" rx="6" fill="rgba(59,130,246,0.14)"/><path d="M90 26l12 10-22 18 10 8V26l12 24-12 12" stroke="#00e5ff" fill="none"/>`),
    circuitSvg: S(`<rect x="20" y="24" width="48" height="42" rx="3"/><text x="44" y="48" fill="#00e5ff" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">HC-05</text><line x1="68" y1="36" x2="112" y2="36"/><line x1="68" y1="54" x2="112" y2="54"/><text x="90" y="31" fill="#94a3b8" stroke="none" font-size="7" font-family="monospace" text-anchor="middle">TX→RX</text><text x="90" y="66" fill="#94a3b8" stroke="none" font-size="7" font-family="monospace" text-anchor="middle">RX←TX</text><rect x="112" y="24" width="48" height="42" rx="3"/><text x="136" y="48" fill="#e2e8f0" stroke="none" font-size="8" font-family="monospace" text-anchor="middle">MCU</text>`),
    pinout: [
      { pin: 'VCC / GND', name: 'Power', desc: '3.6 V – 6 V supply.' },
      { pin: 'TXD / RXD', name: 'UART', desc: 'Serial transmit / receive (3.3 V logic).' },
      { pin: 'EN / STATE', name: 'Control', desc: 'AT command mode & connection indicator.' }
    ],
    workingPrinciple: 'Bridges wireless Bluetooth 2.0+EDR RF signals directly to a transparent UART serial stream.',
    specifications: [
      ['Standard', 'Bluetooth 2.0 + EDR'],
      ['Range', '~10 meters (Class 2)'],
      ['Default Baud', '9600 bps']
    ],
    applications: ['Wireless robot control', 'Smartphone telemetry apps', 'Wireless sensor logging'],
    advantages: ['Simple drop-in serial cable replacement'],
    disadvantages: ['Higher power draw than BLE'],
    relatedExperiments: ['arduino-led']
  },

  // 27. Connectors
  {
    id: 'conn-headers',
    name: 'Pin Headers & Jumper Wires',
    category: 'Connectors',
    package: '2.54mm Pitch',
    image: wm('A_few_Jumper_Wires.jpg'),
    fallbackImage: wm('Electronic-Axial-Lead-Resistors-Array.jpg'),
    symbolSvg: S(`<line x1="20" y1="30" x2="72" y2="30"/><circle cx="78" cy="30" r="6"/><path d="M98 20 L84 30 L98 40"/><line x1="98" y1="30" x2="160" y2="30"/><line x1="20" y1="60" x2="72" y2="60"/><circle cx="78" cy="60" r="6"/><path d="M98 50 L84 60 L98 70"/><line x1="98" y1="60" x2="160" y2="60"/>`),
    circuitSvg: S(`<line x1="24" y1="45" x2="72" y2="45"/><rect x="72" y="37" width="16" height="16" rx="2" fill="rgba(0,229,255,0.2)"/><rect x="92" y="37" width="16" height="16" rx="2"/><line x1="108" y1="45" x2="156" y2="45"/>`),
    pinout: [
      { pin: 'M', name: 'Male Pin', desc: 'Square 0.64 mm post for breadboards and sockets.' },
      { pin: 'F', name: 'Female Socket', desc: 'Spring-contact housing.' }
    ],
    workingPrinciple: 'Provides removable, low-resistance mechanical and electrical interconnects between PCBs, breadboards, and modules.',
    specifications: [
      ['Pitch', '2.54 mm (0.1 inch)'],
      ['Current Rating', '1 A – 3 A per pin'],
      ['Contact Plating', 'Tin / Gold flash']
    ],
    applications: ['Breadboard prototyping', 'Module interconnects', 'Programming headers (ICSP/UART)'],
    advantages: ['Reusable and solderless prototyping'],
    disadvantages: ['Higher contact resistance than soldered joints'],
    relatedExperiments: ['led-blink', 'logic-gates']
  },

  // 28. PCB Components
  {
    id: 'pcb-breadboard',
    name: 'Solderless Breadboard & FR4 PCB',
    category: 'PCB Components',
    package: '830-Point Tie Strip',
    image: wm('400_points_breadboard.jpg'),
    fallbackImage: wm('Arduino_UNO_+_HC-SR04_+_HC_05_+_breadboard_-_side_view_01.jpg'),
    symbolSvg: S(`<rect x="22" y="16" width="136" height="58" rx="4" fill="rgba(0,229,255,0.08)"/><line x1="28" y1="26" x2="152" y2="26" stroke="#f43f5e"/><line x1="28" y1="64" x2="152" y2="64" stroke="#3b82f6"/><line x1="28" y1="45" x2="152" y2="45" stroke-dasharray="4 4" stroke-opacity="0.5"/>`),
    circuitSvg: S(`<rect x="22" y="18" width="136" height="54" rx="3"/><path d="M40 30v12M55 30v12M70 30v12M85 30v12M100 30v12M115 30v12M130 30v12" stroke="#00e5ff" stroke-opacity="0.6"/><path d="M40 50v12M55 50v12M70 50v12M85 50v12M100 50v12M115 50v12M130 50v12" stroke="#3b82f6" stroke-opacity="0.6"/>`),
    pinout: [
      { pin: 'Power Rails', name: '+ / − Horizontal Buses', desc: 'Continuous horizontal strips along top and bottom.' },
      { pin: 'Terminal Strips', name: 'a–e / f–j Vertical Clips', desc: '5 holes per vertical column connected internally.' }
    ],
    workingPrinciple: 'Internal phosphor-bronze spring clips connect groups of holes without solder, while etched copper traces on FR4 PCBs form permanent circuits.',
    specifications: [
      ['Tie Points', '400 / 830 holes'],
      ['Grid Pitch', '2.54 mm'],
      ['Max Voltage / Current', '30 V / 1 A recommended']
    ],
    applications: ['Temporary circuit prototyping', 'College lab practicals', 'Custom PCB layout & assembly'],
    advantages: ['Instant component swapping with zero soldering'],
    disadvantages: ['Stray capacitance limits high-frequency RF work'],
    relatedExperiments: ['led-blink', 'half-wave-rectifier', 'timer-555-blink', 'logic-gates']
  },

  // 29. Other Electronic Components
  {
    id: 'other-potentiometer',
    name: 'Potentiometer (10kΩ Variable Resistor)',
    category: 'Other Components',
    package: 'Rotary 3-Pin (WH148)',
    image: wm('Potentiometer.jpg'),
    fallbackImage: 'assets/images/comp-resistor.jpg',
    symbolSvg: S(`<line x1="18" y1="54" x2="46" y2="54"/><polyline points="46,54 54,36 68,72 82,36 96,72 110,36 124,72 132,54"/><line x1="132" y1="54" x2="162" y2="54"/><line x1="89" y1="14" x2="89" y2="38"/><polygon points="82,30 89,40 96,30" fill="#00e5ff" stroke="none"/>`),
    circuitSvg: S(`<text x="18" y="20" fill="#38bdf8" stroke="none" font-size="8" font-family="monospace">+V</text><line x1="36" y1="16" x2="62" y2="16"/><line x1="62" y1="16" x2="62" y2="74"/><rect x="54" y="28" width="16" height="36" rx="2"/><line x1="62" y1="74" x2="62" y2="82"/><line x1="50" y1="82" x2="74" y2="82"/><line x1="72" y1="46" x2="128" y2="46"/><text x="132" y="49" fill="#00e5ff" stroke="none" font-size="9" font-family="monospace">Vout</text>`),
    pinout: [
      { pin: '1', name: 'End A', desc: 'One fixed end of resistive track (e.g., GND).' },
      { pin: '2', name: 'Wiper (Middle)', desc: 'Movable sliding output producing variable voltage.' },
      { pin: '3', name: 'End B', desc: 'Opposite fixed end of resistive track (e.g., +Vcc).' }
    ],
    workingPrinciple: 'A rotating wiper slides across a resistive carbon track, smoothly dividing voltage between terminals 1 and 3.',
    specifications: [
      ['Resistance', '10 kΩ linear (B10K)'],
      ['Power Rating', '0.5 W'],
      ['Rotation Angle', '270° – 300°']
    ],
    applications: ['LCD contrast tuning', 'Volume & brightness control', 'Adjustable sensor calibration'],
    advantages: ['Simple continuous analog control'],
    disadvantages: ['Mechanical track wear introduces noise over time'],
    relatedExperiments: ['opamp-inv', 'schmitt-trigger']
  }
];
