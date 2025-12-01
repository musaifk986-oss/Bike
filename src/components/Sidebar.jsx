// // // src/components/Sidebar.jsx
// // import React, { useState } from 'react';
// // import './Sidebar.css';

// // const Sidebar = ({ activeView, onViewChange, isCollapsed, onToggleCollapse }) => {
// //     const [hoveredItem, setHoveredItem] = useState(null);

// //     const navigationItems = [
// //         {
// //             id: 'dashboard',
// //             name: 'Safety Dashboard',
// //             icon: '🛡️',
// //             description: 'Live detection monitoring',
// //             badge: null
// //         },
// //         {
// //             id: 'route-creation',
// //             name: 'Route Creation',
// //             icon: '🗺️',
// //             description: 'Create and edit routes',
// //             badge: null
// //         },
// //         {
// //             id: 'route-execution',
// //             name: 'Route Execution',
// //             icon: '▶️',
// //             description: 'Execute saved routes',
// //             badge: null
// //         },
// //         {
// //             id: 'route-management',
// //             name: 'Route Management',
// //             icon: '📂',
// //             description: 'Manage saved routes',
// //             badge: null
// //         },
// //         {
// //             id: 'settings',
// //             name: 'Settings',
// //             icon: '⚙️',
// //             description: 'System configuration',
// //             badge: null
// //         }
// //     ];

// //     const handleItemClick = (itemId) => {
// //         onViewChange(itemId);
// //     };

// //     return (
// //         <div className={`sidebar ${isCollapsed ? 'collapsed' : 'expanded'}`}>
// //             {/* Sidebar Header */}
// //             <div className="sidebar-header">
// //                 <div className="logo-container">
// //                     <div className="logo-icon">🤖</div>
// //                     {!isCollapsed && (
// //                         <div className="logo-text">
// //                             <span className="logo-title">RoboNav</span>
// //                             <span className="logo-subtitle">Control System</span>
// //                         </div>
// //                     )}
// //                 </div>
// //                 <button
// //                     className="collapse-toggle"
// //                     onClick={onToggleCollapse}
// //                     title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
// //                 >
// //                     <span className={`toggle-icon ${isCollapsed ? 'collapsed' : ''}`}>
// //                         ◀
// //                     </span>
// //                 </button>
// //             </div>

// //             {/* Navigation Menu */}
// //             <nav className="sidebar-nav">
// //                 <ul className="nav-list">
// //                     {navigationItems.map((item) => (
// //                         <li key={item.id} className="nav-item">
// //                             <button
// //                                 className={`nav-button ${activeView === item.id ? 'active' : ''}`}
// //                                 onClick={() => handleItemClick(item.id)}
// //                                 onMouseEnter={() => setHoveredItem(item.id)}
// //                                 onMouseLeave={() => setHoveredItem(null)}
// //                                 title={isCollapsed ? item.name : ''}
// //                             >
// //                                 <span className="nav-icon">{item.icon}</span>
// //                                 {!isCollapsed && (
// //                                     <div className="nav-content">
// //                                         <span className="nav-name">{item.name}</span>
// //                                         <span className="nav-description">{item.description}</span>
// //                                     </div>
// //                                 )}
// //                                 {item.badge && (
// //                                     <span className="nav-badge">{item.badge}</span>
// //                                 )}

// //                                 {/* Active Indicator */}
// //                                 {activeView === item.id && (
// //                                     <div className="active-indicator"></div>
// //                                 )}
// //                             </button>

// //                             {/* Tooltip for collapsed state */}
// //                             {isCollapsed && hoveredItem === item.id && (
// //                                 <div className="nav-tooltip">
// //                                     <div className="tooltip-content">
// //                                         <span className="tooltip-title">{item.name}</span>
// //                                         <span className="tooltip-description">{item.description}</span>
// //                                     </div>
// //                                 </div>
// //                             )}
// //                         </li>
// //                     ))}
// //                 </ul>
// //             </nav>

// //             {/* Sidebar Footer */}
// //             <div className="sidebar-footer">
// //                 {!isCollapsed && (
// //                     <div className="footer-content">
// //                         <div className="system-status">
// //                             <div className="status-indicator online"></div>
// //                             <span className="status-text">System Online</span>
// //                         </div>
// //                         <div className="version-info">
// //                             v2.1.0
// //                         </div>
// //                     </div>
// //                 )}
// //                 {isCollapsed && (
// //                     <div className="footer-collapsed">
// //                         <div className="status-indicator online"></div>
// //                     </div>
// //                 )}
// //             </div>

// //             {/* Sidebar Background Overlay */}
// //             <div className="sidebar-overlay"></div>
// //         </div>
// //     );
// // };

// // export default Sidebar;







