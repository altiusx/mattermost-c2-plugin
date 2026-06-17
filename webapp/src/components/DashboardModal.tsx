import React from 'react';
import {
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import GanttChart from './GanttChart';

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
        width: '750px',
        maxHeight: '85vh',
        overflowY: 'auto',
        boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
    };

    return (
        <div style={overlayStyle} onClick={onClose}>
            <div style={modalStyle} onClick={(e) => e.stopPropagation()}>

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
                <ResponsiveContainer width='100%' height={220}>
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
                                <Cell key={index} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>

                {/* Bar Chart */}
                <h3 style={{fontSize: '14px', fontWeight: 600, margin: '16px 0 8px'}}>{'Tasks by Agency'}</h3>
                <ResponsiveContainer width='100%' height={220}>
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

                {/* Gantt Chart */}
                <h3 style={{fontSize: '14px', fontWeight: 600, margin: '16px 0 8px'}}>{'Incident Response Timeline'}</h3>
                <div style={{height: '400px', width: '100%'}}>
                    <GanttChart/>
                </div>

            </div>
        </div>
    );
};

export default DashboardModal;
