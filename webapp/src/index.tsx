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

// import React, {useState} from 'react';
// import DashboardIcon from './components/DashboardIcon';
// import DashboardModal from './components/DashboardModal';

// let setModalOpen: (open: boolean) => void;

// const DashboardButton: React.FC = () => {
//     const [open, setOpen] = useState(false);
//     setModalOpen = setOpen;
//     return (
//         <>
//             {open && <DashboardModal onClose={() => setOpen(false)} />}
//         </>
//     );
// };

// class C2DashboardPlugin {
//     initialize(registry: any) {
//         // Register the modal root component
//         registry.registerCustomRoute('/dashboard', DashboardPage);

//         // Register channel header button with icon and action separately
//         registry.registerChannelHeaderButtonAction(
//             <DashboardIcon />,
//             () => { setModalOpen(true); },
//             'C2 Dashboard',
//         );
//     }

//     uninitialize() {}
// }

// window.registerPlugin('com.yourname.c2-dashboard', new C2DashboardPlugin());
