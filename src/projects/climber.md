---
id: climber
roles: [frc]
title: Cage Climbing Claw
date: "2026"
period: "2024–26"
contribution: Mechanical lead
context: FIRST Robotics · Team 5160
summary: I designed a claw that locked onto a swinging cage on contact and compared climbing with scoring more game pieces.
featured: false
skills:
  [
    "Statics",
    "Moment calculations",
    "Onshape",
    "Mechanisms",
    "Design comparison",
    "CAD",
  ]
interests: ["robotics", "design"]
media:
  - file: images/claw-moment.svg
    caption: Concept diagram of the moment about a pivot. The perpendicular distance from the pivot to the force determines the moment arm.
---

## Design requirements and constraints

The cage could swing as our robot approached. I wanted the motion of entering the cage to engage the lock, so the driver could capture the cage and start climbing in one approach.

## Mechanism design

- I modeled a **passive lock** in Onshape. Contact with the cage moved the claw into its locked position.
- I used **moments about the pivot** to check which way the load would turn the claw as the robot put weight on it.
- I compared the points available for a climb with the points our robot could earn by continuing to score game pieces in the remaining match time.

## Results

The claw **locked when it engaged the cage**. That answered the mechanical question. The scoring comparison gave the drive team a way to decide when the climb was worth the remaining match time.
