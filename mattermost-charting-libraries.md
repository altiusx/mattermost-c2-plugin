# Charting Libraries for Mattermost Plugins

A comparison of D3.js, Recharts, and Chart.js for use in Mattermost webapp plugins.

---

## Overview

| | D3.js | Recharts | Chart.js (react-chartjs-2) |
|---|---|---|---|
| **React-native** | ❌ Needs wrappers | ✅ Built for React | ⚠️ Via wrapper library |
| **TypeScript support** | ⚠️ Complex typings | ✅ Good | ✅ Good |
| **Rendering** | SVG | SVG | Canvas |
| **Learning curve** | High | Low | Low |
| **Customisability** | Unlimited | Medium | Medium |
| **Bundle size** | Large (pick submodules) | Medium | Small |
| **Best for** | Fully custom visuals | Standard dashboards | Quick prototypes |

---

## D3.js

### What it is

D3 (Data-Driven Documents) is a low-level visualisation framework. It gives you direct control over SVG elements — you handle every axis, shape, transition, and interaction yourself.

### Capabilities

Virtually unlimited. D3 can produce anything: standard charts, network graphs, geographic maps, heatmaps, chord diagrams, force-directed layouts, custom animations. If you can draw it in SVG, D3 can do it.

### The catch

That power comes at a cost. D3 doesn't give you a `<BarChart>` component — it gives you the tools to build one from scratch. Teams frequently underestimate this:

> A common mistake is choosing D3 because it's famous, spending 2-3 weeks on the learning curve, then realising Recharts would have shipped in a quarter of the time.

### When to use it in a Mattermost plugin

Only when your visualisation genuinely can't be built with Recharts or Chart.js — e.g. a force-directed network graph showing inter-agency connections, or a fully custom map overlay.

### Installation

```bash
cd webapp && npm install d3
```

---

## Recharts

### What it is

Recharts wraps specific parts of D3 (mainly scale calculations and math) in idiomatic React components. You write charts as JSX, passing data via props — no SVG knowledge required.

### Capabilities

Covers the most common chart types out of the box:

| Chart type | Component |
|---|---|
| Bar chart | `<BarChart>` |
| Line chart | `<LineChart>` |
| Area chart | `<AreaChart>` |
| Pie / donut chart | `<PieChart>` |
| Scatter plot | `<ScatterChart>` |
| Radar chart | `<RadarChart>` |
| Treemap | `<Treemap>` |
| Funnel | `<FunnelChart>` |
| Gantt (approximation) | `<BarChart>` with time axis |

### The relationship with D3

Recharts uses D3 internally for calculations but does **not** expose D3's full drawing API. It trades flexibility for convenience — you get 80% of D3's capability in roughly 10% of the code. If you need something Recharts doesn't have as a pre-built component, you hit a wall.

### When to use it in a Mattermost plugin

The default choice for any standard dashboard — incidents by type, tasks by agency, timelines. Fast to build, looks good out of the box, adapts well to Mattermost's CSS variables for theming.

### Installation

```bash
cd webapp && npm install recharts
```

### Example (Pie chart)

```tsx
import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

const data = [
    { name: 'Drone Incursion', value: 4 },
    { name: 'Cyber Attack', value: 2 },
    { name: 'Border Breach', value: 3 },
];

const COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1'];

const IncidentPieChart = () => (
    <PieChart width={400} height={300}>
        <Pie
            data={data}
            cx={200}
            cy={150}
            outerRadius={100}
            dataKey="value"
            label
        >
            {data.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
        </Pie>
        <Tooltip />
        <Legend />
    </PieChart>
);
```

### Example (Bar chart)

```tsx
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const data = [
    { agency: 'Air Defence', completed: 3, pending: 2 },
    { agency: 'Police', completed: 5, pending: 1 },
    { agency: 'Airport Auth', completed: 2, pending: 4 },
];

const TaskBarChart = () => (
    <BarChart width={400} height={300} data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="agency" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="completed" fill="#4CAF50" />
        <Bar dataKey="pending" fill="#FF9800" />
    </BarChart>
);
```

