---
type: study
title: "SF Promises: Tracking Public Commitments"
date: "2026-11-13"
author: "Ariel Anders"
category: "Agentic AI & Verification"
tags: ["DevAI", "Agentic AI", "Verification", "SQLite", "Archil"]
summary: "An agentic pipeline checks San Francisco public promises against archived official sources, using adversarial advocates and deterministic arbitration."
readTime: 8
status: "published"
---

Public promises are made to vanish. A commitment spoken at a press conference, posted to a campaign page, or printed in a press release rarely has an owner, a deadline, or follow-up, and by the time anyone checks, the original page is often gone. I built **SF Promises** to fix that: an agentic pipeline that finds the official record of what San Francisco's leaders and institutions promised, archives it locally, and re-checks each commitment against later official evidence to produce a verifiable verdict.

My core design constraint was simple: a search snippet is never evidence. Every claim ships with a verbatim quote, an allowlisted URL, a saved file, and a matching hash.

---

## Winner: "Best Use Of Keenable" at the Archil Hackathon

![SF Promises demo: outcome distribution of 168 published promises across kept, delivered late or partial, in progress, broken, undecided, and later closed or reversed](/assets/research/sf-promises/verdict-board.webp)

I built SF Promises in one night during the **Archil "Agents need solid ground" Hackathon** on November 10, 2026. Out of 33 projects from 46 builders, it won **"Best Use Of Keenable"** (1 of 5 honors awarded). The judges pointed to how it uses Keenable's publication-date filters: researching a 2024 commitment searches documents published around that window, keeping discovery temporally grounded instead of leaning on retrospective summaries.

---

## The Pipeline: Five Steps to a Sourced Verdict

I designed the pipeline around one rule: **every claim traces to a saved source**. Each verdict requires a verbatim quote, an allowlisted domain, a saved file, and a matching SHA-256 hash:

### 1. Fetch and archive the official source
The pipeline fetches the official source and **saves the raw file alongside its SHA-256 hash**, so all downstream reasoning runs against immutable records instead of the live web.

### 2. Extract promise text from saved bytes only
The extractor pulls promise text **strictly from the saved bytes, never from the live web**. Each candidate then passes three gates: the commitment is **real, measurable, and tied to San Francisco**.

### 3. Two advocates argue from separate sources
I run **two separate advocate agents on distinct source sets**: one arguing the promise was kept, the other arguing it was broken. Their evidence stays isolated, so a single misleading document reaches at most one side.

### 4. A deterministic, code-only arbitrator decides
A **deterministic arbitrator written in plain code (not an LLM)** assigns the verdict. It ranks evidence by source type, in descending order of weight: primary official records (votes, ordinances, budget lines, contract milestones, regulator orders, formal filings), then direct operational proof (facility openings, official counts), then independent news reports, then press releases or announcements. If both advocates present strong primary evidence, the arbitrator **flags the promise for human review** instead of forcing a verdict. Because the scoring logic is plain code, anyone can inspect why a verdict was assigned. Candidates that fail deterministic checks go straight to a **quarantine registry**, which caught **13 items** before they could reach the public tables.

### 5. Re-check kept promises on a schedule
Kept promises are automatically **queued for re-checks every 90 days**, since a commitment that was met can later be reversed or reopened.

---

## Discovery Without Hindsight Bias

To avoid confirmation bias before reading the evidence, discovery queries **strip out outcome words** like "failed," "delayed," or "kept." Origin sources must be published **within 30 days of the promise**, deadlines must sit **at least 60 days out**, and undated sources stay blocked. Search results are treated as leads, not proof: a source only counts once the full page is downloaded, its URL passes the allowlist, its SHA-256 hash is logged, and a verbatim quote matches the saved bytes. A model claiming a source supports a verdict does not count.

Rate limits and errors are handled conservatively: transient errors retry up to three times, while payment errors or exhausted retries mark the run as **blocked** rather than returning empty results, preventing a failed fetch from looking like "no evidence."

---

## Results

As of December 29, 2026, the site lists:

- **168 published promises** across City Hall, SFO Airport, regional transit, sports, and tech:
  - **25 kept**
  - **3 delivered late or in part**
  - **70 in progress**
  - **18 broken**
  - **51 undecided** (the deadline passed and no saved source settles it either way)
  - **1 later closed or reversed** (met, then reopened)
- **13 quarantined items** caught by deterministic checks before reaching the public tables
- **100% agreement** (21 of 21) with a **hand-labeled gold set**
- **0.0% false-accept rate** across **50 automated adversarial mutations**: mutated quotes and doctored claims were rejected before publication

For example: Mayor Daniel Lurie's promise to open a **24/7 crisis stabilization center at 822 Geary Street** resolved as **kept** after the facility opened on April 28, 2025, and admitted 344 people in its first five months, backed by four supporting sources and zero counter-sources. Conversely, the pledge to add **1,500 shelter beds in six months** resolved as **broken**. Every verdict links directly to its archived source so you can verify the trail yourself.

![The record panel for the crisis stabilization center: verbatim quote, source URL, saved file hash, and retrieval date](/assets/research/sf-promises/record-provenance.webp)

![Charts from the site: verdicts, promises by domain, and promises over time](/assets/research/sf-promises/charts.webp)

---

## Stack

- **[Archil](https://archil.com)** shared disk at `/mnt/archil` (free storage tier) holds the working SQLite database (`promises.db`), the saved source files, and a staging directory. One working copy means nothing gets copied to machine-local storage, and any machine with credentials can mount the disk and inspect the exact promises and bytes another agent wrote. Because SQLite allows only one writer at a time, only the verdict step writes, and only one run executes at a time: the active writer acquires an Archil lock (checkout) on the workspace and database before committing, then releases it (checkin) when finished. All other machines mount the disk read-only. The public Hugging Face dataset is a published snapshot rather than the working store, and a backup script copies the workspace aside and verifies the restore.
- **Native SQLite** for the promise, verdict, and verification records
- **Keenable** Python SDK for candidate-source search (with publication-date bounds) and full-page fetch
- **Nebius and Meta models** handle extraction and advocacy; the verdict logic is pure code

---

## Explore the Data

- **Live demo:** [arii.github.io/sf-promises](https://arii.github.io/sf-promises/) serves the full verdict board, quarantine registry, and per-promise verification trail
- **Hugging Face dataset:** [huggingface.co/datasets/onasafari/sf-promises](https://huggingface.co/datasets/onasafari/sf-promises)
- **Source code:** [github.com/arii/sf-promises](https://github.com/arii/sf-promises)
- **Dev.to post:** [SF Promises: checking San Francisco's public commitments against saved sources](https://dev.to/arii/sf-promises-checking-san-franciscos-public-commitments-against-saved-sources-1jkg)