// // src/components/Sidebar.jsx
// import React, { useState } from 'react';
// import './Sidebar.css';

// const Sidebar = ({ activeView, onViewChange, isCollapsed, onToggleCollapse }) => {
//     const [hoveredItem, setHoveredItem] = useState(null);

//     const navigationItems = [
//         {
//             id: 'dashboard',
//             name: 'Live Detection',
//             icon: '🛡',
//             description: 'Live detection monitoring',
//             badge: null
//         },
//         {
//             id: 'route-creation',
//             name: 'Route Creation',
//             icon: '🗺',
//             description: 'Create and edit routes',
//             badge: null
//         },
//         {
//             id: 'route-execution',
//             name: 'Route Execution',
//             icon: '▶',
//             description: 'Execute saved routes',
//             badge: null
//         },
//         {
//             id: 'route-management',
//             name: 'Route Management',
//             icon: '📂',
//             description: 'Manage saved routes',
//             badge: null
//         },
//         {
//             id: 'settings',
//             name: 'Settings',
//             icon: '⚙',
//             description: 'System configuration',
//             badge: null
//         }
//     ];

//     const handleItemClick = (itemId) => {
//         onViewChange(itemId);
//     };

//     return (
//         <div className={`sidebar ${isCollapsed ? 'collapsed' : 'expanded'}`}>
//             {/* Sidebar Header */}
//             <div className="sidebar-header">
//                 <div className="logo-container">
//                     <div className="logo-icon">🤖</div>
//                     {!isCollapsed && (
//                         <div className="logo-text">
//                             <span className="logo-title">RoboNav</span>
//                             <span className="logo-subtitle">Control System</span>
//                         </div>
//                     )}
//                 </div>
//                 <button
//                     className="collapse-toggle"
//                     onClick={onToggleCollapse}
//                     title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
//                 >
//                     <span className={`toggle-icon ${isCollapsed ? 'collapsed' : ''}`}>
//                         ◀
//                     </span>
//                 </button>
//             </div>

//             {/* Navigation Menu */}
//             <nav className="sidebar-nav">
//                 <ul className="nav-list">
//                     {navigationItems.map((item) => (
//                         <li key={item.id} className="nav-item">
//                             <button
//                                 className={`nav-button ${activeView === item.id ? 'active' : ''}`}
//                                 onClick={() => handleItemClick(item.id)}
//                                 onMouseEnter={() => setHoveredItem(item.id)}
//                                 onMouseLeave={() => setHoveredItem(null)}
//                                 title={isCollapsed ? item.name : ''}
//                             >
//                                 <span className="nav-icon">{item.icon}</span>
//                                 {!isCollapsed && (
//                                     <div className="nav-content">
//                                         <span className="nav-name">{item.name}</span>
//                                         <span className="nav-description">{item.description}</span>
//                                     </div>
//                                 )}
//                                 {item.badge && (
//                                     <span className="nav-badge">{item.badge}</span>
//                                 )}

//                                 {/* Active Indicator */}
//                                 {activeView === item.id && (
//                                     <div className="active-indicator"></div>
//                                 )}
//                             </button>

//                             {/* Tooltip for collapsed state */}
//                             {isCollapsed && hoveredItem === item.id && (
//                                 <div className="nav-tooltip">
//                                     <div className="tooltip-content">
//                                         <span className="tooltip-title">{item.name}</span>
//                                         <span className="tooltip-description">{item.description}</span>
//                                     </div>
//                                 </div>
//                             )}
//                         </li>
//                     ))}
//                 </ul>
//             </nav>

//             {/* Sidebar Footer */}
//             <div className="sidebar-footer">
//                 {!isCollapsed && (
//                     <div className="footer-content">
//                         <div className="system-status">
//                             <div className="status-indicator online"></div>
//                             <span className="status-text">System Online</span>
//                         </div>
//                         <div className="version-info">
//                             v2.1.0
//                         </div>
//                     </div>
//                 )}
//                 {isCollapsed && (
//                     <div className="footer-collapsed">
//                         <div className="status-indicator online"></div>
//                     </div>
//                 )}
//             </div>

//             {/* Sidebar Background Overlay */}
//             <div className="sidebar-overlay"></div>
//         </div>
//     );
// };

// export default Sidebar;





// src/components/Sidebar.jsx
import React, { useState } from 'react';
import './Sidebar.css';