---

## Chart.js (via react-chartjs-2)

### What it is

Chart.js is a standalone JavaScript charting library that renders on HTML5 Canvas instead of SVG. `react-chartjs-2` is the official React wrapper that makes it work as React components.

### Capabilities

| Chart type | Supported |
|---|---|
| Bar chart | ✅ |
| Line chart | ✅ |
| Pie / donut chart | ✅ |
| Radar chart | ✅ |
| Scatter plot | ✅ |
| Bubble chart | ✅ |
| Polar area | ✅ |
| Gantt | ❌ (needs plugin) |

### Canvas vs SVG

Chart.js renders on Canvas which is faster for large datasets (thousands of data points). The tradeoff is that Canvas charts are harder to style with CSS and don't scale as crisply as SVG at different screen sizes.

For a Mattermost plugin dashboard with modest data (tens to hundreds of points), this difference doesn't matter in practice.

### When to use it in a Mattermost plugin

Good for quick prototypes or if you're already familiar with Chart.js from other projects. Slightly more setup than Recharts for React since you need to register chart components manually.

### Installation

```bash
cd webapp && npm install chart.js react-chartjs-2
```

### Example (Pie chart)

```tsx
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const data = {
    labels: ['Drone Incursion', 'Cyber Attack', 'Border Breach'],
    datasets: [{
        data: [4, 2, 3],
        backgroundColor: ['#FF6B6B', '#4ECDC4', '#45B7D1'],
    }],
};

const IncidentPieChart = () => <Pie data={data} />;
```

> Note: You must call `ChartJS.register()` for every chart type and element you use — easy to forget and causes silent failures.

---

---

## Reference Links

- Recharts docs: https://recharts.org/en-US/
- Chart.js docs: https://www.chartjs.org/docs/latest/
- react-chartjs-2 docs: https://react-chartjs-2.js.org/
- D3.js docs: https://d3js.org/

---

## Implementation: C2 Dashboard Plugin (Recharts + Dummy Data)

A simple proof-of-concept plugin with a channel header button that opens a dashboard modal showing a pie chart and bar chart with hardcoded dummy data. Real API calls can be swapped in later once Tony's C2 endpoints are ready.

### Prerequisites

- Completed the Hello World plugin guide — local Mattermost running, deploy process understood
- Local Mattermost Docker instance running

---

### Step 1: Clone the Starter Template

```bash
cd ~/Downloads/Projects/mattermost
git clone https://github.com/mattermost/mattermost-plugin-starter-template c2-dashboard-plugin
cd c2-dashboard-plugin
```

Clean up the starter template server files:

```bash
cd server && rm -f api.go configuration.go job.go main.go
cd ..
```

---

### Step 2: Update the Manifest

Open `plugin.json` and change only these three fields:

```json
"id": "com.yourname.c2-dashboard",
"name": "C2 Dashboard",
"description": "C2 incident and task visualisation dashboard.",
```

---

### Step 3: Create the Server Plugin

Create `server/plugin.go` — minimal server, just activates the plugin:

```go
package main

import (
    "github.com/mattermost/mattermost/server/public/plugin"
)

type C2DashboardPlugin struct {
    plugin.MattermostPlugin
}

func (p *C2DashboardPlugin) OnActivate() error {
    p.API.LogInfo("C2DashboardPlugin activated")
    return nil
}

func main() {
    plugin.ClientMain(&C2DashboardPlugin{})
}
```

---

### Step 4: Install Recharts

The starter template uses React 18 but doesn't declare it as a peer dependency, which causes npm to complain when installing Recharts. Fix by adding a `peerDependencies` section to `webapp/package.json` first:

```json
"peerDependencies": {
    "react": "18.2.0",
    "react-dom": "18.2.0"
}
```

Then install:

