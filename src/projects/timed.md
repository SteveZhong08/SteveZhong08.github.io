---
id: timed
title: TiMED Modular Pill Dispenser
date: "2026-09"
period: "September 2026"
contribution: Mechanical lead · Team of four
context: HackGT 13
summary: In 36 hours, I designed and tested two interchangeable dispensing modules for four capsule sizes and two tablet shapes.
featured: true
featuredOrder: 4
model: models/timed.glb
skills:
  [
    "SOLIDWORKS",
    "Assembly modeling",
    "FDM printing",
    "Mechanisms",
    "Testing",
    "Fits and tolerances",
    "Prototyping",
    "Clearance checks",
    "Fabrication",
    "Team leadership",
    "CAD",
    "Circuit wiring",
    "ESP32",
    "Breadboarding",
  ]
interests: ["design", "fabrication", "robotics"]
cover:
  file: images/timed/assembly.png
  caption: TiMED CAD assembly with two removable modules and a shared collection tray.
media:
  - file: images/timed/prototype.webp
    hoverCover: true
    view: Prototype
    caption: The two printed modules share a base and dispense into a single tray.
  - file: images/timed/assembly.png
    view: CAD assembly
    caption: Each module attaches to the base with magnets.
  - file: images/timed/section.png
    view: Section view
    caption: A sloped hopper feeds the rotating disk beneath each reservoir.
  - file: images/timed/bench.webp
    caption: Servo and sensor wiring on the test bench.
  - file: images/timed/module.webp
    caption: The servo sits inside the lower housing.
  - file: images/timed/controller.webp
    caption: The ESP32 connects to a breadboard inside the base.
architecture:
  image: images/timed/app.webp
  caption: TiMED voice interface shown in a light theme.
  steps:
    - title: Voice app
      description: The app manages schedules. Users tap the orb and say what to dispense.
    - title: ESP32 controller
      description: The ESP32 receives the command and drives the servo in the selected module.
    - title: Dispensing disk
      description: The servo rotates a pocket in the disk from the hopper to the chute, releasing one pill at a time.
    - title: Beam-break sensor
      description: The sensor counts each interruption of a light beam as pills pass through the chute.
---

## Design requirements and constraints

Our four-person team had 36 hours at HackGT to build a voice-controlled pill dispenser. I led the mechanical design. My challenge was to isolate one pill at a time without letting different shapes jam the rotating disk. The base also had to fit our team’s ESP32, breadboard and wiring beneath the two modules.

## Prototyping and testing

- I modeled **seven custom parts** in SOLIDWORKS and 3D-printed two dispensing modules that attach to the base with magnets.
- Across **three iterations**, I adjusted the clearance between the rotating disk and its housing to reduce jams.
- I tested capsule sizes **000, 0E, 2 and 5**, plus round and parallelogram-shaped tablets. Each shape had to drop from the hopper into the disk pocket and clear the chute.

## Test results

**Both modules dispensed successfully in every demo.** The remaining six capsule sizes still need testing.