const Sidebar = ({ activeView, onViewChange, isCollapsed, onToggleCollapse, isRouteExecuting, executingRouteName }) => {
    const [hoveredItem, setHoveredItem] = useState(null);
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const navigationItems = [
        {
            id: 'dashboard',
            name: 'Live Detection',
            icon: '🛡',
            description: 'Live detection monitoring',
            badge: null
        },
        {
            id: 'route-creation',
            name: 'Route Creation',
            icon: '🗺',
            description: 'Create and edit routes',
            badge: null
        },
        {
            id: 'route-execution',
            name: 'Route Execution',
            icon: '▶',
            description: 'Execute saved routes',
            badge: isRouteExecuting ? '●' : null
        },
        {
            id: 'route-management',
            name: 'Route Management',
            icon: '📂',
            description: 'Manage saved routes',
            badge: null
        },
        // {
        //     id: 'settings',
        //     name: 'Settings',
        //     icon: '⚙',
        //     description: 'System configuration',
        //     badge: null
        // }
    ];

    const handleItemClick = (itemId) => {
        onViewChange(itemId);
        // Close mobile menu after selecting item
        setIsMobileOpen(false);
    };

    return (
        <>
            {/* Mobile Hamburger Menu - Only visible on small screens */}
            <div className="mobile-header">
                <div className="mobile-logo">🤖 RoboNav</div>
                <button 
                    className="hamburger-menu"
                    onClick={() => setIsMobileOpen(!isMobileOpen)}
                    title="Toggle Menu"
                >
                    <span className={`hamburger-icon ${isMobileOpen ? 'open' : ''}`}>
                        ☰
                    </span>
                </button>
            </div>

            {/* Desktop Sidebar + Mobile Sidebar (toggle-able) */}
            <div className={`sidebar ${isCollapsed ? 'collapsed' : 'expanded'} ${isMobileOpen ? 'mobile-open' : ''}`}>
            {/* Sidebar Header */}
            <div className="sidebar-header">
                <div className="logo-container">
                    <div className="logo-icon">🤖</div>
                    {!isCollapsed && (
                        <div className="logo-text">
                            <span className="logo-title">RoboNav</span>
                            <span className="logo-subtitle">Control System</span>
                        </div>
                    )}
                </div>
                <button
                    className="collapse-toggle"
                    onClick={onToggleCollapse}
                    title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                >
                    <span className={`toggle-icon ${isCollapsed ? 'collapsed' : ''}`}>
                        ◀
                    </span>
                </button>
            </div>

            {/* Route Execution Status */}
            {isRouteExecuting && (
                <div className="execution-status-bar">
                    <div className="execution-indicator">
                        <div className="execution-pulse"></div>
                        {!isCollapsed && (
                            <div className="execution-text">
                                <span className="execution-label">Executing</span>
                                <span className="execution-route">{executingRouteName}</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Navigation Menu */}
            <nav className="sidebar-nav">
                <ul className="nav-list">
                    {navigationItems.map((item) => (
                        <li key={item.id} className="nav-item">
                            <button
                                className={`nav-button ${activeView === item.id ? 'active' : ''} ${item.id === 'route-execution' && isRouteExecuting ? 'executing' : ''}`}
                                onClick={() => handleItemClick(item.id)}
                                onMouseEnter={() => setHoveredItem(item.id)}
                                onMouseLeave={() => setHoveredItem(null)}
                                title={isCollapsed ? item.name : ''}
                            >
                                <span className="nav-icon">{item.icon}</span>
                                {!isCollapsed && (
                                    <div className="nav-content">
                                        <span className="nav-name">{item.name}</span>
                                        <span className="nav-description">{item.description}</span>
                                    </div>
                                )}
                                {item.badge && (
                                    <span className={`nav-badge ${item.id === 'route-execution' && isRouteExecuting ? 'executing' : ''}`}>{item.badge}</span>
                                )}

                                {/* Active Indicator */}
                                {activeView === item.id && (
                                    <div className="active-indicator"></div>
                                )}
                            </button>

                            {/* Tooltip for collapsed state */}
                            {isCollapsed && hoveredItem === item.id && (
                                <div className="nav-tooltip">
                                    <div className="tooltip-content">
                                        <span className="tooltip-title">{item.name}</span>
                                        <span className="tooltip-description">{item.description}</span>
                                        {isRouteExecuting && item.id === 'route-execution' && (
                                            <span className="tooltip-execution">Executing: {executingRouteName}</span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            </nav>

            {/* Sidebar Footer */}
            <div className="sidebar-footer">
                {!isCollapsed && (
                    <div className="footer-content">
                        <div className="system-status">
                            <div className="status-indicator online"></div>
                            <span className="status-text">System Online</span>
                        </div>
                        <div className="version-info">
                            v2.1.0
                        </div>
                    </div>
                )}
                {isCollapsed && (
                    <div className="footer-collapsed">
                        <div className="status-indicator online"></div>
                    </div>
                )}
            </div>

            {/* Sidebar Background Overlay */}
            <div className="sidebar-overlay"></div>
        </div>
        </>
    );
};

export default Sidebar;