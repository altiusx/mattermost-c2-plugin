import {Gantt, Willow} from '@svar-ui/react-gantt';
import React, {useEffect, useRef} from 'react';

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



// import FrappeGantt from 'frappe-gantt';
// import React, {useEffect, useRef} from 'react';

// const tasks = [
//     {
//         id: '1',
//         name: 'Drone Incursion Detected',
//         start: '2026-06-16',
//         end: '2026-06-17',
//         progress: 100,
//     },
//     {
//         id: '2',
//         name: 'Alert Issued',
//         start: '2026-06-16',
//         end: '2026-06-18',
//         progress: 100,
//     },
//     {
//         id: '3',
//         name: 'Ground Units Deployed',
//         start: '2026-06-17',
//         end: '2026-06-20',
//         progress: 75,
//         dependencies: '1',
//     },
//     {
//         id: '4',
//         name: 'Airspace Closed',
//         start: '2026-06-17',
//         end: '2026-06-22',
//         progress: 60,
//         dependencies: '2',
//     },
//     {
//         id: '5',
//         name: 'Intercept Initiated',
//         start: '2026-06-18',
//         end: '2026-06-21',
//         progress: 50,
//         dependencies: '3',
//     },
//     {
//         id: '6',
//         name: 'Incident Resolved',
//         start: '2026-06-22',
//         end: '2026-06-23',
//         progress: 0,
//         dependencies: '4, 5',
//     },
// ];

// const GanttChart: React.FC = () => {
//     const containerRef = useRef<HTMLDivElement>(null);

//     // const earliestStart = tasks.reduce((earliest, task) => {
//     //     return task.start < earliest ? task.start : earliest;
//     // }, tasks[0].start);

//     useEffect(() => {
//     if (containerRef.current) {
//         const initGantt = () => {
//             // eslint-disable-next-line no-new
//             new FrappeGantt(containerRef.current!, tasks, {
//                 view_mode: 'Day',
//                 date_format: 'YYYY-MM-DD',
//                 scroll_to: 'start',
//             });
//         };

//         if (!document.getElementById('frappe-gantt-styles')) {
//             const style = document.createElement('style');
//             style.id = 'frappe-gantt-styles';
//             fetch('/plugins/com.yourname.c2-dashboard/public/frappe-gantt.css')
//                 .then((r) => r.text())
//                 .then((css) => {
//                     style.textContent = css;
//                     document.head.appendChild(style);
//                     initGantt();
//                 });
//         } else {
//             initGantt();
//         }
//     }
// }, []);

//     return <div ref={containerRef}/>;
// };

// export default GanttChart;
