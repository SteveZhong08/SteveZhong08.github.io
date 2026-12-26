---
id: pearl-lotus
title: Lotus Pearl Wall Lamp
date: "2026-12"
period: "Fall 2026"
contribution: Individual designer and fabricator
context: Georgia Tech · ME 1670
summary: I designed and 3D-printed a bedside lamp with eight lotus petals and a removable pearl that houses an LED.
featured: true
featuredOrder: 3
model: models/lotus.glb
report: Lotus-Pearl-Wall-Lamp-Design-Report.pdf
skills:
  [
    "SOLIDWORKS",
    "GD&T",
    "Assembly modeling",
    "Fits and tolerances",
    "Engineering drawings",
    "Parametric modeling",
    "FDM printing",
    "Slicer setup",
    "Prototyping",
    "Fabrication",
    "Technical writing",
    "CAD",
  ]
interests: ["design", "fabrication"]
cover:
  file: images/lotus/cad.png
  caption: "SOLIDWORKS assembly of the Lotus Pearl Wall Lamp."
media:
  - file: images/lotus/prototype.png
    hoverCover: true
    caption: "The finished PLA lamp with red petals and a removable pearl."
  - file: images/lotus/sketch.jpg
    caption: "Pencil study of the pearl and eight petals."
    group: Concepts
  - file: images/lotus/ideation.png
    caption: Pagoda and lotus concepts
    group: Concepts
    pencil: true
  - file: images/lotus/orthographic.png
    caption: Orthographic study
    group: Concepts
    pencil: true
  - file: images/lotus/section.png
    caption: Base section A–A
    group: Concepts
    pencil: true
  - file: images/lotus/joints.png
    caption: "Early joint sketches for the removable shell."
    group: Concepts
  - file: images/lotus/components.png
    caption: "Five part designs and a mock LED in SOLIDWORKS."
    group: Concepts
  - file: images/lotus/base.png
    caption: "GD&T · Mounting face flatness and top face parallelism to datum A"
    group: Drawings
  - file: images/lotus/seed-pod.png
    caption: "A recessed seat holds the LED inside the seed pod."
    group: Drawings
  - file: images/lotus/lower-shell.png
    caption: "Section C–C shows the lower shell and its mounting lip."
    group: Drawings
  - file: images/lotus/drawing.png
    caption: "Assembly drawing and bill of materials."
    group: Drawings
  - file: images/lotus/slicer.jpg
    caption: "Petal orientation on the print bed."
    group: Fabrication
  - file: images/lotus/parts.png
    caption: "Printed shells, base, seed pod and two petals."
    group: Fabrication
---

## Design requirements and constraints

I wanted a bedside light for my dorm wall that reflected my Chinese heritage. The design needed a flat mounting surface, petals that fit the printer and a way to reach the LED after assembly.

## Design and fabrication

- I first sketched a pagoda. Zhou Dunyi’s *On Loving the Lotus* led me to a lotus design with a broad, flat base. I placed the LED inside a **dragon pearl** to represent the pursuit of knowledge.
- In **SOLIDWORKS**, I moved each petal’s attachment point so it would fit the print bed without losing its curve.
- I split the pearl into **two thin shells** and added chamfers to guide the press fit. I could then open the pearl to reach the LED in the seed pod.
- I used **GD&T** to specify base flatness, top face parallelism and shell circularity, then printed each part separately in PLA to control color and support placement.

## Prototype evaluation

I assembled **12 printed pieces from five part designs**. Eight petals fit around the seed pod, and the pearl opens without disturbing them. Next time, I’d test the joint on a small print and check how much light passes through the shell before printing the entire lamp.
