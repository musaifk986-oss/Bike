// // src/components/RouteList.jsx
// import React, { useState, useEffect } from 'react';
// import { db } from '../services/firebase';
// import { ref, onValue, off, remove } from 'firebase/database';

// // The prop being passed in is 'onEdit', so we destructure it here.
// const RouteList = ({ onEdit }) => {
//     const [routes, setRoutes] = useState([]);
//     const [selectedRoute, setSelectedRoute] = useState(null);

//     useEffect(() => {
//         const routesRef = ref(db, 'routes');
//         const listener = onValue(routesRef, (snapshot) => {
//             const data = snapshot.val();
//             const routesArray = data
//                 ? Object.keys(data).map(key => ({ id: key, ...data[key] })).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
//                 : [];
//             setRoutes(routesArray);
//         });

//         return () => off(routesRef, 'value', listener);
//     }, []);

//     const handleDelete = (routeId) => {
//         if (window.confirm('Are you sure you want to delete this route?')) {
//             const routeRef = ref(db, `routes/${routeId}`);
//             remove(routeRef)
//                 .then(() => {
//                     alert('Route deleted successfully!');
//                     if (selectedRoute?.id === routeId) {
//                         setSelectedRoute(null);
//                     }
//                 })
//                 .catch((error) => {
//                     alert('Failed to delete route.');
//                     console.error('Error deleting route: ', error);
//                 });
//         }
//     };

//     return (
//         <div className="route-list-panel">
//             <h2>Saved Routes</h2>
//             <div className="route-list">
//                 {routes.length > 0 ? (
//                     routes.map(route => (
//                         <div
//                             key={route.id}
//                             className={`route-item ${selectedRoute?.id === route.id ? 'selected' : ''}`}
//                         >
//                             <span className="route-name" onClick={() => setSelectedRoute(route)}>
//                                 {route.name}
//                             </span>
//                             <div className="route-actions">
//                                 {/* CORRECTED LINE: Changed setEditingRoute to onEdit */}
//                                 <button onClick={() => onEdit(route)} className="edit">Edit</button>
//                                 <button onClick={() => handleDelete(route.id)} className="delete">Delete</button>
//                             </div>
//                         </div>
//                     ))
//                 ) : (
//                     <p>No routes saved yet.</p>
//                 )}
//             </div>
//             {selectedRoute && (
//                 <div className="selected-route-details">
//                     <h3>Details for "{selectedRoute.name}"</h3>
//                     <ul>
//                         {selectedRoute.moves.map((move, index) => (
//                             <li key={index}>
//                                 {index + 1}. Move {move.direction} for {move.duration} seconds.
//                             </li>
//                         ))}
//                     </ul>
//                 </div>
//             )}
//         </div>
//     );
// };

// export default RouteList;





// src/components/RouteList.jsx
import React, { useState, useEffect } from 'react';
import { db } from '../services/firebase';
import { ref, onValue, off, remove } from 'firebase/database';