```bash
cd webapp && npm install recharts
cd ..
```

> ℹ️ `react-dom` is not in the starter template's dependencies because Mattermost injects it at runtime. Declaring it as a peer dependency tells npm it's provided externally and stops the conflict.

---

### Step 5: Create the Types File

Create `webapp/src/types.ts`:

```typescript
export interface Incident {
    name: string;
    value: number;
}

export interface AgencyTask {
    agency: string;
    completed: number;
    pending: number;
}
```

---

### Step 6: Create the Dashboard Icon

Create `webapp/src/components/DashboardIcon.tsx`:

```tsx
import React from 'react';

const DashboardIcon: React.FC = () => (
    <svg
        xmlns='http://www.w3.org/2000/svg'
        width='18'
        height='18'
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
    >
        <rect x='1' y='1' width='9' height='9'/>
        <rect x='14' y='1' width='9' height='9'/>
        <rect x='14' y='14' width='9' height='9'/>
        <rect x='1' y='14' width='9' height='9'/>
    </svg>
);

export default DashboardIcon;
```

---

### Step 7: Create the Dashboard Modal

Create `webapp/src/components/DashboardModal.tsx`:

```tsx
import React from 'react';
import {PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer} from 'recharts';

const INCIDENT_DATA = [
    {name: 'Drone Incursion', value: 4},
    {name: 'Cyber Attack', value: 2},
    {name: 'Border Breach', value: 3},
    {name: 'Suspicious Vessel', value: 1},
];

const TASK_DATA = [
    {agency: 'Air Defence', completed: 3, pending: 2},
    {agency: 'Police', completed: 5, pending: 1},
    {agency: 'Airport Auth', completed: 2, pending: 4},
    {agency: 'Navy', completed: 4, pending: 3},
];

const COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A'];

interface Props {
    onClose: () => void;
}

const DashboardModal: React.FC<Props> = ({onClose}) => {
    const overlayStyle: React.CSSProperties = {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
    };

    const modalStyle: React.CSSProperties = {
        background: 'var(--center-channel-bg)',
        color: 'var(--center-channel-color)',
        borderRadius: '8px',
        padding: '24px',
        width: '700px',
        maxHeight: '80vh',
        overflowY: 'auto',
        boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
    };

    return (
        <div
            style={overlayStyle}
            onClick={onClose}
        >
            <div
                style={modalStyle}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px'}}>
                    <h2 style={{margin: 0, fontSize: '18px', fontWeight: 600}}>{'C2 Dashboard'}</h2>
                    <button
                        onClick={onClose}
                        style={{background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', color: 'var(--center-channel-color)'}}
                    >
                        {'✕'}
                    </button>
                </div>

                {/* Pie Chart */}
                <h3 style={{fontSize: '14px', fontWeight: 600, marginBottom: '8px'}}>{'Incidents by Type'}</h3>
                <ResponsiveContainer width='100%' height={250}>
                    <PieChart>
                        <Pie
                            data={INCIDENT_DATA}
                            cx='50%'
                            cy='50%'
                            outerRadius={80}
                            dataKey='value'
                            label={({name, value}) => `${name}: ${value}`}
                        >
                            {INCIDENT_DATA.map((_, index) => (
                                <Cell
                                    key={index}
                                    fill={COLORS[index % COLORS.length]}
                                />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>

                {/* Bar Chart */}
                <h3 style={{fontSize: '14px', fontWeight: 600, margin: '16px 0 8px'}}>{'Tasks by Agency'}</h3>
                <ResponsiveContainer width='100%' height={250}>
                    <BarChart data={TASK_DATA}>
                        <CartesianGrid strokeDasharray='3 3' />
                        <XAxis dataKey='agency' />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey='completed' fill='#4CAF50' />
                        <Bar dataKey='pending' fill='#FF9800' />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default DashboardModal;
```

---

### Step 8: Update the Plugin Entry Point

Replace `webapp/src/index.tsx`:

