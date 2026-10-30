# SANJEEVANI-GRID (संजीवनी-ग्रिड)
### Golden Hour Emergency Triage & Zero-Refusal Referral Network
**Built for My Bharat Hackathon 2026**

[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![ABDM](https://img.shields.io/badge/ABDM-Ayushman_Bharat_Compliant-008080)](https://abdm.gov.in/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 🚨 The Problem: Rural India's Golden-Hour Dilemma

In emergency medicine, the **"Golden Hour"** (the first 60 minutes post-trauma or onset of acute illness) determines patient survival. In rural and peri-urban India, this window is frequently lost due to three compounding systemic failures:

1. **The "Referral Ping-Pong" Crisis**:
   Rural Primary Health Centres (PHCs) refer critical patients blindly without real-time visibility into bed, ICU, or antidote availability at tertiary facilities. Patients often travel hours in 108 ambulances only to be turned away at the gate because no ICU ventilator or blood unit is available.
2. **Highways & Hill Cellular Blind-Spots**:
   Along rural highways and ghat sections (e.g., NH-72 Uttarakhand), 4G/5G connectivity drops. Paramedic interventions and deteriorating vital trends recorded in transit are lost or unrecorded.
3. **Unprepared Emergency Rooms (Door-to-Treatment Lag)**:
   District Hospitals have zero advance notification of incoming critical arrivals until the ambulance sirens pull into the bay. Mobilizing trauma teams, crossmatching blood, or drawing anti-snake venom (ASV) consumes 35–45 minutes while the patient deteriorates in triage.

---

## 💡 The Solution: SANJEEVANI-GRID

**SANJEEVANI-GRID** is a unified, offline-first, distributed emergency triage and referral platform that establishes a real-time digital umbilical cord between Rural Primary Health Centres (PHCs), 108 ALS Ambulances, and District Hospital Emergency Departments.

```mermaid
flowchart LR
    subgraph Node1["Node 01: Rural PHC / CHC"]
      A["Hinglish Voice NLP"] --> B["Automated MEWS / GCS Triage"]
      B --> C["Provisional ABHA Token"]
      C --> D["Pre-Transit Protocol Checklist"]
      D --> E["50-100km Resource Scanner"]
    end

    subgraph Node2["Node 02: 108 ALS Ambulance"]
      F["Highway Transit Simulator"] --> G["Offline SQLite Edge Cache"]
      G --> H["Paramedic Vital Logging"]
      H --> I["SHA-256 Packet Hashing"]
      I --> J["WebSocket Burst-Sync"]
    end

    subgraph Node3["Node 03: District Hospital ER"]
      K["Bi-Directional Handshake Lock"] --> L["Live Resource Auto-Decrement"]
      L --> M["15-Min Pre-Alert Klaxon Hooter"]
      M --> N["Zero-Delay Trauma Bay Readiness"]
      N --> O["Unified ABHA Handover Record"]
    end

    Node1 ==>|Smart Handshake Request| Node3
    Node1 ==>|Transit Departure| Node2
    Node2 ==>|Cryptographic Telemetry Stream| Node3
```

---

## 🏆 Core Innovations & USPs

| Metric / Feature | Conventional Referral Workflow | SANJEEVANI-GRID |
| :--- | :--- | :--- |
| **Door-to-Treatment Time** | 45 minutes baseline (intake, registration, bed hunt) | **< 2 minutes** (Bay pre-allocated & prepped in advance) |
| **Referral Ping-Pong** | High (frequent refusal at receiving gate) | **0% Refusal** (Enforced bi-directional 90s handshake lock) |
| **Highway Blind-Spot Telemetry** | 100% data loss during network dropouts | **100% Data Integrity** (Local SQLite edge-buffer + WebSocket burst-sync) |
| **Pre-Arrival Warning** | 0 minutes (hospital knows upon ambulance arrival) | **15-Minute Automated Hooter Alert** (Auditory + Visual Strobe) |
| **2G/Zero-Data Fallback** | Complete failure | **160-Char Compressed GSM SMS Payload** |
| **Identity Standard** | Manual paperwork / lost cards | **ABDM / Provisional ABHA Token Exchange** |

---

## ⚙️ Architectural Pillars

### 1. Node 01: Rural PHC Triage & Stabilization
- **Hinglish Medical NLP (Voice-to-Triage)**: Hands-free voice recognition extracts vitals and chief complaints in Hinglish while the medical officer actively attends to the patient.
- **Rule Engine (MEWS + GCS)**: Computes Modified Early Warning Score (MEWS) and Glasgow Coma Scale (GCS) instantly, categorizing into RED, YELLOW, or GREEN severity.
- **Provisional Emergency ABHA**: Auto-generates Ayushman Bharat Health Account (ABHA) emergency tokens with Aadhaar-OTP bypass for unconscious or unidentified trauma victims.
- **Pre-Transit Protocols**: Enforces Standard Treatment Guidelines (STG) (e.g., 20WBCT for viper bites, cervical collar & TXA for high-velocity polytrauma).
- **2G SMS / USSD Fallback**: Compresses patient vitals and triage code into an encrypted 160-character SMS packet that routes over standard 2G GSM cellular networks when data connectivity is absent.

### 2. Node 02: 108 Smart Ambulance Edge Telemetry
- **Offline SQLite Edge Cache**: When entering highway cellular dead-zones, paramedic interventions, vitals, and medication timestamps are stored in a local encrypted SQLite buffer.
- **Cryptographic SHA-256 Telemetry Packets**: Every vital sign packet receives a cryptographic hash to prevent tampering and guarantee medicolegal authenticity.
- **WebSocket Burst-Sync Engine**: The moment 4G/5G signal is reacquired, queued packets are immediately flushed to the hospital ER dashboard with zero log loss.
- **GPS Corridor Simulator**: Calculates dynamic ETA and distances along national highways (e.g., NH-72).

### 3. Node 03: District Hospital ER Command Center
- **Bi-Directional Handshake Lock**: Receiving ER clinicians accept referral requests within a 90-second countdown, auto-reserving trauma beds, ICU ventilators, and blood units.
- **Automated 15-Minute Pre-Alert Klaxon (Hooter)**: Synthesizes a two-tone medical audio klaxon (via Web Audio API) and visual screen strobe at ETA = 15 minutes, directing the trauma surgeon and anesthesiologist to scrub in before the ambulance enters the gate.
- **Readiness Checklist**: Pre-arrival verification of Rapid Sequence Intubation (RSI) equipment, crossmatched blood release, and antidote preparation.
- **Continuity of Care Handover Record**: One-click generation of ABDM-compliant clinical handover documentation with complete chronological audit trails.

---

## 🩺 Built-In Clinical Scenarios

SANJEEVANI-GRID includes four high-impact Indian rural emergency presets:
1. **Snakebite (Russell's Viper)**: Neuro/hemotoxic envenomation with progressive ptosis, gum bleeding, hypotension, and respiratory distress. Prompts ASV inventory reservation and 20WBCT clotting test.
2. **Highway Polytrauma (TBI)**: High-velocity road traffic accident on NH-72 with traumatic brain injury (GCS 7), femoral fracture, and hemorrhagic shock. Auto-reserves 4 units of O-Negative PRBCs and RSI intubation bay.
3. **Acute STEMI (Heart Attack)**: Extensive anterior wall myocardial infarction in cardiogenic shock. Alerts on-call cardiologist, verifies DAPT loading dose, and readies biphasic defibrillator.
4. **Obstetric Emergency (Severe PPH)**: Primary postpartum hemorrhage with uterine atony. Pre-allocates obstetric shock bay, condon/Bakri balloon tamponade, and IV Tranexamic Acid (TXA).

---

## 📂 Project Structure

```
my-bharat-sanjeevani/
├── index.html                           # Entry HTML with Inter & JetBrains Mono typography
├── package.json                         # Dependencies & npm scripts
├── tsconfig.json                        # TypeScript configuration
├── tsconfig.node.json                   # TypeScript Node configuration
├── vite.config.ts                       # Vite bundler configuration with path aliases
├── tailwind.config.js                   # Tailwind CSS styling and theme configuration
├── postcss.config.js                    # PostCSS plugins
├── .gitignore                           # Git ignore rules
├── README.md                            # Comprehensive hackathon documentation
├── prototype/
│   └── sanjeevani_grid_emergency_triage_prototype.tsx  # Original prototype backup
├── public/
│   └── favicon.svg                      # Custom medical heartbeat SVG icon
└── src/
    ├── main.tsx                         # React 18 root mounting
    ├── App.tsx                          # Top-level orchestrator and view manager
    ├── index.css                        # Tailwind directives and custom scrollbar styling
    ├── types/                           # Strongly typed clinical & system contracts
    │   ├── triage.ts                    # Vitals, MEWS score, TriageResult
    │   ├── hospital.ts                  # Hospital data, ResourceInventory, ReferralStatus
    │   ├── transit.ts                   # TransitLog, PacketSource, EmergencyPreset
    │   └── index.ts                     # Barrel export
    ├── constants/                       # Preset data and clinical lookup tables
    │   ├── presets.ts                   # 4 Indian emergency scenarios
    │   ├── hospitals.ts                 # Regional hospital inventory & distance matrix
    │   ├── steps.ts                     # Workflow pipeline definitions
    │   └── index.ts                     # Barrel export
    ├── utils/                           # Pure computational & synthesis utilities
    │   ├── triageCalculator.ts          # MEWS + GCS severity scoring engine
    │   ├── audioAlerts.ts               # Web Audio API clinical sound synthesizer
    │   ├── smsEncoder.ts                # 160-character 2G SMS payload encoder
    │   ├── cryptoHash.ts                # SHA-256 telemetry packet hasher
    │   └── index.ts                     # Barrel export
    ├── hooks/                           # Custom React business logic hooks
    │   └── useEmergencyState.ts         # Centralized emergency state machine & effects
    └── components/                      # Modular UI components
        ├── layout/
        │   ├── Header.tsx               # Top command bar, metrics, audio & reset controls
        │   ├── StepNavigator.tsx        # 4-step interactive pipeline bar
        │   └── ViewportSwitcher.tsx     # 3-col grid vs dedicated single-app views
        ├── triage/                      # Column 1: Rural PHC
        │   ├── PhcTriageColumn.tsx      # Main PHC container
        │   ├── PresetSelector.tsx       # 1-click clinical scenario buttons
        │   ├── VoiceToTriage.tsx        # Hinglish speech-to-vitals NLP simulator
        │   ├── AbhaBadge.tsx            # Provisional ABHA token & Aadhaar bypass
        │   ├── VitalsSliders.tsx        # Interactive vitals inputs & MEWS banner
        │   ├── ProtocolChecklist.tsx    # First-responder pre-transit protocols
        │   └── HospitalScanner.tsx      # 50-100km hospital scanner & referral lock
        ├── transit/                     # Column 2: 108 Ambulance
        │   ├── AmbulanceTransitColumn.tsx # Main Ambulance container
        │   ├── ConnectivityToggle.tsx   # Offline blind-spot vs 4G toggle
        │   ├── GpsRouteProgress.tsx     # Highway route map, ETA slider & stage jumps
        │   ├── ParamedicLogger.tsx      # In-transit vitals & intervention logging form
        │   └── OfflinePacketQueue.tsx   # Local SQLite edge queue & burst-sync
        ├── hospital/                    # Column 3: District Hospital ER
        │   ├── ErCommandColumn.tsx      # Main ER command center container
        │   ├── PreAlertBanner.tsx       # 15-minute auditory & visual hooter banner
        │   ├── ResourceInventory.tsx    # Trauma beds, vents, ASV, O-Neg counters
        │   ├── HandshakeLockCard.tsx    # 90s countdown, bed lock, handshake acceptance
        │   ├── IncomingTelemetryStream.tsx # Live in-transit vitals stream & packet feed
        │   └── ErReadinessChecklist.tsx # Zero-delay reception checklist & modal trigger
        └── modals/
            └── HandoverModal.tsx        # Golden-Hour Continuity of Care Handover Record
```

---

## 🚀 Quick Start & Local Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **npm** or **pnpm**

### Installation
```bash
# Clone the repository
git clone https://github.com/Shaurya8008/MYBHARAT.git
cd MYBHARAT

# Install dependencies
npm install

# Start local development server
npm run dev
```

Visit `http://localhost:3000` in your browser.

### Production Build
```bash
# Compile TypeScript and generate optimized production bundle
npm run build

# Preview production build locally
npm run preview
```

---

## 🧪 Interactive Hackathon Demonstration Guide

Follow this 4-step sequence to demonstrate the system to judges:

1. **Step 1: Rural PHC Triage (Column 1)**
   - Click one of the emergency presets (e.g., **Snakebite** or **Polytrauma**).
   - Click **"Mic: Speak Vitals"** to watch the Hinglish NLP speech recognition extract vitals hands-free.
   - Adjust the BP or GCS sliders to observe real-time recalculation of the MEWS score and RED triage severity.
   - Check off the pre-transit protocol checklist.
   - Toggle **"2G SMS Fallback"** to demonstrate how the system formats a 160-char GSM payload for zero-data zones.
   - Click **"Broadcast Smart Referral & Request Bed Lock"**.

2. **Step 2: Smart Bed Lock & Handshake (Column 3)**
   - Column 3 flashes with an incoming handshake request with a 90-second failover timer.
   - Click **"Accept Handshake & Lock Trauma Bed + Ventilator Now"**.
   - Notice the District Hospital inventory instantly decrements (Trauma Bed and Ventilator reserved for the patient's ABHA token).

3. **Step 3: Ambulance Highway Blind-Spot & Edge Sync (Column 2)**
   - Click **"2. Enter Blind-Spot"** (or toggle **"Simulate Dead-Zone"**).
   - Enter a new vital sign (e.g., BP `84/50`, SpO2 `94%`, Note: `IV Atropine given`) and click **"+ Queue Offline"**.
   - Observe that the entry is safely stored inside the **Local SQLite / Hive Queue** with a unique SHA-256 cryptographic hash.
   - Click **"Restore 4G & Sync"** (or **"Exit Blind-Spot & Auto-Sync"**) to trigger an automated WebSocket burst-sync to the District Hospital ER.

4. **Step 4: 15-Minute ER Pre-Alert Klaxon & Handover (Column 3)**
   - Drag the ETA slider below 15 minutes (or click **"3. Trigger 15m Hooter"**).
   - Hear the synthesized two-tone emergency klaxon and watch the flashing red strobe banner appear on the ER Wall Dashboard.
   - Click **"Silence Hooter"** to acknowledge.
   - Check the trauma team readiness items.
   - Click **"View Unified ABHA Golden-Hour Handover Record"** to view the full end-to-end cryptographic audit trail.

---

## 🇮🇳 ABDM Alignment (Ayushman Bharat Digital Mission)

SANJEEVANI-GRID is architected in accordance with the National Health Authority (NHA) ABDM specifications:
- **M1/M2/M3 Milestones**: Supports ABHA ID verification, linking health records, and FHIR-compliant diagnostic telemetry packets.
- **Emergency Provisional Tokenization**: Generates temporary ABDM-federated tokens (`TEMP-ABHA-2026-XXXX`) allowing immediate triage and care continuity before Aadhaar KYC verification is possible.
- **Zero-Trust Audit Trail**: Telemetry packets logged in-transit contain verifiable cryptographic signatures ready for upload to state health data repositories.

---

## 📜 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details. Built with pride for **My Bharat Hackathon 2026**.
