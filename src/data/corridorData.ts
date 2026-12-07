export interface CadReferencePlate {
  id: string;
  title: string;
  badge: string;
  src: string;
  caption: string;
  highlightedZones: number[];
}

export const CAD_REFERENCE_PLATES: CadReferencePlate[] = [
  {
    id: 'plate-cad-iso',
    title: 'Annotated 3D Isometric CAD Blueprint',
    badge: 'CAD Isometric Spec',
    src: '/assets/aistudio/image_2556a0c4.png',
    caption:
      'Complete engineering cross-section from the Kalinga Solar Welcome Archway and piezoelectric deceleration strips through the Pahala Glass Aviary, SUM Hospital Drone Vertiport, 360° Rotating Showroom, Pahala Rasagola Arcade, WPC Canal Eco-Deck, Floating Solar Arrays, and IS 16014 Gabion Retaining Walls.',
    highlightedZones: [1, 2, 4, 5, 6, 9, 10, 11],
  },
  {
    id: 'plate-aerial-masterplan',
    title: 'Twin-City Corridor Aerial Masterplan',
    badge: 'Aerial Masterplan',
    src: '/assets/aistudio/image_c1dbb6ca.png',
    caption:
      'Bird’s-eye perspective across the 6-lane divided NH-16 spine: Toll-Gate EV Hub and DOOH Bio-Wall on the west margin, mono-pole solar canopies down the central median, Puri Main Canal floating solar leading to the Kathajodi–Kuakhai river bridges, and the Rasagola Arcade, 360° Auto Drum, and Smart Vendor Plaza on the east frontage.',
    highlightedZones: [1, 4, 6, 8, 9, 10, 11],
  },
  {
    id: 'plate-zone1-ev',
    title: 'Zone 1 Toll-Gate Culinary & Fast-EV Hub',
    badge: 'Mobility & Energy Detail',
    src: '/assets/aistudio/image_8db19cf6.png',
    caption:
      'Architectural study of the Odisha Culinary acoustic-glass lounge beneath a pitched photovoltaic roof, flanked by 150 kW DC fast-charging solar bays, vertical living bio-filters, and zero-delay express drive-thru lanes adjacent to the highway toll plaza.',
    highlightedZones: [1],
  },
  {
    id: 'plate-mid-corridor',
    title: 'Mid-Corridor Bio-Wall, FOB Pods & Health Frontage',
    badge: 'Street-Level Render',
    src: '/assets/aistudio/image_6fcc4aac.png',
    caption:
      'Street-level view of the Zoological/Botanical LED Bio-Wall and Decathlon glass recreational play pods on the left, continuous median solar wings overhead, and SUM Hospital open-air consultation canopies, the 360° glass car drum, and Dhaba hydroponic bays on the right.',
    highlightedZones: [2, 3, 4, 5, 6, 7],
  },
];

export interface CorridorZone {
  id: string;
  index: number;
  shortName: string;
  name: string;
  locationContext: string;
  category: 'Mobility & Energy' | 'Ecology & Wellness' | 'Commerce & Culture' | 'Waterfront & Resilience';
  summary: string;
  storyTitle: string;
  engineeringEssay: string;
  referencePlateId: string;
  specs: string[];
  capexCr: number;
  opexCr: number;
  annualRevenueCr: number;
  paybackYears: number;
  worldPos: [number, number, number];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  accentHex: string;
}

export interface CashflowYear {
  year: number;
  grossRevenueCr: number;
  nhaiShareCr: number;
  opexCr: number;
  ebitdaCr: number;
  cumulativeNetCr: number;
}

export interface ClearanceItem {
  id: string;
  authority: string;
  clearance: string;
  targetWindow: string;
  status: 'Ready for Filing' | 'Technical Spec Complete' | 'In Pre-Consultation';
}

