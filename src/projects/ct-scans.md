---
id: ct-scans
title: CT Scan Classification
date: "2024"
period: "2023–24"
contribution: Independent researcher
context: Independent research
summary: I built a Python workflow to compare how image classifiers detected abnormalities in CT scans and wrote up the study for review.
featured: false
skills:
  [
    "Python",
    "Machine learning",
    "Classification",
    "Model evaluation",
    "Technical writing",
    "Programming",
    "Data analysis",
  ]
interests: ["computing"]
media:
  - file: images/ct-workflow.svg
    caption: The same Python workflow trained and evaluated each image classifier for comparison.
---

## Research objective

I wanted to compare how different image classifiers detected abnormalities in CT scans. To make the comparison meaningful, I needed to keep the training and evaluation process consistent when I changed classifiers.

## Analysis methods

- I built a **Python pipeline** that put image classification, training and evaluation in one workflow.
- I ran each classifier through the same steps so I could compare the results across models.
- I documented how I trained the models and reported the comparison in a research paper.

## Research paper

I **submitted the paper for review**. In this study I changed the classifier while keeping the workflow consistent. Later, at the Akulian Lab, I also tested how changing the inputs affected each classifier.
