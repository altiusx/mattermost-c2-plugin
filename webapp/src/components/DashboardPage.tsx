import React, {useEffect, useState, useMemo} from 'react';
import {PieChart, Pie, Cell, Tooltip, ResponsiveContainer} from 'recharts';

import ReadinessTab from './ReadinessTab';

type Tab = 'incidents' | 'readiness';

const SEVERITY_COLORS: Record<string, string> = {
    CRITICAL: '#9C27B0',
    HIGH: '#FF6B6B',
    MEDIUM: '#FF9800',
    LOW: '#4CAF50',
};

const SEVERITY_ORDER: Record<string, number> = {
    CRITICAL: 0,
    HIGH: 1,
    MEDIUM: 2,
    LOW: 3,
};

type SortField = 'timestamp' | 'severity' | 'reportedBy';
type SortDirection = 'asc' | 'desc';

const DashboardPage: React.FC = () => {
    const [incidents, setIncidents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
    const [refreshInterval, setRefreshInterval] = useState(60000);
    const [sortField, setSortField] = useState<SortField>('timestamp');
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<Tab>(
        (localStorage.getItem('c2-dashboard-active-tab') as Tab) || 'incidents',
    );

    useEffect(() => {
        fetch('/plugins/com.yourname.c2-dashboard/config').
            then((r) => r.json()).
            then((data) => {
                setRefreshInterval(data.refreshInterval * 1000);
            });
    }, []);

    const fetchIncidents = () => {
        fetch('/plugins/com.yourname.c2-dashboard/incidents').
            then((r) => r.json()).
            then((data) => {
                setIncidents(data.incidents);
                setLastUpdated(new Date());
                setLoading(false);
            }).
            catch((err) => {
                console.error('Failed to fetch incidents', err);
                setLoading(false);
            });
    };

    const [darkMode, setDarkMode] = useState(() => {
        return localStorage.getItem('c2-dashboard-dark-mode') === 'true';
    });

    const handleDarkModeToggle = () => {
        setDarkMode((prev) => {
            localStorage.setItem('c2-dashboard-dark-mode', String(!prev));
            return !prev;
        });
    };

    useEffect(() => {
        fetchIncidents();
        const interval = setInterval(fetchIncidents, refreshInterval);
        return () => clearInterval(interval);
    }, [refreshInterval]);

    // Sort and filter incidents
    const processedIncidents = useMemo(() => {
        const filtered = incidents.filter((inc) => {
            const q = search.toLowerCase();
            return (
                inc.title.toLowerCase().includes(q) ||
                inc.reportedBy.toLowerCase().includes(q) ||
                inc.severity.toLowerCase().includes(q)
            );
        });

        return filtered.sort((a, b) => {
            let comparison = 0;
            if (sortField === 'timestamp') {
                comparison = a.timestamp - b.timestamp;
            } else if (sortField === 'severity') {
                comparison = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
            } else if (sortField === 'reportedBy') {
                comparison = a.reportedBy.localeCompare(b.reportedBy);
            }
            return sortDirection === 'asc' ? comparison : -comparison;
        });
    }, [incidents, sortField, sortDirection, search]);

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const handleTabChange = (tab: Tab) => {
        setActiveTab(tab);
        localStorage.setItem('c2-dashboard-active-tab', tab);
    };

    const sortIndicator = (field: SortField) => {
        if (sortField !== field) {
            return ' ↕';
        }
        return sortDirection === 'asc' ? ' ↑' : ' ↓';
    };

    const severityData = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((sev) => ({
        name: sev,
        value: incidents.filter((inc) => inc.severity === sev).length,
    })).filter((d) => d.value > 0);

    const pageStyle: React.CSSProperties = {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
        background: darkMode ? '#1a1a2e' : '#f5f5f5',
        color: darkMode ? '#e0e0e0' : '#1a1a2e',
        padding: '32px',
        boxSizing: 'border-box',
        overflowY: 'auto',
    };

    const headerStyle: React.CSSProperties = {
        display: 'grid',
        gridTemplateColumns: '1fr auto 1fr',
        alignItems: 'center',
        marginBottom: '32px',
        borderBottom: darkMode ? '1px solid #0f3460' : '1px solid #e0e0e0',
        paddingBottom: '16px',
    };

    const gridStyle: React.CSSProperties = {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '32px',
    };

    const cardStyle: React.CSSProperties = {
        background: darkMode ? '#16213e' : '#ffffff',
        border: darkMode ? '1px solid #0f3460' : '1px solid #e0e0e0',
        borderRadius: '8px',
        padding: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    };

    const thStyle: React.CSSProperties = {
        textAlign: 'left',
        padding: '8px 4px',
        cursor: 'pointer',
        userSelect: 'none',
        color: darkMode ? '#e0e0e0' : '#1a1a2e',
    };

    if (loading) {
        return (
            <div style={{...pageStyle, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <p>{'Loading...'}</p>
            </div>
        );
    }

    return (
        <div style={pageStyle}>
            {/* Header */}
            <div style={headerStyle}>
                {/* Left — title */}
                <div>
                    <h1 style={{margin: 0, fontSize: '24px', fontWeight: 700}}>{'C2 Dashboard'}</h1>
                    <p style={{margin: '4px 0 0', opacity: 0.6, fontSize: '14px'}}>{'Incident and Task Overview'}</p>
                </div>

                {/* Centre — tabs */}
                <div style={{display: 'flex', gap: '4px'}}>
                    {(['incidents', 'readiness'] as Tab[]).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => handleTabChange(tab)}
                            style={{
                                padding: '6px 16px',
                                borderRadius: '4px',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '13px',
                                fontWeight: activeTab === tab ? 600 : 400,
                                background: activeTab === tab ? 'var(--button-bg)' : 'transparent',
                                color: activeTab === tab ? 'var(--button-color)' : 'var(--center-channel-color)',
                                opacity: activeTab === tab ? 1 : 0.6,
                            }}
                        >
                            {tab === 'incidents' ? 'Incidents' : 'Readiness'}
                        </button>
                    ))}
                </div>

                {/* Right — buttons */}
                <div style={{display: 'flex', gap: '8px', justifyContent: 'flex-end'}}>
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
                    <button
                        onClick={handleDarkModeToggle}
                        title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                        style={{
                            padding: '8px',
                            borderRadius: '4px',
                            border: '1px solid var(--center-channel-color-24)',
                            background: 'none',
                            color: 'var(--center-channel-color)',
                            cursor: 'pointer',
                            fontSize: '16px',
                            lineHeight: 1,
                        }}
                    >
                        {darkMode ? '☀️' : '🌙'}
                    </button>
                </div>
            </div>

            {/* Tab content */}
            {activeTab === 'incidents' ? (
                <>
                    {lastUpdated && (
                        <div style={{display: 'flex', alignItems: 'center', gap: '6px', margin: '0 0 16px'}}>
                            <span style={{opacity: 0.4, fontSize: '12px'}}>
                                {`Last updated: ${lastUpdated.toLocaleTimeString()}`}
                            </span>
                            <button
                                onClick={fetchIncidents}
                                title='Refresh'
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    opacity: 0.4,
                                    fontSize: '14px',
                                    padding: '0',
                                    lineHeight: 1,
                                }}
                            >
                                {'↻'}
                            </button>
                        </div>
                    )}
                    {/* Charts grid */}
                    <div style={gridStyle}>
                        <div style={cardStyle}>
                            <h2 style={{margin: '0 0 16px', fontSize: '16px', fontWeight: 600}}>{'Incidents by Severity'}</h2>
                            <ResponsiveContainer
                                width='100%'
                                height={300}
                            >
                                <PieChart>
                                    <Pie
                                        data={severityData}
                                        cx='50%'
                                        cy='50%'
                                        outerRadius={100}
                                        dataKey='value'
                                        label={({name, value}) => `${name}: ${value}`}
                                    >
                                        {severityData.map((entry, index) => (
                                            <Cell
                                                key={index}
                                                fill={SEVERITY_COLORS[entry.name]}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip/>
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        <div style={cardStyle}>
                            <h2 style={{margin: '0 0 16px', fontSize: '16px', fontWeight: 600}}>{'Summary'}</h2>
                            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px'}}>
                                {[
                                    {label: 'Total Incidents', value: incidents.length, color: '#FF6B6B'},
                                    {label: 'Critical', value: incidents.filter((i) => i.severity === 'CRITICAL').length, color: '#9C27B0'},
                                    {label: 'High', value: incidents.filter((i) => i.severity === 'HIGH').length, color: '#FF9800'},
                                    {label: 'Low / Medium', value: incidents.filter((i) => i.severity === 'LOW' || i.severity === 'MEDIUM').length, color: '#4CAF50'},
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
                    </div>

                    {/* Active Incidents table */}
                    <div style={{...cardStyle, marginTop: '32px'}}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
                            <h2 style={{margin: 0, fontSize: '16px', fontWeight: 600}}>{'Active Incidents'}</h2>
                            <input
                                type='text'
                                placeholder='Search by title, severity, or reported by...'
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                style={{
                                    padding: '6px 12px',
                                    borderRadius: '4px',
                                    background: darkMode ? '#16213e' : '#ffffff',
                                    color: darkMode ? '#e0e0e0' : '#1a1a2e',
                                    border: darkMode ? '1px solid #0f3460' : '1px solid #e0e0e0',
                                    fontSize: '13px',
                                    width: '300px',
                                }}
                            />
                        </div>
                        <table style={{width: '100%', borderCollapse: 'collapse', fontSize: '14px'}}>
                            <thead>
                                <tr style={{borderBottom: '2px solid var(--center-channel-color-24)'}}>
                                    <th style={thStyle}>{'Title'}</th>
                                    <th
                                        style={thStyle}
                                        onClick={() => handleSort('severity')}
                                    >
                                        {`Severity${sortIndicator('severity')}`}
                                    </th>
                                    <th
                                        style={thStyle}
                                        onClick={() => handleSort('reportedBy')}
                                    >
                                        {`Reported By${sortIndicator('reportedBy')}`}
                                    </th>
                                    <th
                                        style={thStyle}
                                        onClick={() => handleSort('timestamp')}
                                    >
                                        {`Time${sortIndicator('timestamp')}`}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {processedIncidents.map((incident) => (
                                    <tr
                                        key={incident.id}
                                        style={{borderBottom: '1px solid var(--center-channel-color-16)'}}
                                    >
                                        <td style={{padding: '10px 4px'}}>{incident.title}</td>
                                        <td style={{padding: '10px 4px'}}>
                                            <span
                                                style={{
                                                    padding: '2px 8px',
                                                    borderRadius: '12px',
                                                    fontSize: '12px',
                                                    fontWeight: 600,
                                                    background: SEVERITY_COLORS[incident.severity] || '#999',
                                                    color: '#fff',
                                                }}
                                            >
                                                {incident.severity}
                                            </span>
                                        </td>
                                        <td style={{padding: '10px 4px', opacity: 0.7}}>{incident.reportedBy}</td>
                                        <td style={{padding: '10px 4px', opacity: 0.7}}>
                                            {new Date(incident.timestamp).toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                                {processedIncidents.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            style={{padding: '24px 4px', textAlign: 'center', opacity: 0.5}}
                                        >
                                            {'No incidents match your search.'}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            ) : (
                <ReadinessTab
                    refreshInterval={refreshInterval}
                    darkMode={darkMode}
                />)}
        </div>
    );
};

export default DashboardPage;