export const CORRIDOR_OVERVIEW = {
  title: 'NH-16 Twin-City Eco-Smart Corridor',
  subtitle: 'Cuttack-Gopalpur to Khandagiri-Bhubaneswar · 35 km MoRTH / NHAI Pilot Twin',
  attribution: 'Powered by Vasuki-Indicus-AI',
  corridorLengthKm: 35,
  totalCapexCr: 118.45,
  annualOpexCr: 12.30,
  annualGrossRevenueCr: 34.20,
  annualEbitdaCr: 21.90,
  nhaiRevenueSharePct: 12,
  concessionYears: 20,
  blendedPaybackYears: 5.1,
  windStandard: 'IS 875 (Part 3) Wind Zone V (200 km/h)',
  solarSpineCapacityMw: 6.4,
};

export const CORRIDOR_ZONES: CorridorZone[] = [
  {
    id: 'zone-1',
    index: 1,
    shortName: 'Kalinga Arch & EV',
    name: 'Kalinga Solar Arch, Toll Cafeteria & EV Hub',
    locationContext: 'Km 0.5 · Cuttack-Gopalpur Entry & Highway Plazas',
    category: 'Mobility & Energy',
    summary:
      'Iconic Kalinga Solar Welcome Arch spanning the highway gateway alongside an STC 41 dB acoustic cafeteria, 3-minute drive-thru pickup lane, piezoelectric toll-approach energy strips, and 150 kW DC fast EV chargers.',
    storyTitle: 'Chapter I · Where Kinetic Braking Meets the Kalinga Sun',
    engineeringEssay:
      'Every journey from Cuttack-Gopalpur begins beneath a carved sandstone-and-steel Kalinga Solar Welcome Arch whose Konark-inspired crest doubles as a photovoltaic bridge over six active lanes. As heavy trucks and commuters decelerate toward the toll apron, embedded piezoelectric transducer strips beneath the wearing course convert mechanical braking energy into trickle power for plaza telemetry and beacon lighting. Just off the main carriageway behind IRC:119 W-beam crash barriers, weary drivers slip into an STC 41 dB double-glazed Odisha Culinary lounge—hushing 85 dBA highway roar to library quiet—while 150 kW DC fast chargers replenish EV batteries under a pitched solar canopy in the time it takes to finish a filter coffee.',
    referencePlateId: 'plate-zone1-ev',
    specs: [
      'Kalinga Solar Welcome Arch Spanning 6-Lane Entry',
      'Asymmetrical DGU Acoustic Lounge (STC 41 dB)',
      'Piezoelectric Vibration Energy Strips on Toll Approaches',
      '150 kW DC Fast EV Chargers + IRC:119 W-Beam Shield',
    ],
    capexCr: 7.50,
    opexCr: 0.90,
    annualRevenueCr: 3.20,
    paybackYears: 3.8,
    worldPos: [-36, 0, 128],
    cameraPos: [-12, 26, 174],
    cameraTarget: [-14, 5, 132],
    accentHex: '#F59E0B',
  },
  {
    id: 'zone-2',
    index: 2,
    shortName: 'Glass Aviary',
    name: 'Pahala Glass Aviary & Medicinal Gardens',
    locationContext: 'Km 8.2 · Pahala High-Rise & Residential Belt',
    category: 'Ecology & Wellness',
    summary:
      'Climate-controlled transparent acoustic glass pavilions housing indigenous Odisha medicinal flora, flowering hedges, and a quiet urban sanctuary for native songbirds.',
    storyTitle: 'Chapter II · A Whisper-Quiet Dome of Songbirds and Healing Flora',
    engineeringEssay:
      'At Km 8.2 in Pahala, where dense apartment towers press against exhaust plumes, the corridor exhales through a hemispherical geodesic glass aviary engineered to survive 200 km/h Wind Zone V cyclones. Asymmetrical PVB-laminated acoustic glazing drops traffic rumble by 41 decibels, creating an unexpected micro-forest where indigenous neem, tulsi, and ashwagandha beds thrive under evaporative misting held between 24°C and 27°C. Native songbirds wheel inside the sunlit dome while particulate bio-filters scrub highway PM2.5 and storm runoff feeds perimeter bioswales—turning dead service-road margin into a living lung for Pahala’s families.',
    referencePlateId: 'plate-cad-iso',
    specs: [
      '24°C–27°C Evaporative Micro-Climate Control',
      'Acoustic PVB Laminated Glass (STC 41 dB)',
      'Particulate Bio-Filtration & Bioswale Irrigation',
      'Wind Zone V (200 km/h) Curved Geodesic Frame',
    ],
    capexCr: 4.80,
    opexCr: 0.55,
    annualRevenueCr: 1.10,
    paybackYears: 6.5,
    worldPos: [38, 0, 114],
    cameraPos: [68, 20, 145],
    cameraTarget: [38, 5, 114],
    accentHex: '#10B981',
  },
  {
    id: 'zone-3',
    index: 3,
    shortName: 'FOB Play Pods',
    name: 'Decathlon & FOB Glass Play Pods',
    locationContext: 'Km 12.4 · Decathlon Frontage & Pedestrian Overpasses',
    category: 'Commerce & Culture',
    summary:
      'Modular glass-house recreational pods beside an IRC-6 Foot Overbridge equipped with chess, carrom, and foosball tables to boost safe pedestrian overpass usage.',
    storyTitle: 'Chapter III · Designing Joy So Pedestrians Actually Use the Bridge',
    engineeringEssay:
      'Highway Foot Overbridges routinely fail not from poor concrete, but from human psychology—bleak stairwells feel isolated and uninviting, pushing pedestrians back across fast-moving medians. Outside Decathlon at Km 12.4, a 42-meter clear-span steel truss FOB anchors a cluster of solar-lit 6063-T6 anodized aluminum and tempered glass Play Pods. Inside, commuters and students pause over chess, carrom, and foosball tables visible right from the service promenade, creating natural eyes-on-the-street surveillance that keeps the barrier-free ramps bustling after dusk and eliminates jaywalking fatalities.',
    referencePlateId: 'plate-mid-corridor',
    specs: [
      '42 m Clear-Span Steel Truss Pedestrian FOB',
      '6063-T6 Marine Anodized Aluminum & Tempered Glass',
      'Indoor Chess, Carrom & Foosball Play Pods',
      'Solar Rooftop Lighting & Barrier-Free Ramps',
    ],
    capexCr: 3.60,
    opexCr: 0.45,
    annualRevenueCr: 1.25,
    paybackYears: 4.5,
    worldPos: [26, 0, 82],
    cameraPos: [56, 22, 110],
    cameraTarget: [8, 6, 82],
    accentHex: '#38BDF8',
  },
  {
    id: 'zone-4',
    index: 4,
    shortName: 'Bio-Wall & VAWT',
    name: 'Zoological/Botanical Wall, Median Solar & VAWT',
    locationContext: 'Km 14.0 · Continuous 35 km Corridor Spine',
    category: 'Ecology & Wellness',
    summary:
      'Vertical botanical corridor walls topped with IP66 outdoor LED DOOH screens displaying Odisha wildlife, paired with 3 MW elevated median solar canopies and vehicle-draft Vertical-Axis Wind Turbines (VAWT).',
    storyTitle: 'Chapter IV · The 35 km Energy Spine & Living Odisha Canvas',
    engineeringEssay:
      'Running continuously down the central divider and western boundary, Zone 4 is the structural backbone that turns a passive asphalt strip into a 3 MW clean-power generator. Hot-dip galvanized mono-poles (85-micron HDG steel) lift solar wings above glare height, while hydraulic stow actuators flatten every panel to a 0° aerodynamic lock within minutes of a Bay of Bengal cyclone alert. Between canopies, helical Vertical-Axis Wind Turbines spin effortlessly in the turbulent wake of passing buses and trucks, while towering hydroponic bio-walls embedded with 7,000-nit IP66 DOOH screens showcase Similipal tigers and Konark heritage—monetizing ₹9.80 Cr/yr in civic media while shading commuters below.',
    referencePlateId: 'plate-mid-corridor',
    specs: [
      'P5 IP66 Outdoor LED DOOH Screens (7,000 nits)',
      '3 MW Elevated Mono-Pole Solar Canopies (Stow-Flat)',
      'Vehicle-Draft Vertical-Axis Wind Turbines (VAWT)',
      '85-Micron HDG Steel + Rainwater Bioswales',
    ],
    capexCr: 32.00,
    opexCr: 3.10,
    annualRevenueCr: 9.80,
    paybackYears: 4.2,
    worldPos: [-48, 0, 72],
    cameraPos: [-10, 18, 98],
    cameraTarget: [-34, 6, 72],
    accentHex: '#10B981',
  },
  {
    id: 'zone-5',
    index: 5,
    shortName: 'Health & Drone Pad',
    name: 'SUM Hospital Pods & Medical Drone Vertiport',
    locationContext: 'Km 17.5 · SUM Hospital & Medical Cluster Frontage',
    category: 'Ecology & Wellness',
    summary:
      'Shaded open-air patient triage and telehealth pods surrounded by medicinal greenery, anchored by an autonomous medical drone vertiport linking the Toll Plaza emergency bay to SUM Hospital.',
    storyTitle: 'Chapter V · Golden-Hour Airway & Healing Garden Frontage',
    engineeringEssay:
      'When trauma strikes on a congested highway, minutes spent in gridlock decide outcomes. Opposite SUM Hospital at Km 17.5, four tensioned PTFE membrane triage pods sit amid cooling medicinal hedges, backed by a 72-hour solar microgrid so tele-diagnostics never go dark during cyclone grid outages. Crowning the clinical deck is an elevated DGCA-aligned Medical Drone Vertiport: autonomous quadrotors lift off from the Toll Plaza emergency bay, glide above highway traffic at 60 km/h, and touch down on the illuminated H-pad in under four minutes carrying blood units, anti-venom, or automated defibrillators directly to hospital trauma teams.',
    referencePlateId: 'plate-cad-iso',
    specs: [
      'Autonomous Medical Drone Vertiport & Shuttle Corridor',
      '4-Bay Triage & Tele-Medicine Diagnostic Pods',
      '200 km/h Tensile Membrane & Acoustic Green Shield',
      '72-Hour Solar Battery Microgrid Backup',
    ],
    capexCr: 3.20,
    opexCr: 0.40,
    annualRevenueCr: 0.95,
    paybackYears: 4.8,
    worldPos: [38, 0, 40],
    cameraPos: [68, 20, 68],
    cameraTarget: [38, 5, 40],
    accentHex: '#10B981',
  },
  {
    id: 'zone-6',
    index: 6,
    shortName: '360° Showroom',
    name: '360° Rotating Glass Auto Showrooms',
    locationContext: 'Km 19.8 · Rasulgarh–Khandagiri Automobile Belt',
    category: 'Commerce & Culture',
    summary:
      'Cylindrical curtain-wall glass pavilions featuring motorized 6.0 m, 4-ton 360-degree turntables showcasing flagship EVs and motorcycles 24/7 to highway commuters.',
    storyTitle: 'Chapter VI · Kinetic Glass Theater on the Automobile Belt',
    engineeringEssay:
      'Along the Rasulgarh–Khandagiri auto belt at Km 19.8, traditional dealerships hide behind deep setbacks and dusty parking lots. Here, a double-curved low-E glass drum steps right up to the landscaped service margin like a jewel box in motion. Inside, a flush-mounted 6.0-meter precision turntable rated for 4.0-ton SUVs rotates silently on a 2.2 kW IP65 helical-gear VFD drive, presenting flagship electric vehicles in full 360-degree relief to 90,000 daily commuters. A glazed skybridge links the cylindrical rotunda to the rear service wing while infrared perimeter curtains protect visitors stepping onto the rotating deck.',
    referencePlateId: 'plate-aerial-masterplan',
    specs: [
      '6.0 m Diameter Flush Turntable (4.0-Ton Payload)',
      '2.2 kW IP65 Helical Gear Motor + VFD Control',
      'Wind Zone V Double-Curved Low-E Structural Glass',
      'Skybridge Link & Infrared Safety Curtain',
    ],
    capexCr: 6.50,
    opexCr: 0.75,
    annualRevenueCr: 2.60,
    paybackYears: 3.5,
    worldPos: [40, 0, 2],
    cameraPos: [72, 22, 32],
    cameraTarget: [40, 7, 2],
    accentHex: '#F59E0B',
  },
  {
    id: 'zone-7',
    index: 7,
    shortName: 'Hydro Dhaba',
    name: 'Dhaba Hydroponic Mini Greenhouses',
    locationContext: 'Km 22.1 · Roadside Dhabas & Eateries Along NH-16',
    category: 'Ecology & Wellness',
    summary:
      'Soil-free NFT hydroponic greenhouses attached directly to Odisha highway dhabas, cultivating zero-pesticide greens live for traveler dining.',
    storyTitle: 'Chapter VII · Zero-Kilometer Harvest Beside the Highway Dhaba',
    engineeringEssay:
      'Roadside dhabas are the cultural hearth of Indian highways, yet their produce travels hundreds of kilometers through cold chains before hitting the tawa. At Km 22.1, terracotta-roofed dining pavilions pair seamlessly with glowing glasshouse NFT hydroponic bays. Inside closed-loop food-grade uPVC gullies, automated EC/pH sensors circulate nutrient mist using 90% less water than open fields, bathed at night in magenta-white full-spectrum LEDs. Travelers watch crisp spinach, basil, and microgreens harvested five meters from their table—turning routine highway pit-stops into agritech showcases.',
    referencePlateId: 'plate-mid-corridor',
    specs: [
      'Closed-Loop Food-Grade uPVC NFT Channels',
      'Automated EC/pH Dosing & 90% Water Reuse',
      'Full-Spectrum LED Night Cultivation Lighting',
      '500 sq.m. Modular Bay + Shaded Coach Rest Area',
    ],
    capexCr: 6.75,
    opexCr: 0.85,
    annualRevenueCr: 2.40,
    paybackYears: 4.6,
    worldPos: [-38, 0, 14],
    cameraPos: [-8, 18, 42],
    cameraTarget: [-38, 4, 14],
    accentHex: '#10B981',
  },
  {
    id: 'zone-8',
    index: 8,
    shortName: 'Vendor Plaza',
    name: 'Esplanade & Symphony Smart Vendor Plazas',
    locationContext: 'Km 25.6 · Rasulgarh (Esplanade) & Rudrapur (Symphony)',
    category: 'Commerce & Culture',
    summary:
      'Solar-roofed smart cart kiosks and pedestrian plazas relocating 120 roadside vendors off the carriageway into hygienic, prepaid metered micro-retail bays.',
    storyTitle: 'Chapter VIII · Dignity & Clean Order for 120 Micro-Entrepreneurs',
    engineeringEssay:
      'Highway shoulders near Esplanade and Symphony Malls suffer daily bottlenecks when informal carts spill onto active service lanes. Rather than displacing livelihoods, Zone 8 invites 120 local vendors onto cool permeable-stone pedestrian plazas shaded by an orderly 3×4 grid of WPC-timber and rooftop-solar kiosks. Each standardized stall plugs into prepaid smart power-and-water pedestals with UPI POS telemetry and dedicated e-rickshaw pull-in bays—clearing traffic choke points overnight while multiplying vendor hygiene, footfall, and daily earnings.',
    referencePlateId: 'plate-aerial-masterplan',
    specs: [
      '120 Modular Plug-and-Play Solar Cart Bays',
      'Prepaid Smart Metering & UPI POS Telemetry',
      'Permeable Stone Heat-Island Paving',
      'Dedicated EV 2-Wheeler & E-Rickshaw Parking',
    ],
    capexCr: 5.40,
    opexCr: 0.65,
    annualRevenueCr: 2.15,
    paybackYears: 3.9,
    worldPos: [42, 0, -42],
    cameraPos: [76, 26, -12],
    cameraTarget: [42, 4, -42],
    accentHex: '#F59E0B',
  },
  {
    id: 'zone-9',
    index: 9,
    shortName: 'Rasagola Arcade',
    name: 'Pahala Rasagola Heritage Arcade',
    locationContext: 'Km 27.4 · Pahala Traditional Sweet Market Belt',
    category: 'Commerce & Culture',
    summary:
      'Kalinga/terracotta-themed acoustic glass culinary pavilions upgrading iconic Pahala rasagola shops with hygienic live kitchens and shaded express pickup lanes.',
    storyTitle: 'Chapter IX · Preserving GI-Tagged Pahala Heritage in Terracotta & Glass',
    engineeringEssay:
      'No traveler drives between Cuttack and Bhubaneswar without pausing for warm Pahala rasagola—yet erratic roadside parking has long turned Km 27.4 into a high-risk merge zone. Zone 9 honors Odisha’s culinary icon with forty standardized Kalinga laterite-and-terracotta pitched-roof pavilions arranged around a safe 15-slot express pickup loop. Behind gleaming acoustic glazing, solar-thermal syrup boilers simmer chhena in spotless live kitchens served by grease-trap bio-drainage, transforming a chaotic highway strip into a proud GI-tag gastronomic landmark.',
    referencePlateId: 'plate-cad-iso',
    specs: [
      '40 Standardized Kalinga Terracotta & Glass Stalls',
      'Grease-Trap Bio-Drainage & Solar Thermal Boilers',
      'Shaded 15-Slot Express Highway Pickup Arcade',
      'GI-Tag Craft & Traditional Sweet Retail Counters',
    ],
    capexCr: 6.20,
    opexCr: 0.70,
    annualRevenueCr: 2.30,
    paybackYears: 4.2,
    worldPos: [38, 0, -84],
    cameraPos: [70, 22, -52],
    cameraTarget: [38, 4, -84],
    accentHex: '#F59E0B',
  },
  {
    id: 'zone-10',
    index: 10,
    shortName: 'Canal Eco-Deck',
    name: 'Canal-Front Eco-Deck & Floating Solar',
    locationContext: 'Km 30.2 · Puri Main Canal & Gangua Nala Crossings',
    category: 'Waterfront & Resilience',
    summary:
      '3 MWp canal-top floating solar arrays paired with 3 km WPC pedestrian boardwalks to prevent encroachment, reduce water evaporation, and generate clean grid power.',
    storyTitle: 'Chapter X · Turning Vulnerable Canals into 3 MWp Floating Solar Parks',
    engineeringEssay:
      'Where the Puri Main Canal and Gangua Nala slip beneath NH-16 culverts, open water edges have historically invited solid-waste dumping and illegal encroachment. Zone 10 reclaims both banks with a 3-meter-wide marine-grade Wood-Polymer Composite (WPC) boardwalk and riparian reed bio-filters that lock the public edge into a scenic cycling and walking spine. Across the water surface, 3 MWp of UV-stabilized HDPE floating solar pontoons—anchored with Wind Zone V elastic moorings—cool the photovoltaic cells naturally to boost yield by 8–12% while cutting canal evaporation losses.',
    referencePlateId: 'plate-cad-iso',
    specs: [
      '3 MWp HDPE UV-Stabilized Floating Solar Pontoons',
      '3.0 m Marine-Grade WPC Eco-Deck Boardwalk',
      'Riparian Bio-Filter & Reed Remediation Strips',
      'Wind Zone V Mooring Anchors (200 km/h Rated)',
    ],
    capexCr: 18.50,
    opexCr: 1.80,
    annualRevenueCr: 4.15,
    paybackYears: 5.4,
    worldPos: [-36, 0, -104],
    cameraPos: [-6, 24, -70],
    cameraTarget: [-36, 2, -104],
    accentHex: '#38BDF8',
  },
  {
    id: 'zone-11',
    index: 11,
    shortName: 'Riverfront Deck',
    name: 'Kathajodi & Kuakhai Riverfront Promenade',
    locationContext: 'Km 34.5 · Kathajodi & Kuakhai River Bridge Approaches',
    category: 'Waterfront & Resilience',
    summary:
      'Flood-resilient gabion embankments, landscaped viewing decks, and riverfront plazas protecting Mahanadi delta channels from monsoon scour.',
    storyTitle: 'Chapter XI · Armored in Stone, Open to the Twin Rivers',
    engineeringEssay:
      'The final crescendo at Km 34.5 meets the sweeping channels of the Kathajodi and Kuakhai rivers—Mahanadi delta arteries whose monsoon surges test every bridge abutment in coastal Odisha. Instead of sterile vertical concrete walls, Zone 11 steps down toward the water with three-tier IS 16014 double-twisted Zn-Al-PVC gabion retaining cages filled with locally quarried stone: porous enough to relieve hydrostatic pressure yet tough enough to defeat monsoon scour. Cantilevered WPC timber viewing decks, stormwater retention basins, and warm architectural floodlights on the twin box-girder bridges close the 35 km corridor where engineering resilience meets civic pride.',
    referencePlateId: 'plate-aerial-masterplan',
    specs: [
      'Double-Twisted Zn-Al-PVC Gabion Walls (IS 16014)',
      'Stormwater Retention Basins & Riparian Palm Belt',
      'Cantilevered Riverfront Promenade & Viewing Decks',
      'Architectural Bridge Span LED Floodlighting',
    ],
    capexCr: 24.00,
    opexCr: 2.05,
    annualRevenueCr: 4.30,
    paybackYears: 6.2,
    worldPos: [-20, 0, -158],
    cameraPos: [32, 34, -108],
    cameraTarget: [-12, 4, -158],
    accentHex: '#38BDF8',
  },
];