```tsx
import React, {useState} from 'react';
import DashboardIcon from './components/DashboardIcon';
import DashboardModal from './components/DashboardModal';

let setModalOpen: (open: boolean) => void;

const DashboardButton: React.FC = () => {
    const [open, setOpen] = useState(false);
    setModalOpen = setOpen;
    return (
        <>
            {open && <DashboardModal onClose={() => setOpen(false)} />}
        </>
    );
};

class C2DashboardPlugin {
    initialize(registry: any) {
        // Register the modal root component
        registry.registerRootComponent(DashboardButton);

        // Register channel header button with icon and action separately
        registry.registerChannelHeaderButtonAction(
            <DashboardIcon />,
            () => { setModalOpen(true); },
            'C2 Dashboard',
        );
    }

    uninitialize() {}
}

window.registerPlugin('com.yourname.c2-dashboard', new C2DashboardPlugin());
```

> `registerRootComponent` renders the modal above everything else and manages its open/close state. The channel header button then triggers it via the shared `setModalOpen` reference.

---

### Step 9: Start Local Mattermost and Deploy

Make sure your local Mattermost Docker is running first:

```bash
cd ~/Downloads/Projects/mattermost/docker
docker compose -f docker-compose.yml -f docker-compose.without-nginx.yml up -d
```

Then deploy from the plugin directory:

```bash
cd ~/Downloads/Projects/mattermost/c2-dashboard-plugin
export MM_SERVICESETTINGS_SITEURL=http://localhost:8065
export MM_ADMIN_TOKEN=your-token-here
make deploy
```

---

### Step 10: Enable and Test

1. Go to **System Console → Plugin Management → C2 Dashboard → Enable**
2. Go to any channel — look for the **grid icon** in the channel header
3. Click it — dashboard modal should open with the pie and bar charts

---

### Next Steps: Swapping in Real Data

Once Tony's C2 endpoints are ready, replace the hardcoded `INCIDENT_DATA` and `TASK_DATA` constants in `DashboardModal.tsx` with `fetch()` calls:

```tsx
const [incidentData, setIncidentData] = useState([]);

useEffect(() => {
    fetch('https://tony-c2-app/api/incidents')
        .then((r) => r.json())
        .then((data) => setIncidentData(data));
}, []);
```

The chart components stay exactly the same — just swap the data source.

---

## Adding a Gantt Chart (SVAR React Gantt)

Recharts doesn't natively support Gantt charts — the stacked bar workaround is too hacky to be maintainable. Two good free options are **Frappe Gantt** and **SVAR React Gantt** — both work with this webpack setup using the same CSS injection trick.

### Library Comparison

| Library | License | Notes |
|---|---|---|
| Frappe Gantt | ✅ MIT free | Vanilla JS, React wrapper via `useRef`, supports dependency arrows |
| SVAR React Gantt | ✅ MIT free | Pure React, table + timeline layout, cleaner look |
| AnyGantt | ❌ Commercial | Requires paid license |
| Bryntum | ❌ ~$940/dev | Enterprise only |

> **CSS Loading Note**: Both libraries have `package.json` exports maps that are incompatible with the starter template's webpack 5.95 config. The fix is the same for both — copy the CSS to the `public/` folder and inject it via a `<style>` tag at runtime.

---

## Option A: Frappe Gantt

### Install

```bash
cd webapp && npm install frappe-gantt
```

### Step 1: Add TypeScript Declaration

Since Frappe Gantt doesn't have TypeScript types, add a declaration in `webapp/src/declarations.d.ts`:

```typescript
declare module '*.css';
declare module 'frappe-gantt';
```

### Step 2: Copy CSS to Public Folder

```bash
mkdir -p public
cp webapp/node_modules/frappe-gantt/dist/frappe-gantt.css public/
```

### Step 3: Create the Gantt Component

Create `webapp/src/components/GanttChart.tsx`:

