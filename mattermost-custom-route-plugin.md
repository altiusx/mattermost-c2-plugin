# Mattermost Custom Route Plugin

A Mattermost plugin that registers a full-page custom route — a standalone dashboard page that takes over the entire browser viewport, accessible via a channel header button.

## What is a Custom Route?

A custom route registers a new page within Mattermost at a URL like:

```
http://localhost:8065/plug/com.yourname.c2-dashboard/dashboard
```

Your React component takes over the entire page — no Mattermost sidebar, no channel list, just your UI. Good for full dashboard experiences that feel like a proper standalone app.

---

## Prerequisites

- Completed the Hello World plugin guide
- Completed the C2 Dashboard plugin guide (charting libraries doc)
- Local Mattermost Docker instance running

---

## How it Differs from a Modal

| | Modal (root component) | Custom Route |
|---|---|---|
| Triggered by | Channel header button | Channel header button or direct URL |
| Mattermost sidebar visible | ✅ | ❌ |
| Has its own URL | ❌ | ✅ |
| Feels like a separate page | ❌ | ✅ |
| Good for | Quick lookups, overlays | Full dashboards, data-heavy UIs |

---

## Step 1: Register the Custom Route

In `webapp/src/index.tsx`, use `registry.registerCustomRoute` instead of `registerRootComponent`:

```tsx
import React, {useState} from 'react';
import DashboardIcon from './components/DashboardIcon';
import DashboardPage from './components/DashboardPage';

class C2DashboardPlugin {
    initialize(registry: any) {
        // Register a full-page route at /plug/com.yourname.c2-dashboard/dashboard
        registry.registerCustomRoute('/dashboard', DashboardPage);

        // Channel header button navigates to the custom route
        registry.registerChannelHeaderButtonAction(
            <DashboardIcon />,
            () => {
                window.location.href = '/plug/com.yourname.c2-dashboard/dashboard';
            },
            'C2 Dashboard',
        );
    }

    uninitialize() {}
}

window.registerPlugin('com.yourname.c2-dashboard', new C2DashboardPlugin());
```

---

## Step 2: Create the Dashboard Page Component

Create `webapp/src/components/DashboardPage.tsx`:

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

