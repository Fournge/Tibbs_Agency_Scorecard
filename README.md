Tibbs Agency Performance Scorecard
File: `Tibbs_Agency_Scorecard.jsx`
Version: v6 · 2026
Agency: Tibbs Insurance Agency
---
What This File Is
A React component that runs the Tibbs Agency Performance Scorecard — a password-protected, multi-agent tracking app for daily, weekly, monthly, and quarterly production metrics.
---
What It Does
Agent (LSP) View
Each agent logs in with a personal access code and submits their daily numbers. The entry form shows targets and highlights current day. A weekly table displays all five days with color-coded performance against goals.
Admin View
Five tabs available to leadership:
Tab	Purpose
Leadership Snapshot	Team-wide Q1 goal attainment gauges, this-week totals, agent comparisons, and scorecard summary
Daily View	All agents' current-week entries in one place
12-Week Tracker	Editable weekly data by agent and quarter with avg vs. target variance
Monthly Summary	Monthly totals by agent and quarter with goal comparison
Goals & Targets	Edit daily, weekly, and monthly targets — updates all calculations in real time
---
Agents & Access Codes
Agent	Code
Kelsey	`135655`
Riley	`174140`
Savannah	`98866`
Nicole	`127842`
Admin	`tibbs2026admin`
---
Metrics Tracked
Metric	Category	Unit
Calls Made	Outbound Activity	calls
Referrals Requested	Outbound Activity	referrals
VC Items Bound	Production	items
Bound Premium	Production	$
360 Quotes Generated	Pipeline	quotes
---
Default Targets
Metric	Daily	Weekly	Monthly
Calls Made	60	300	1,200
Referrals Requested	2	10	40
VC Items Bound	3	15	60
Bound Premium	$3,400	$17,000	$68,000
360 Quotes Generated	—	12	48
---
Color Coding Logic
Color	Meaning	Threshold
🟢 Green	On Target	≥ 95% of goal
🟡 Yellow	Watch	80–94% of goal
🔴 Red	Below Target	< 80% of goal
---
Data Storage
Data persists across sessions using `window.storage` (key: `tibbs-scorecard-v6`). This is scoped to the environment where the artifact runs — data is not shared across different deployments.
Pre-loaded with Q1 historical data for Kelsey and Riley.
---
How to Deploy / Reuse
This file is a standard React component. To use it outside of Claude:
Set up a React project (`create-react-app` or Vite)
Install no additional dependencies — uses only React hooks and inline styles
Replace `window.storage` calls with `localStorage` or your preferred persistence layer
Set the file as your root `App` component
Deploy to any static hosting provider (Netlify, Vercel, etc.)
---
How to Modify
Change	Where in file
Add/remove agents	`AGENTS` array
Add/remove metrics	`METRIC_DEFS` array
Change default targets	`DEFAULT_TARGETS` object
Change color thresholds	`cellBg()` function
Add a new admin tab	`AdminView` component + new view function
---
Notes
Access codes are stored in plaintext in the source. For a production deployment, move authentication to a backend.
The storage key `tibbs-scorecard-v6` is versioned — changing it starts with a clean data slate.
Savannah and Nicole have no pre-loaded historical data; their trackers start empty.
