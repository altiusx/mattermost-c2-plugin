import React, {useEffect, useRef} from 'react';
import {PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer} from 'recharts';
import {Gantt, Willow} from '@svar-ui/react-gantt';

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

const GANTT_TASKS = [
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

const COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A'];

const DashboardPage: React.FC = () => {
    const styleInjected = useRef(false);

    // Inject SVAR Gantt CSS via fetch — direct import blocked by webpack exports map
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

    const pageStyle: React.CSSProperties = {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
        background: 'var(--center-channel-bg)',
        color: 'var(--center-channel-color)',
        padding: '32px',
        boxSizing: 'border-box',
        overflowY: 'auto',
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

            {/* Gantt Chart — full width below the grid */}
            <div style={{...cardStyle, marginTop: '32px'}}>
                <h2 style={{margin: '0 0 16px', fontSize: '16px', fontWeight: 600}}>{'Incident Response Timeline'}</h2>
                <div style={{height: '400px'}}>
                    <Willow>
                        <Gantt tasks={GANTT_TASKS} />
                    </Willow>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
