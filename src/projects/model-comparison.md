---
id: model-comparison
roles: [akulian]
title: Predicting Pleural Fluid Culture Results
date: "2026-02"
period: "2025–26"
contribution: Research intern
context: Akulian Lab · UNC Chapel Hill
summary: I compared five classifiers on records from 1,599 patients to see how each model performed with fewer predictors.
paper:
  file: Akulian-Lab-Abstract.pdf
  title: Improving Culture Result Prediction Using Markov Boundary-Based Feature Selection in Machine Learning Models
cover:
  file: images/akulian-auc.svg
  caption: After feature selection, ROC AUC rose 6.3% for KNN and fell 6.9% for logistic regression. Across all five models, it fell 2.9% on average.
featured: false
skills:
  [
    "Machine learning",
    "Feature selection",
    "Statistics",
    "Model evaluation",
    "Data analysis",
    "Classification",
    "Missing data imputation",
    "Bootstrap resampling",
  ]
interests: ["computing"]
media: []
---

## Research objective

Could a smaller set of variables distinguish positive from negative pleural fluid cultures as well as the full set? I led a retrospective comparison at the Akulian Lab using records from **1,599 patients** collected between May 2015 and September 2020.

## Comparison methods

- I excluded variables with more than **25% missing values** and used chained equations to fill the remaining gaps. One of the reduced sets retained **five of the 77 candidate variables**.
- I compared **five classifiers** using the full set of predictors. These included logistic regression, random forest, XGBoost, support vector machines and k-nearest neighbors (KNN).
- I used two algorithms, Peter-Clark and Hill Climb, for **Markov boundary feature selection**. I retrained each model with three sets of variables selected by both algorithms, either algorithm or Hill Climb alone.
- I used **bootstrap resampling** to estimate 95% confidence intervals for ROC AUC, accuracy, precision, recall and F1 score.

## Findings

The full set of predictors yielded a mean ROC AUC of **0.70**. With fewer predictors, ROC AUC fell **2.9% on average** across the five models. The average masked opposite effects. KNN improved by 6.3%, while logistic regression declined by 6.9%.