```tsx
import React, {useEffect, useRef} from 'react';
import FrappeGantt from 'frappe-gantt';

const tasks = [
    {
        id: '1',
        name: 'Drone Incursion Detected',
        start: '2026-06-16',
        end: '2026-06-17',
        progress: 100,
    },
    {
        id: '2',
        name: 'Alert Issued',
        start: '2026-06-16',
        end: '2026-06-18',
        progress: 100,
    },
    {
        id: '3',
        name: 'Ground Units Deployed',
        start: '2026-06-17',
        end: '2026-06-20',
        progress: 75,
        dependencies: '1',
    },
    {
        id: '4',
        name: 'Airspace Closed',
        start: '2026-06-17',
        end: '2026-06-22',
        progress: 60,
        dependencies: '2',
    },
    {
        id: '5',
        name: 'Intercept Initiated',
        start: '2026-06-18',
        end: '2026-06-21',
        progress: 50,
        dependencies: '3',
    },
    {
        id: '6',
        name: 'Incident Resolved',
        start: '2026-06-22',
        end: '2026-06-23',
        progress: 0,
        dependencies: '4, 5',
    },
];

const GanttChart: React.FC = () => {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (containerRef.current) {
            const initGantt = () => {
                // eslint-disable-next-line no-new
                new FrappeGantt(containerRef.current!, tasks, {
                    view_mode: 'Day',
                    date_format: 'YYYY-MM-DD',
                    scroll_to: 'start',
                });
            };

            // Inject CSS only once, then init Gantt after styles are loaded
            // This ensures layout calculations are correct from the start
            if (!document.getElementById('frappe-gantt-styles')) {
                const style = document.createElement('style');
                style.id = 'frappe-gantt-styles';
                fetch('/plugins/com.yourname.c2-dashboard/public/frappe-gantt.css')
                    .then((r) => r.text())
                    .then((css) => {
                        style.textContent = css;
                        document.head.appendChild(style);
                        initGantt();
                    });
            } else {
                initGantt();
            }
        }
    }, []);

    return <div ref={containerRef} />;
};

export default GanttChart;
```

### What each part does

| Part | What it does |
|---|---|
| `containerRef` | Points to the DOM element Frappe Gantt mounts into |
| `initGantt()` | Initialises Frappe Gantt after CSS is confirmed loaded |
| CSS fetch | Loads styles from public folder and injects via `<style>` tag |
| `scroll_to: 'start'` | Scrolls the timeline to the first task on load |
| `dependencies` | Draws dependency arrows between tasks |
| `progress` | 0–100 value shown as fill on each task bar |

> ⚠️ The Gantt must be initialised **after** the CSS is injected — doing it before causes layout miscalculations including wrong scroll position.

---

## Option B: SVAR React Gantt

Has a table + timeline layout out of the box — looks more polished for a demo. Pure React so no imperative init needed.

### Install

```bash
cd webapp && npm install @svar-ui/react-gantt
```

### Step 1: Copy CSS to Public Folder

```bash
cp webapp/node_modules/@svar-ui/react-gantt/dist/index.css public/svar-gantt.css
```

> If running from inside the `webapp/` folder:
> ```bash
> cp node_modules/@svar-ui/react-gantt/dist/index.css ../public/svar-gantt.css
> ```

### Step 2: Create the Gantt Component

Create `webapp/src/components/GanttChart.tsx`:

