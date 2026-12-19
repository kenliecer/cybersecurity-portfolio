---
title: "Example: how a writeup is structured"
date: 2026-12-19
platform: TryHackMe
category: Other
difficulty: Info
tags: [example]
tools: [Nmap]
summary: "Format sample only. It does not describe a real lab, target or result."
draft: true
---

> This page is a format sample. No lab was completed for it, and every value is a placeholder.

## Overview

A short introduction to the scenario, with a link to the original room.

## Objectives

- Show the sections every writeup follows
- Show how commands and screenshots are presented

## Tools Used

| Tool | Purpose |
| ---- | ------- |
| Nmap | Sample entry for a port scanner |

## Methodology

### Reconnaissance

Commands use placeholders instead of real addresses:

```bash
nmap -sV -oN scan.txt <TARGET_IP>
```

![Placeholder showing where a screenshot goes](./images/01-recon-placeholder.png)

### Analysis or Exploitation

The reasoning that connects each piece of evidence to the next step.

### Findings

| Finding | Evidence | Severity |
| ------- | -------- | -------- |
| Sample finding | Screenshot 01 | Not applicable |

## Remediation or Lessons Learned

Fixes, detection ideas or changes to the approach.

## Key Takeaways

- One idea per line, written so it makes sense outside the lab

## References

- [Nmap reference guide](https://nmap.org/book/man.html)
