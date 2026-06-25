import React, {useEffect, useState, useMemo} from 'react';
import {BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell} from 'recharts';

interface ReadinessDefinition {
    level: number;
    code: string;
    label: string;
    color: string;
    status: string;
    description: string;
}

interface ReadinessUnit {
    id: string;
    name: string;
    role: string;
    readiness: number;
    commandBy: string;
    lastUpdated: number;
}

interface ReadinessData {
    definitions: Record<string, ReadinessDefinition>;
    units: ReadinessUnit[];
}

interface Props {
    refreshInterval: number;
    darkMode: boolean;
}

const ReadinessTab: React.FC<Props> = ({refreshInterval, darkMode}) => {
    const [data, setData] = useState<ReadinessData | null>(null);
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
    const [sortField, setSortField] = useState<'name' | 'readiness' | 'role' | 'lastUpdated'>('readiness');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
    const [search, setSearch] = useState('');
    const [editMode, setEditMode] = useState(false);
    const [sortBy, setSortBy] = useState<'readiness' | 'name' | 'role'>('readiness');
    const [cardOrder, setCardOrder] = useState<string[]>([]);
    const [editingCommandBy, setEditingCommandBy] = useState<Record<string, string>>({});

    const fetchData = () => {
        fetch('/plugins/com.yourname.c2-dashboard/readiness-levels').
            then((r) => r.json()).
            then((d) => {
                setData(d);
                setLastUpdated(new Date());
                setLoading(false);
            }).
            catch((err) => {
                console.error('Failed to fetch readiness levels', err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, refreshInterval);
        return () => clearInterval(interval);
    }, [refreshInterval]);

    // Load saved card order from localStorage when data arrives
    useEffect(() => {
        if (data) {
            const saved = localStorage.getItem('c2-dashboard-card-order');
            if (saved) {
                const savedOrder = JSON.parse(saved) as string[];
                const currentIds = data.units.map((u) => u.id);
                const isValid = savedOrder.length === currentIds.length &&
                    savedOrder.every((id) => currentIds.includes(id));
                if (isValid) {
                    setCardOrder(savedOrder);
                    return;
                }
            }
            setCardOrder(data.units.map((u) => u.id));
        }
    }, [data]);

    const handleUpdateReadiness = (unitId: string, readiness: number) => {
        fetch(`/plugins/com.yourname.c2-dashboard/units/readiness/single?unitId=${unitId}`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({readiness}),
        }).
            then((r) => r.json()).
            then(() => fetchData()).
            catch((err) => console.error('Failed to update readiness', err));
    };

    const handleCommandByChange = (unitId: string, value: string) => {
        setEditingCommandBy((prev) => ({...prev, [unitId]: value}));
    };

    const handleCommandBySave = (unitId: string) => {
        const value = editingCommandBy[unitId];
        if (value === undefined) {
            return;
        }
        localStorage.setItem(`c2-commandby-${unitId}`, value);
        fetchData(); // refresh to trigger re-render
    };

    const handleMoveCard = (unitId: string, direction: 'left' | 'right') => {
        const index = cardOrder.indexOf(unitId);
        if (direction === 'left' && index === 0) {
            return;
        }
        if (direction === 'right' && index === cardOrder.length - 1) {
            return;
        }
        const newOrder = [...cardOrder];
        const swapIndex = direction === 'left' ? index - 1 : index + 1;
        [newOrder[index], newOrder[swapIndex]] = [newOrder[swapIndex], newOrder[index]];
        setCardOrder(newOrder);
        localStorage.setItem('c2-dashboard-card-order', JSON.stringify(newOrder));
    };

    const handleToggleEditMode = () => {
        if (!editMode && data) {
        // Pre-populate editingCommandBy with current values
            const initial: Record<string, string> = {};
            data.units.forEach((unit) => {
                initial[unit.id] = getCommandBy(unit);
            });
            setEditingCommandBy(initial);
        }
        setEditMode((prev) => !prev);
    };

    const displayUnits = useMemo(() => {
        if (!data) {
            return [];
        }
        if (editMode) {
            return cardOrder.
                map((id) => data.units.find((u) => u.id === id)).
                filter(Boolean) as ReadinessUnit[];
        }
        return [...data.units].sort((a, b) => {
            if (sortBy === 'name') {
                return a.name.localeCompare(b.name);
            }
            if (sortBy === 'role') {
                return a.role.localeCompare(b.role);
            }
            return a.readiness - b.readiness;
        });
    }, [data, editMode, cardOrder, sortBy]);

    const processedUnits = useMemo(() => {
        if (!data) {
            return [];
        }
        const filtered = data.units.filter((unit) => {
            const q = search.toLowerCase();
            return (
                unit.name.toLowerCase().includes(q) ||
                unit.role.toLowerCase().includes(q) ||
                getCommandBy(unit).toLowerCase().includes(q)
            );
        });

        return filtered.sort((a, b) => {
            let comparison = 0;
            if (sortField === 'name') {
                comparison = a.name.localeCompare(b.name);
            } else if (sortField === 'readiness') {
                comparison = a.readiness - b.readiness;
            } else if (sortField === 'role') {
                comparison = a.role.localeCompare(b.role);
            } else if (sortField === 'lastUpdated') {
                comparison = a.lastUpdated - b.lastUpdated;
            }
            return sortDirection === 'asc' ? comparison : -comparison;
        });
    }, [data, sortField, sortDirection, search]);

    const handleSort = (field: typeof sortField) => {
        if (sortField === field) {
            setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const sortIndicator = (field: typeof sortField) => {
        if (sortField !== field) {
            return ' ↕';
        }
        return sortDirection === 'asc' ? ' ↑' : ' ↓';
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
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '64px'}}>
                <p>{'Loading...'}</p>
            </div>
        );
    }

    if (!data) {
        return null;
    }

    const barData = Object.values(data.definitions).map((def) => ({
        name: def.code,
        label: def.label,
        count: data.units.filter((u) => u.readiness === def.level).length,
        color: def.color,
    }));

    const getCommandBy = (unit: ReadinessUnit): string => {
        const saved = localStorage.getItem(`c2-commandby-${unit.id}`);
        return saved ?? unit.commandBy;
    };

    return (
        <div>
            {/* Top bar — last updated + sort + edit toggle */}
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
                <div style={{display: 'flex', alignItems: 'center', gap: '6px'}}>
                    {lastUpdated && (
                        <>
                            <span style={{opacity: 0.4, fontSize: '12px'}}>
                                {`Last updated: ${lastUpdated.toLocaleTimeString()}`}
                            </span>
                            <button
                                onClick={fetchData}
                                title='Refresh'
                                style={{background: 'none', border: 'none', cursor: 'pointer', opacity: 0.4, fontSize: '14px', padding: 0, lineHeight: 1}}
                            >
                                {'↻'}
                            </button>
                        </>
                    )}
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                    {!editMode && (
                        <div style={{display: 'flex', alignItems: 'center', gap: '6px'}}>
                            <span style={{fontSize: '12px', opacity: 0.6}}>{'Sort by:'}</span>
                            {(['readiness', 'name', 'role'] as const).map((s) => (
                                <button
                                    key={s}
                                    onClick={() => setSortBy(s)}
                                    style={{
                                        padding: '3px 10px',
                                        borderRadius: '4px',
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontSize: '12px',
                                        fontWeight: sortBy === s ? 600 : 400,
                                        background: sortBy === s ? 'var(--button-bg)' : 'transparent',
                                        color: sortBy === s ? 'var(--button-color)' : 'var(--center-channel-color)',
                                        opacity: sortBy === s ? 1 : 0.6,
                                    }}
                                >
                                    {s === 'readiness' ? 'Status' : s === 'name' ? 'Name' : 'Role'}
                                </button>
                            ))}
                        </div>
                    )}
                    <button
                        onClick={handleToggleEditMode}
                        style={{
                            padding: '6px 12px',
                            borderRadius: '4px',
                            border: '1px solid var(--center-channel-color-24)',
                            background: editMode ? 'var(--button-bg)' : 'none',
                            color: editMode ? 'var(--button-color)' : 'var(--center-channel-color)',
                            cursor: 'pointer',
                            fontSize: '13px',
                        }}
                    >
                        {editMode ? '✓ Done' : '✎ Edit'}
                    </button>
                </div>
            </div>

            {/* Status grid */}
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px', marginBottom: '32px'}}>
                {displayUnits.map((unit, index) => {
                    const def = data.definitions[String(unit.readiness)];
                    return (
                        <div
                            key={unit.id}
                            style={{
                                padding: '16px',
                                borderRadius: '8px',
                                border: `2px solid ${def?.color || '#999'}`,
                                background: darkMode ? `${def?.color || '#999'}30` : `${def?.color || '#999'}15`,
                            }}
                        >
                            {/* Card header */}
                            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px'}}>
                                <span style={{fontWeight: 700, fontSize: '16px'}}>{unit.name}</span>
                                <span
                                    style={{
                                        padding: '2px 6px',
                                        borderRadius: '4px',
                                        fontSize: '11px',
                                        fontWeight: 700,
                                        background: def?.color || '#999',
                                        color: '#fff',
                                    }}
                                >
                                    {def?.code || `C-${unit.readiness}`}
                                </span>
                            </div>

                            {/* Role */}
                            <div style={{fontSize: '12px', opacity: 0.7, marginBottom: '4px'}}>{unit.role}</div>

                            {/* CommandBy */}
                            {editMode ? (
                                <input
                                    type='text'
                                    value={editingCommandBy[unit.id] ?? getCommandBy(unit)}
                                    placeholder='Commander...'
                                    onChange={(e) => handleCommandByChange(unit.id, e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            handleCommandBySave(unit.id);
                                        }
                                    }}
                                    style={{
                                        width: '100%',
                                        padding: '3px 6px',
                                        borderRadius: '4px',
                                        border: darkMode ? '1px solid #0f3460' : '1px solid #e0e0e0',
                                        background: darkMode ? '#0f3460' : '#ffffff',
                                        color: darkMode ? '#e0e0e0' : '#1a1a2e',
                                        fontSize: '12px',
                                        marginBottom: '8px',
                                        boxSizing: 'border-box',
                                    }}
                                />
                            ) : (
                                <div style={{fontSize: '12px', opacity: 0.7, marginBottom: '8px'}}>{getCommandBy(unit)}</div>
                            )}

                            {/* Readiness dropdown — edit mode only */}
                            {editMode && (
                                <select
                                    value={unit.readiness}
                                    onChange={(e) => handleUpdateReadiness(unit.id, parseInt(e.target.value, 10))}
                                    style={{
                                        width: '100%',
                                        padding: '4px 8px',
                                        borderRadius: '4px',
                                        border: `1px solid ${def?.color || '#999'}`,
                                        background: 'var(--center-channel-bg)',
                                        color: 'var(--center-channel-color)',
                                        fontSize: '12px',
                                        cursor: 'pointer',
                                        marginBottom: '8px',
                                    }}
                                >
                                    {Object.values(data.definitions).map((d) => (
                                        <option
                                            key={d.level}
                                            value={d.level}
                                        >
                                            {`${d.code} — ${d.label}`}
                                        </option>
                                    ))}
                                </select>
                            )}

                            {/* Move buttons — edit mode only */}
                            {editMode && (
                                <div style={{display: 'flex', gap: '4px', marginBottom: '8px'}}>
                                    <button
                                        onClick={() => handleMoveCard(unit.id, 'left')}
                                        disabled={index === 0}
                                        style={{
                                            flex: 1,
                                            padding: '2px',
                                            borderRadius: '4px',
                                            border: '1px solid var(--center-channel-color-24)',
                                            background: 'none',
                                            cursor: index === 0 ? 'not-allowed' : 'pointer',
                                            opacity: index === 0 ? 0.3 : 0.7,
                                            fontSize: '12px',
                                        }}
                                    >
                                        {'←'}
                                    </button>
                                    <button
                                        onClick={() => handleMoveCard(unit.id, 'right')}
                                        disabled={index === displayUnits.length - 1}
                                        style={{
                                            flex: 1,
                                            padding: '2px',
                                            borderRadius: '4px',
                                            border: '1px solid var(--center-channel-color-24)',
                                            background: 'none',
                                            cursor: index === displayUnits.length - 1 ? 'not-allowed' : 'pointer',
                                            opacity: index === displayUnits.length - 1 ? 0.3 : 0.7,
                                            fontSize: '12px',
                                        }}
                                    >
                                        {'→'}
                                    </button>
                                </div>
                            )}

                            <div style={{fontSize: '11px', opacity: 0.4, marginTop: '4px'}}>
                                {new Date(unit.lastUpdated).toLocaleTimeString()}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Bar chart + legend */}
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', marginBottom: '32px'}}>
                <div style={cardStyle}>
                    <h2 style={{margin: '0 0 16px', fontSize: '16px', fontWeight: 600}}>{'Units by Readiness Level'}</h2>
                    <ResponsiveContainer
                        width='100%'
                        height={250}
                    >
                        <BarChart data={barData}>
                            <CartesianGrid
                                strokeDasharray='3 3'
                                stroke={darkMode ? '#0f3460' : '#e0e0e0'}
                            />
                            <XAxis
                                dataKey='name'
                                stroke={darkMode ? '#aaa' : '#666'}
                            />
                            <YAxis
                                allowDecimals={false}
                                stroke={darkMode ? '#aaa' : '#666'}
                            />
                            <Tooltip formatter={(value, _, props) => [value, props.payload.label]}/>
                            <Bar
                                dataKey='count'
                                name='Units'
                            >
                                {barData.map((entry, index) => (
                                    <Cell
                                        key={index}
                                        fill={entry.color}
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div style={cardStyle}>
                    <h2 style={{margin: '0 0 16px', fontSize: '16px', fontWeight: 600}}>{'Readiness Definitions'}</h2>
                    <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
                        {Object.values(data.definitions).map((def) => (
                            <div
                                key={def.level}
                                style={{display: 'flex', gap: '12px', alignItems: 'flex-start'}}
                            >
                                <span
                                    style={{
                                        padding: '2px 8px',
                                        borderRadius: '4px',
                                        fontSize: '12px',
                                        fontWeight: 700,
                                        background: def.color,
                                        color: '#fff',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {def.code}
                                </span>
                                <div>
                                    <div style={{fontSize: '13px', fontWeight: 600}}>{def.label}</div>
                                    <div style={{fontSize: '12px', opacity: 0.6}}>{def.description}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Units table */}
            <div style={cardStyle}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
                    <h2 style={{margin: 0, fontSize: '16px', fontWeight: 600}}>{'Unit Readiness'}</h2>
                    <input
                        type='text'
                        placeholder='Search by name, role, or commander...'
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{
                            padding: '6px 12px',
                            borderRadius: '4px',
                            border: darkMode ? '1px solid #0f3460' : '1px solid #e0e0e0',
                            background: darkMode ? '#16213e' : '#ffffff',
                            color: darkMode ? '#e0e0e0' : '#1a1a2e',
                            fontSize: '13px',
                            width: '280px',
                        }}
                    />
                </div>
                <table style={{width: '100%', borderCollapse: 'collapse', fontSize: '14px'}}>
                    <thead>
                        <tr style={{borderBottom: darkMode ? '1px solid #0f3460' : '1px solid #e0e0e0'}}>
                            <th
                                style={thStyle}
                                onClick={() => handleSort('name')}
                            >{`Unit${sortIndicator('name')}`}</th>
                            <th
                                style={thStyle}
                                onClick={() => handleSort('role')}
                            >{`Role${sortIndicator('role')}`}</th>
                            <th
                                style={thStyle}
                                onClick={() => handleSort('readiness')}
                            >{`Readiness${sortIndicator('readiness')}`}</th>
                            <th style={{...thStyle, cursor: 'default'}}>{'Commanded By'}</th>
                            <th
                                style={thStyle}
                                onClick={() => handleSort('lastUpdated')}
                            >{`Last Updated${sortIndicator('lastUpdated')}`}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {processedUnits.map((unit) => {
                            const def = data.definitions[String(unit.readiness)];
                            return (
                                <tr
                                    key={unit.id}
                                    style={{borderBottom: darkMode ? '2px solid #0f3460' : '2px solid #e0e0e0'}}
                                >
                                    <td style={{padding: '10px 4px', fontWeight: 600}}>{unit.name}</td>
                                    <td style={{padding: '10px 4px', opacity: 0.7}}>{unit.role}</td>
                                    <td style={{padding: '10px 4px'}}>
                                        <span
                                            style={{
                                                padding: '2px 8px',
                                                borderRadius: '12px',
                                                fontSize: '12px',
                                                fontWeight: 600,
                                                background: def?.color || '#999',
                                                color: '#fff',
                                            }}
                                        >
                                            {def ? `${def.code} — ${def.label}` : `C-${unit.readiness}`}
                                        </span>
                                    </td>
                                    <td style={{padding: '10px 4px', opacity: 0.7}}>{getCommandBy(unit)}</td>
                                    <td style={{padding: '10px 4px', opacity: 0.7}}>
                                        {new Date(unit.lastUpdated).toLocaleString()}
                                    </td>
                                </tr>
                            );
                        })}
                        {processedUnits.length === 0 && (
                            <tr>
                                <td
                                    colSpan={5}
                                    style={{padding: '24px 4px', textAlign: 'center', opacity: 0.5}}
                                >
                                    {'No units match your search.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ReadinessTab;