```tsx
import React, {useEffect, useRef} from 'react';
import {Gantt, Willow} from '@svar-ui/react-gantt';

const tasks = [
    {
        id: '1',
        text: 'Drone Incursion Detected',
        start: new Date(2026, 5, 16),
        end: new Date(2026, 5, 17),
        progress: 100,
    },
    {
        id: '2',
        text: 'Alert Issued',
        start: new Date(2026, 5, 16),
        end: new Date(2026, 5, 18),
        progress: 100,
    },
    {
        id: '3',
        text: 'Ground Units Deployed',
        start: new Date(2026, 5, 17),
        end: new Date(2026, 5, 20),
        progress: 75,
    },
    {
        id: '4',
        text: 'Airspace Closed',
        start: new Date(2026, 5, 17),
        end: new Date(2026, 5, 22),
        progress: 60,
    },
    {
        id: '5',
        text: 'Intercept Initiated',
        start: new Date(2026, 5, 18),
        end: new Date(2026, 5, 21),
        progress: 50,
    },
    {
        id: '6',
        text: 'Incident Resolved',
        start: new Date(2026, 5, 22),
        end: new Date(2026, 5, 23),
        progress: 0,
    },
];

const GanttChart: React.FC = () => {
    const styleInjected = useRef(false);

    useEffect(() => {
        if (!styleInjected.current && !document.getElementById('svar-gantt-styles')) {
            styleInjected.current = true;
            const style = document.createElement('style');
            style.id = 'svar-gantt-styles';
            fetch('/plugins/com.yourname.c2-dashboard/public/svar-gantt.css')
                .then((r) => r.text())
                .then((css) => {
                    style.textContent = css;
                    document.head.appendChild(style);
                });
        }
    }, []);

    return (
        <Willow>
            <Gantt tasks={tasks} />
        </Willow>
    );
};

export default GanttChart;
```

### What each part does

| Part | What it does |
|---|---|
| `Willow` | SVAR's theme wrapper — required to apply default styles |
| `Gantt` | The chart component itself |
| `tasks` | Array of task objects with `id`, `text`, `start`, `end`, `progress` |
| `styleInjected` ref | Prevents double CSS injection in React strict mode |
| `progress` | 0–100 value shown as fill on each task bar |

> ⚠️ SVAR requires `start` and `end` to be JavaScript `Date` objects, not ISO strings. JavaScript months are 0-indexed — January is `0`, June is `5`.

### Step 3: Add to DashboardModal (both options)

Import and add the Gantt below the bar chart in `DashboardModal.tsx`:

```tsx
import GanttChart from './GanttChart';

// Add below the bar chart section
<h3 style={{fontSize: '14px', fontWeight: 600, margin: '16px 0 8px'}}>{'Incident Response Timeline'}</h3>
<div style={{height: '400px', width: '100%'}}>
    <GanttChart />
</div>
```

### Step 4: Redeploy

```bash
./build/bin/pluginctl disable com.yourname.c2-dashboard
make deploy
```

### Swapping in Real Task Data

**Frappe Gantt** — accepts date strings directly:
```tsx
fetch('https://tony-c2-app/api/tasks/timeline')
    .then((r) => r.json())
    .then(setTasks);
```

**SVAR** — requires `Date` objects, so convert from API response:
```tsx
fetch('https://tony-c2-app/api/tasks/timeline')
    .then((r) => r.json())
    .then((data) => setTasks(data.map((t: any) => ({
        ...t,
        start: new Date(t.start),
        end: new Date(t.end),
    }))));
```

---

### Troubleshooting

**`npm install recharts` fails with peer dependency conflict**
→ Add `peerDependencies` to `webapp/package.json` before installing (see Step 4).

**`connection refused` on `make deploy`**
→ Your local Mattermost Docker isn't running. Start it first from the docker directory.

**Charts don't appear in the modal**
→ Check browser console for errors. Most likely a missing import from recharts or a TypeScript error that webpack caught.

**Gantt chart appears unstyled (black bars, overlapping text)**
→ CSS is not loading. Make sure you copied the CSS file to the `public/` folder and the fetch URL matches your plugin ID exactly.

**Gantt CSS fetch returns 404**
→ The `public/` folder must be at the plugin root (not inside `webapp/`), and you need to redeploy after adding the file so it gets bundled into the `.tar.gz`.

**Frappe Gantt scrolls to wrong position on load**
→ Make sure `initGantt()` is called inside the CSS fetch `.then()` callback, not before it.

