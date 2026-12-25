---
id: rescue-robot
title: Multimodal Search and Rescue Robot
date: "2026-12"
period: Fall 2026
context: Georgia Tech · ME 1670
contribution: Track system designer · Team of three
summary: I modeled the entire track system from scratch, including the drive, camera mount and lighting.
featured: true
featuredOrder: 1
model: models/tread.glb
modelNote: Track model under revision for part interference.
skills:
  [
    "SOLIDWORKS",
    "GD&T",
    "Mechanisms",
    "Assembly modeling",
    "Engineering drawings",
    "Parametric modeling",
  ]
interests: ["robotics", "design"]
video: images/rescue-robot/tread-assembly.mp4
media:
  - file: images/rescue-robot/robot.png
    caption: Our team’s robot combines a central body, articulated legs and two tracks.
  - file: images/rescue-robot/track.jpg
    caption: My track assembly with the camera and lights raised above the front roller.
    group: Integration
  - file: images/rescue-robot/legs.png
    caption: Two leg joints attach to the side of each track.
    group: Integration
  - file: images/rescue-robot/robot-exploded.jpg
    caption: The team’s exploded assembly shows how the tracks and legs connect to the body.
    group: Integration
  - file: images/rescue-robot/concept.png
    caption: Track layout and motor mounts
    group: Track assembly
    pencil: true
  - file: images/rescue-robot/tread.png
    caption: The exposed tread with the camera and lights above the front roller.
    group: Track assembly
  - file: images/rescue-robot/exploded.png
    caption: The side plates separate to reveal the drive and camera mount.
    group: Track assembly
  - file: images/rescue-robot/camera-light.png
    caption: A 3-inch-wide housing holds the camera above two lights.
    group: Drawings
  - file: images/rescue-robot/assembly.png
    caption: The full assembly drawing identifies the leg mounts, light pin and drive components.
    group: Drawings
  - file: images/rescue-robot/inner-tread.png
    caption: The track uses 62 inner links and 62 outer links.
    group: Drawings
  - file: images/rescue-robot/inner-plate.png
    caption: The 30.5-inch inner plate locates the drive and leg mounts.
    group: Drawings
  - file: images/rescue-robot/motor.png
    caption: A bracket and spacer position the motor against the side plate.
    group: Drawings
  - file: images/rescue-robot/connector.png
    caption: A keyed shaft connects the motor to the sprockets.
    group: Drawings
  - file: images/rescue-robot/sprocket.png
    caption: The sprocket drawing shows the tooth profile and keyway.
    group: Drawings
  - file: images/rescue-robot/outer-link.png
    caption: The outer link spans the track and joins the adjacent links at each end.
    group: Drawings
---

## Design requirements and constraints

Our three-person team designed a robot to cross rubble and give the operator a view in low light. I designed the entire track system. Each track had to drive the robot, connect to two legs and support a camera and lights above the moving links.

## Mechanical design and integration

- I modeled **every component of the track system from scratch in SOLIDWORKS**, from the links and sprockets to the side plates, shafts and motor bracket.
- I built each track from **62 inner and 62 outer links** and connected two drive sprockets to the motor with a keyed shaft.
- I designed the side plates to support the drive and connect to the team’s leg mechanism at two mounting points.
- I designed a **pivoting camera and light housing** above the front of the track. The camera sits over two lights so the operator can see the ground ahead in low light.

## Design review and next steps

I documented the **124-link track assembly** in eight engineering drawings and integrated it with the team’s robot model. I found interference between parts during the CAD review. The next step is to revise the affected parts and check clearance through a full cycle of motion.