export const TEN_YEAR_CASHFLOW: CashflowYear[] = (() => {
  const rows: CashflowYear[] = [];
  let cumulative = -CORRIDOR_OVERVIEW.totalCapexCr;
  for (let year = 1; year <= 10; year++) {
    const ramp = year === 1 ? 0.85 : year === 2 ? 0.95 : Math.pow(1.045, year - 3);
    const grossRevenueCr = Number((CORRIDOR_OVERVIEW.annualGrossRevenueCr * ramp).toFixed(2));
    const nhaiShareCr = Number((grossRevenueCr * 0.12).toFixed(2));
    const opexCr = Number((CORRIDOR_OVERVIEW.annualOpexCr * Math.pow(1.03, year - 1)).toFixed(2));
    const ebitdaCr = Number((grossRevenueCr - nhaiShareCr - opexCr).toFixed(2));
    cumulative = Number((cumulative + ebitdaCr).toFixed(2));
    rows.push({ year, grossRevenueCr, nhaiShareCr, opexCr, ebitdaCr, cumulativeNetCr: cumulative });
  }
  return rows;
})();

export const PHASE_1_CLEARANCES: ClearanceItem[] = [
  {
    id: 'clr-1',
    authority: 'MoRTH & NHAI (RO Bhubaneswar)',
    clearance: 'Green Highways RoW Access, Kalinga Arch & Median Solar/VAWT License',
    targetWindow: 'Months 1–3',
    status: 'Ready for Filing',
  },
  {
    id: 'clr-2',
    authority: 'BDA & CDA Joint Board',
    clearance: 'Twin-City Urban Design, FOB Play Pods & Vendor Plaza Approval',
    targetWindow: 'Months 1–4',
    status: 'Technical Spec Complete',
  },
  {
    id: 'clr-3',
    authority: 'Odisha SPCB & Forest Dept',
    clearance: 'Acoustic Aviary, Bio-Wall & Zero-Runoff Bioswale Clearance',
    targetWindow: 'Months 2–4',
    status: 'Ready for Filing',
  },
  {
    id: 'clr-4',
    authority: 'Water Resources Dept & DGCA',
    clearance: 'Puri Main Canal Floating Solar, IS 16014 Gabions & Medical Drone Corridor',
    targetWindow: 'Months 2–5',
    status: 'In Pre-Consultation',
  },
  {
    id: 'clr-5',
    authority: 'SERC / TPCODL & Wind Certifier',
    clearance: '6.4+ MW Clean Energy Net-Metering & IS 875 Wind Zone V (200 km/h) Audit',
    targetWindow: 'Months 3–5',
    status: 'Technical Spec Complete',
  },
];