const DashboardPage: React.FC = () => {
    const pageStyle: React.CSSProperties = {
        width: '100vw',
        minHeight: '100vh',
        background: 'var(--center-channel-bg)',
        color: 'var(--center-channel-color)',
        padding: '32px',
        boxSizing: 'border-box',
    };

    const headerStyle: React.CSSProperties = {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '32px',
        borderBottom: '1px solid var(--center-channel-color-24)',
        paddingBottom: '16px',
    };

    const gridStyle: React.CSSProperties = {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '32px',
    };

    const cardStyle: React.CSSProperties = {
        background: 'var(--center-channel-bg)',
        border: '1px solid var(--center-channel-color-16)',
        borderRadius: '8px',
        padding: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    };

    return (
        <div style={pageStyle}>
            {/* Header */}
            <div style={headerStyle}>
                <div>
                    <h1 style={{margin: 0, fontSize: '24px', fontWeight: 700}}>{'C2 Dashboard'}</h1>
                    <p style={{margin: '4px 0 0', opacity: 0.6, fontSize: '14px'}}>{'Incident and Task Overview'}</p>
                </div>
                <button
                    onClick={() => window.history.back()}
                    style={{
                        padding: '8px 16px',
                        borderRadius: '4px',
                        border: '1px solid var(--center-channel-color-24)',
                        background: 'none',
                        color: 'var(--center-channel-color)',
                        cursor: 'pointer',
                        fontSize: '14px',
                    }}
                >
                    {'← Back'}
                </button>
            </div>

            {/* Charts grid */}
            <div style={gridStyle}>

                {/* Incidents by Type */}
                <div style={cardStyle}>
                    <h2 style={{margin: '0 0 16px', fontSize: '16px', fontWeight: 600}}>{'Incidents by Type'}</h2>
                    <ResponsiveContainer width='100%' height={300}>
                        <PieChart>
                            <Pie
                                data={INCIDENT_DATA}
                                cx='50%'
                                cy='50%'
                                outerRadius={100}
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
                </div>

                {/* Tasks by Agency */}
                <div style={cardStyle}>
                    <h2 style={{margin: '0 0 16px', fontSize: '16px', fontWeight: 600}}>{'Tasks by Agency'}</h2>
                    <ResponsiveContainer width='100%' height={300}>
                        <BarChart data={TASK_DATA}>
                            <CartesianGrid strokeDasharray='3 3' />
                            <XAxis dataKey='agency' />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey='completed' fill='#4CAF50' name='Completed' />
                            <Bar dataKey='pending' fill='#FF9800' name='Pending' />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Summary stats */}
                <div style={cardStyle}>
                    <h2 style={{margin: '0 0 16px', fontSize: '16px', fontWeight: 600}}>{'Summary'}</h2>
                    <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px'}}>
                        {[
                            {label: 'Total Incidents', value: 10, color: '#FF6B6B'},
                            {label: 'Active Tasks', value: 10, color: '#FF9800'},
                            {label: 'Completed Tasks', value: 14, color: '#4CAF50'},
                            {label: 'Agencies Involved', value: 4, color: '#45B7D1'},
                        ].map((stat) => (
                            <div
                                key={stat.label}
                                style={{
                                    padding: '16px',
                                    borderRadius: '6px',
                                    border: `1px solid ${stat.color}`,
                                    textAlign: 'center',
                                }}
                            >
                                <div style={{fontSize: '32px', fontWeight: 700, color: stat.color}}>{stat.value}</div>
                                <div style={{fontSize: '13px', opacity: 0.7, marginTop: '4px'}}>{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Incident list */}
                <div style={cardStyle}>
                    <h2 style={{margin: '0 0 16px', fontSize: '16px', fontWeight: 600}}>{'Active Incidents'}</h2>
                    <table style={{width: '100%', borderCollapse: 'collapse', fontSize: '14px'}}>
                        <thead>
                            <tr style={{borderBottom: '2px solid var(--center-channel-color-24)'}}>
                                <th style={{textAlign: 'left', padding: '8px 4px'}}>{'Type'}</th>
                                <th style={{textAlign: 'left', padding: '8px 4px'}}>{'Severity'}</th>
                                <th style={{textAlign: 'left', padding: '8px 4px'}}>{'Status'}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {[
                                {type: 'Drone Incursion', severity: 'HIGH', status: 'Active'},
                                {type: 'Cyber Attack', severity: 'MEDIUM', status: 'Investigating'},
                                {type: 'Border Breach', severity: 'HIGH', status: 'Active'},
                                {type: 'Suspicious Vessel', severity: 'LOW', status: 'Monitoring'},
                            ].map((incident) => (
                                <tr
                                    key={incident.type}
                                    style={{borderBottom: '1px solid var(--center-channel-color-16)'}}
                                >
                                    <td style={{padding: '10px 4px'}}>{incident.type}</td>
                                    <td style={{padding: '10px 4px'}}>
                                        <span style={{
                                            padding: '2px 8px',
                                            borderRadius: '12px',
                                            fontSize: '12px',
                                            fontWeight: 600,
                                            background: incident.severity === 'HIGH' ? '#FF6B6B' : incident.severity === 'MEDIUM' ? '#FF9800' : '#4CAF50',
                                            color: '#fff',
                                        }}
                                        >
                                            {incident.severity}
                                        </span>
                                    </td>
                                    <td style={{padding: '10px 4px', opacity: 0.7}}>{incident.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
```

---

## Step 3: Deploy

```bash
cd ~/Downloads/Projects/mattermost/c2-dashboard-plugin
./build/bin/pluginctl disable com.yourname.c2-dashboard
make deploy
```

Hard refresh in the browser (`Cmd+Shift+R`).

---

## Step 4: Test

Click the grid icon in the channel header — it should navigate to:

```
http://localhost:8065/plug/com.yourname.c2-dashboard/dashboard
```

A full-page dashboard with:
- Pie chart — incidents by type
- Bar chart — tasks by agency
- Summary stat cards
- Active incidents table

Click **← Back** to return to Mattermost.

---

## Swapping in Real Data

Once Tony's C2 endpoints are ready, replace the hardcoded constants with `useEffect` + `fetch`:

```tsx
const [incidentData, setIncidentData] = useState([]);
const [taskData, setTaskData] = useState([]);

useEffect(() => {
    fetch('https://tony-c2-app/api/incidents')
        .then((r) => r.json())
        .then(setIncidentData);

    fetch('https://tony-c2-app/api/tasks')
        .then((r) => r.json())
        .then(setTaskData);
}, []);
```

The chart and table components stay exactly the same — just swap the data source.

---

## Troubleshooting

**Channel header button doesn't appear**
→ Hard refresh (`Cmd+Shift+R`). If still missing, check browser console for JS errors.

**Custom route shows blank page**
→ Check browser console for errors. Most likely a missing import or TypeScript error in `DashboardPage.tsx`.

**`window.location.href` navigation doesn't work**
→ Try using Mattermost's built-in browser history instead:
```tsx
import {browserHistory} from 'mattermost-redux/utils/url_utils';
browserHistory.push('/plug/com.yourname.c2-dashboard/dashboard');
```

**Charts not rendering**
→ Make sure `recharts` is installed and `peerDependencies` is set in `webapp/package.json` (see charting libraries guide).