const RouteList = ({ onEdit }) => {
    const [routes, setRoutes] = useState([]);
    const [selectedRoute, setSelectedRoute] = useState(null);

    useEffect(() => {
        const routesRef = ref(db, 'routes');
        const listener = onValue(routesRef, (snapshot) => {
            const data = snapshot.val();
            const routesArray = data
                ? Object.keys(data).map(key => ({ id: key, ...data[key] })).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                : [];
            setRoutes(routesArray);
        });

        return () => off(routesRef, 'value', listener);
    }, []);

    // Function to format bicycle movement directions for display
    const formatBicycleDirection = (direction) => {
        const directionMap = {
            'forward': '🚴 Forward',
            'backward': '🚴 Backward',
            'forward-left': '🚴↰ Forward + Left Turn',
            'forward-right': '🚴↱ Forward + Right Turn',
            'backward-left': '🚴↰ Backward + Left Turn',
            'backward-right': '🚴↱ Backward + Right Turn',
            // Legacy support for old directions
            'left': '← Left Turn',
            'right': '→ Right Turn'
        };
        return directionMap[direction] || direction;
    };

    // Function to get movement type for styling
    const getMovementType = (direction) => {
        if (direction.includes('forward')) return 'forward';
        if (direction.includes('backward')) return 'backward';
        if (direction.includes('left') || direction.includes('right')) return 'turn';
        return 'default';
    };

    // Function to calculate total route duration
    const getTotalDuration = (moves) => {
        if (!moves || !Array.isArray(moves)) return 0;
        return moves.reduce((total, move) => total + (move.duration || 0), 0);
    };

    // Function to get route statistics
    const getRouteStats = (moves) => {
        if (!moves || !Array.isArray(moves)) {
            return { total: 0, forward: 0, backward: 0, turns: 0 };
        }

        const stats = moves.reduce((acc, move) => {
            acc.total++;
            if (move.direction?.includes('forward')) acc.forward++;
            else if (move.direction?.includes('backward')) acc.backward++;

            if (move.direction?.includes('left') || move.direction?.includes('right')) acc.turns++;

            return acc;
        }, { total: 0, forward: 0, backward: 0, turns: 0 });

        return stats;
    };

    const handleDelete = (routeId) => {
        if (window.confirm('Are you sure you want to delete this bicycle route?')) {
            const routeRef = ref(db, `routes/${routeId}`);
            remove(routeRef)
                .then(() => {
                    alert('Bicycle route deleted successfully!');
                    if (selectedRoute?.id === routeId) {
                        setSelectedRoute(null);
                    }
                })
                .catch((error) => {
                    alert('Failed to delete bicycle route.');
                    console.error('Error deleting route: ', error);
                });
        }
    };

    return (
        <div className="route-list-panel bicycle-routes">
            <h2>🚴 Saved Bicycle Routes</h2>

            <div className="route-list">
                {routes.length > 0 ? (
                    routes.map(route => {
                        const moves = route.moves ? Object.values(route.moves) : [];
                        const totalDuration = getTotalDuration(moves);
                        const stats = getRouteStats(moves);

                        return (
                            <div
                                key={route.id}
                                className={`route-item ${selectedRoute?.id === route.id ? 'selected' : ''}`}
                            >
                                <div
                                    className="route-header"
                                    onClick={() => setSelectedRoute(route)}
                                >
                                    <div className="route-info">
                                        <span className="route-name">🚴 {route.name}</span>
                                        <div className="route-meta">
                                            <span className="route-duration">
                                                ⏱️ {Math.floor(totalDuration / 60)}m {totalDuration % 60}s
                                            </span>
                                            <span className="route-steps">
                                                📍 {stats.total} movements
                                            </span>
                                        </div>
                                    </div>

                                    <div className="route-stats">
                                        {stats.forward > 0 && (
                                            <span className="stat-badge forward">
                                                🚴 {stats.forward}
                                            </span>
                                        )}
                                        {stats.backward > 0 && (
                                            <span className="stat-badge backward">
                                                🚴 {stats.backward}
                                            </span>
                                        )}
                                        {stats.turns > 0 && (
                                            <span className="stat-badge turn">
                                                🔄 {stats.turns}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="route-actions">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onEdit(route);
                                        }}
                                        className="edit-btn"
                                        title="Edit Route"
                                    >
                                        ✏️ Edit
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDelete(route.id);
                                        }}
                                        className="delete-btn"
                                        title="Delete Route"
                                    >
                                        🗑️ Delete
                                    </button>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="no-routes">
                        <div className="no-routes-icon">🚴</div>
                        <p>No bicycle routes saved yet.</p>
                        <p>Create your first bicycle route to get started!</p>
                    </div>
                )}
            </div>

            {selectedRoute && (
                <div className="selected-route-details">
                    <div className="details-header">
                        <h3>🚴 Route: "{selectedRoute.name}"</h3>
                        <div className="route-summary">
                            {(() => {
                                const moves = selectedRoute.moves ? Object.values(selectedRoute.moves) : [];
                                const totalDuration = getTotalDuration(moves);
                                const stats = getRouteStats(moves);

                                return (
                                    <div className="summary-stats">
                                        <div className="summary-item">
                                            <span className="summary-label">Total Time:</span>
                                            <span className="summary-value">
                                                {Math.floor(totalDuration / 60)}m {totalDuration % 60}s
                                            </span>
                                        </div>
                                        <div className="summary-item">
                                            <span className="summary-label">Movements:</span>
                                            <span className="summary-value">{stats.total}</span>
                                        </div>
                                        <div className="summary-item">
                                            <span className="summary-label">Forward:</span>
                                            <span className="summary-value">{stats.forward}</span>
                                        </div>
                                        <div className="summary-item">
                                            <span className="summary-label">Backward:</span>
                                            <span className="summary-value">{stats.backward}</span>
                                        </div>
                                        <div className="summary-item">
                                            <span className="summary-label">Turns:</span>
                                            <span className="summary-value">{stats.turns}</span>
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                    </div>

                    <div className="movements-list">
                        <h4>Movement Sequence:</h4>
                        <ul>
                            {selectedRoute.moves ? Object.values(selectedRoute.moves).map((move, index) => (
                                <li key={index} className={`movement-item ${getMovementType(move.direction)}`}>
                                    <span className="movement-number">{index + 1}</span>
                                    <span className="movement-description">
                                        {formatBicycleDirection(move.direction)}
                                    </span>
                                    <span className="movement-duration">
                                        {move.duration}s
                                    </span>
                                </li>
                            )) : (
                                <li className="no-movements">No movements recorded</li>
                            )}
                        </ul>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RouteList;