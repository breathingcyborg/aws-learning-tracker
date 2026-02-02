# Developer Documentation: AWS Learning Tracker

This document defines the data structures and core logic of the application to ensure consistency during future modifications.

## Data Structures

### Module
Represents a top-level category (e.g., "Networking").
```js
{
  id: string,       // Prefix 'm' + timestamp
  name: string,     // Human readable name
  services: string[] // List of services belongs to this module
}
```

### Concept
Represents a specific topic learned (e.g., "VPC Peering").
```js
{
  id: string,             // Prefix 'c' + timestamp
  moduleId: string,       // Foreign key to Module.id
  service: string,        // Must match a string in Module.services
  title: string,          // Short title
  description: string,    // Detailed notes
  confidence: number,     // 1 to 5
  createdAt: number,      // Unix timestamp
  lastRecalledAt: number  // Unix timestamp (0 if "Forgot" was clicked)
}

### Activity
Tracks daily counts of learning/recall actions.
```js
{
  [date: string]: number // e.g., "2024-02-02": 3 (3 actions on that day)
}
```
```

### Serialized State (LocalStorage)
Stored under the key: `aws_tracker_data`.
```js
{
  modules: Module[],
  concepts: Concept[],
  activity: Activity,
  streak: number,
  lastActivityDate: string // e.g., "Mon Feb 02 2026"
}
```

## Core Logic

### Recall Status
Determined by the number of days since `lastRecalledAt`:
- **Healthy**: `<= 3 days`
- **At Risk**: `> 3 days` AND `<= 10 days`
- **Forgotten**: `> 10 days` OR `lastRecalledAt === 0`

### Recall Queue (Today View)
The queue displayed on the "Today" screen follows these rules:
1. **Exclusion**: Filtered to only include items that are **NOT** "Healthy".
2. **Priority**: Sorted by `lastRecalledAt` ascending (oldest first).
3. **Throttling**: Limited to a maximum of **3 items** to prevent user burnout.

### Streak Calculation
- Incremented if `lastActivityDate` is either today or yesterday.
- Resets if a gap of more than **2 days** occurs (accounting for 1 partial day skip).
- Updated whenever a concept is added or a recall is performed.

## UI Guidance
- Use `lucide.createIcons()` after any dynamic HTML injection.
- Navigation utilizes `app.setView(viewName, params)`.
- Global access is provided via `window.app` and `window.ui`.
