// import React, { useState, useEffect, useRef } from 'react';
// import { db } from '../services/firebase';
// import { ref, onValue, off, set } from 'firebase/database';

// const RouteExecutor = ({ selectedRouteId, onRouteSelect, isPlaying, onPlayStateChange }) => {
//     // --- STATE FOR UI RENDERING ---
//     const [routes, setRoutes] = useState([]);
//     const [currentMove, setCurrentMove] = useState(null);
//     const [timeLeft, setTimeLeft] = useState(0);

//     // --- REFS FOR THE EXECUTION ENGINE ---
//     const executionTimeoutRef = useRef(null);
//     const countdownIntervalRef = useRef(null);
//     const executionStateRef = useRef({
//         route: null,
//         moveIndex: 0,
//     });

//     // Add a ref to track if execution is stopped to prevent Firebase writes
//     const isStoppedRef = useRef(false);

//     // Function to get servo values based on direction
//     const getServoValues = (direction) => {
//         const servoMap = {
//             'forward': { Servo1: 90, Servo2: 0 },
//             'forward-right': { Servo1: 120, Servo2: 0 },
//             'forward-left': { Servo1: 40, Servo2: 0 },
//             'backward': { Servo1: 90, Servo2: 180 },
//             'backward-left': { Servo1: 40, Servo2: 180 },
//             'backward-right': { Servo1: 120, Servo2: 180 },
//             'stopped': { Servo1: 90, Servo2: 90 },
//             // Legacy support
//             'left': { Servo1: 40, Servo2: 0 },
//             'right': { Servo1: 120, Servo2: 0 }
//         };

//         return servoMap[direction] || { Servo1: 90, Servo2: 90 }; // Default to stopped position
//     };

//     // Fetch all routes from Firebase
//     useEffect(() => {
//         const routesRef = ref(db, 'routes');
//         const listener = onValue(routesRef, (snapshot) => {
//             const data = snapshot.val();
//             const routesArray = data ? Object.keys(data).map(key => {
//                 const moves = data[key].moves ? Object.values(data[key].moves) : [];
//                 return { id: key, name: data[key].name, moves };
//             }) : [];
//             setRoutes(routesArray);
//         });
//         return () => off(routesRef, 'value', listener);
//     }, []);

//     // Function to format bicycle movement directions for display
//     const formatBicycleDirection = (direction) => {
//         const directionMap = {
//             'forward': '🚴 Forward',
//             'backward': '🚴 Backward',
//             'forward-left': '🚴↰ Forward + Left Turn',
//             'forward-right': '🚴↱ Forward + Right Turn',
//             'backward-left': '🚴↰ Backward + Left Turn',
//             'backward-right': '🚴↱ Backward + Right Turn',
//             // Legacy support for old directions
//             'left': '← Left',
//             'right': '→ Right'
//         };
//         return directionMap[direction] || direction;
//     };

//     // Function to get movement icon
//     const getMovementIcon = (direction) => {
//         if (direction.includes('forward')) {
//             if (direction.includes('left')) return '🚴↰';
//             if (direction.includes('right')) return '🚴↱';
//             return '🚴';
//         }
//         if (direction.includes('backward')) {
//             if (direction.includes('left')) return '🚴↰';
//             if (direction.includes('right')) return '🚴↱';
//             return '🚴';
//         }
//         return '🚴';
//     };

//     // --- THE EXECUTION ENGINE ---
//     const runExecutionLoop = () => {
//         // Check if execution has been stopped
//         if (isStoppedRef.current) {
//             return;
//         }

//         const { route, moveIndex } = executionStateRef.current;

//         if (!route || !route.moves || route.moves.length === 0) {
//             handleStop();
//             return;
//         }

//         const move = route.moves[moveIndex];
//         if (!move) {
//             handleStop();
//             return;
//         }

//         // 1. Update UI
//         setCurrentMove(move);
//         setTimeLeft(move.duration);

//         // 2. Update Firebase with servo values only if not stopped
//         if (!isStoppedRef.current) {
//             const servoValues = getServoValues(move.direction);
//             set(ref(db, 'currentRobotRoute'), {
//                 direction: move.direction,
//                 duration: move.duration,
//                 Servo1: servoValues.Servo1,
//                 Servo2: servoValues.Servo2,
//                 timestamp: new Date().toISOString(),
//             }).catch(error => {
//                 console.error('Firebase write error:', error);
//             });
//         }

//         // 3. Schedule the NEXT move
//         executionTimeoutRef.current = setTimeout(() => {
//             // Double check if execution is still running
//             if (!isStoppedRef.current) {
//                 // Update the ref for the next iteration
//                 executionStateRef.current.moveIndex = (moveIndex + 1) % route.moves.length;
//                 // Call the loop again
//                 runExecutionLoop();
//             }
//         }, move.duration * 1000);
//     };

//     // --- UI COUNTDOWN TIMER ---
//     useEffect(() => {
//         clearInterval(countdownIntervalRef.current);
//         if (isPlaying && timeLeft > 0) {
//             countdownIntervalRef.current = setInterval(() => {
//                 setTimeLeft(prev => Math.max(0, prev - 1));
//             }, 1000);
//         }
//         return () => clearInterval(countdownIntervalRef.current);
//     }, [isPlaying, timeLeft]);

//     // --- CONTROL FUNCTIONS ---
//     const handlePlay = () => {
//         const route = routes.find(r => r.id === selectedRouteId);
//         if (!route || route.moves.length === 0) {
//             alert('Please select a route with at least one move.');
//             return;
//         }

//         // Reset the stopped flag
//         isStoppedRef.current = false;

//         // Setup the engine's state via the ref
//         executionStateRef.current = { route, moveIndex: 0 };

//         // Set the UI to "playing" mode
//         onPlayStateChange(true);

//         // Kick off the engine
//         runExecutionLoop();
//     };

//     const handleStop = () => {
//         // 1. Set the stopped flag to prevent any further Firebase writes
//         isStoppedRef.current = true;

//         // 2. Stop the UI
//         onPlayStateChange(false);

//         // 3. Stop the engine by clearing its timers
//         clearTimeout(executionTimeoutRef.current);
//         clearInterval(countdownIntervalRef.current);

//         // 4. Reset the UI state and send stopped command to Firebase
//         setCurrentMove(null);
//         setTimeLeft(0);

//         const stoppedServoValues = getServoValues('stopped');
//         set(ref(db, 'currentRobotRoute'), {
//             direction: "stopped",
//             duration: 0,
//             Servo1: stoppedServoValues.Servo1,
//             Servo2: stoppedServoValues.Servo2,
//             timestamp: new Date().toISOString()
//         }).then(() => {
//             console.log('Firebase updated to stopped state with servo values.');
//         }).catch((error) => {
//             console.error('Error updating Firebase to stopped state:', error);
//         });
//         console.log('Route execution stopped.');
//     };

//     const handlePause = () => {
//         // Set stopped flag to prevent further Firebase writes during pause
//         isStoppedRef.current = true;

//         onPlayStateChange(false);
//         clearTimeout(executionTimeoutRef.current);
//         clearInterval(countdownIntervalRef.current);

//         // Send stopped command to Firebase when pausing
//         const stoppedServoValues = getServoValues('stopped');
//         set(ref(db, 'currentRobotRoute'), {
//             direction: "stopped",
//             duration: 0,
//             Servo1: stoppedServoValues.Servo1,
//             Servo2: stoppedServoValues.Servo2,
//             timestamp: new Date().toISOString()
//         }).then(() => {
//             console.log('Firebase updated to paused/stopped state with servo values.');
//         }).catch((error) => {
//             console.error('Error updating Firebase to paused state:', error);
//         });

//         console.log('Bicycle route execution paused - Firebase communication stopped');
//     };

//     // Handle route selection with name to update in parent component
//     const handleRouteSelection = (e) => {
//         const routeId = e.target.value;
//         const selectedRoute = routes.find(r => r.id === routeId);
//         onRouteSelect(routeId, selectedRoute?.name || '');
//     };

//     // Clean up on component unmount
//     useEffect(() => {
//         return () => {
//             // Ensure all timers are cleared and Firebase communication is stopped
//             isStoppedRef.current = true;
//             clearTimeout(executionTimeoutRef.current);
//             clearInterval(countdownIntervalRef.current);
//         };
//     }, []);

//     // Get route preview with bicycle movements
//     const getRoutePreview = () => {
//         const route = routes.find(r => r.id === selectedRouteId);
//         if (!route || !route.moves || route.moves.length === 0) return null;

//         return route.moves.slice(0, 5).map((move, index) => {
//             const servoValues = getServoValues(move.direction);
//             return (
//                 <div key={index} className="preview-step">
//                     <span className="step-icon">{getMovementIcon(move.direction)}</span>
//                     <span className="step-text">
//                         {formatBicycleDirection(move.direction)} ({move.duration}s)
//                     </span>
//                     <span className="servo-values">
//                         S1:{servoValues.Servo1}° S2:{servoValues.Servo2}°
//                     </span>
//                 </div>
//             );
//         });
//     };

//     return (
//         <div className="route-executor-panel bicycle-executor">
//             <h2>🚴 Bicycle Route Executor</h2>

//             <div className="route-selection">
//                 <label htmlFor="route-select">Select Bicycle Route:</label>
//                 <select
//                     id="route-select"
//                     onChange={handleRouteSelection}
//                     value={selectedRouteId}
//                     disabled={isPlaying}
//                 >
//                     <option value="">-- Select a Bicycle Route --</option>
//                     {routes.map(route => (
//                         <option key={route.id} value={route.id}>
//                             🚴 {route.name} ({route.moves ? Object.keys(route.moves).length : 0} movements)
//                         </option>
//                     ))}
//                 </select>
//             </div>

//             {/* Route Preview */}
//             {selectedRouteId && !isPlaying && (
//                 <div className="route-preview">
//                     <h3>Route Preview:</h3>
//                     <div className="preview-list">
//                         {getRoutePreview()}
//                         {routes.find(r => r.id === selectedRouteId)?.moves?.length > 5 && (
//                             <div className="preview-step more">
//                                 <span className="step-icon">...</span>
//                                 <span className="step-text">
//                                     +{routes.find(r => r.id === selectedRouteId).moves.length - 5} more movements
//                                 </span>
//                             </div>
//                         )}
//                     </div>
//                 </div>
//             )}

//             <div className="execution-display">
//                 <div className="status-section">
//                     <div className={`status-light ${isPlaying ? 'playing' : ''}`}>
//                         {isPlaying ? '🔴' : '⚪'}
//                     </div>
//                     <div className="status-text">
//                         {isPlaying ? 'EXECUTING ROUTE' : 'READY TO EXECUTE'}
//                     </div>
//                 </div>

//                 <div className="move-info">
//                     {isPlaying && currentMove ? (
//                         <div className="current-movement">
//                             <div className="movement-display">
//                                 <span className="movement-icon">
//                                     {getMovementIcon(currentMove.direction)}
//                                 </span>
//                                 <span className="movement-text">
//                                     {formatBicycleDirection(currentMove.direction)}
//                                 </span>
//                             </div>
//                             <div className="servo-display">
//                                 {(() => {
//                                     const servoValues = getServoValues(currentMove.direction);
//                                     return (
//                                         <span className="servo-info">
//                                             Servo1: {servoValues.Servo1}° | Servo2: {servoValues.Servo2}°
//                                         </span>
//                                     );
//                                 })()}
//                             </div>
//                             <div className="time-display">
//                                 <span className="time-left">{timeLeft}</span>
//                                 <span className="time-unit">seconds left</span>
//                             </div>
//                         </div>
//                     ) : (
//                         <div className="ready-display">
//                             <span className="ready-icon">🚴</span>
//                             <span className="ready-text">Ready to Execute Bicycle Route</span>
//                         </div>
//                     )}
//                 </div>
//             </div>

//             <div className="execution-controls">
//                 {!isPlaying ? (
//                     <button
//                         onClick={handlePlay}
//                         disabled={!selectedRouteId}
//                         className="play-button"
//                     >
//                         ▶️ Execute Route
//                     </button>
//                 ) : (
//                     <button
//                         onClick={handlePause}
//                         className="pause-button"
//                     >
//                         ⏸️ Pause Route
//                     </button>
//                 )}
//                 <button
//                     onClick={handleStop}
//                     disabled={!isPlaying && !currentMove}
//                     className="stop-button"
//                 >
//                     ⏹️ Stop Route
//                 </button>
//             </div>

//             {/* Firebase Communication Status */}
//             <div className="communication-status">
//                 <div className="status-indicator">
//                     <span className={`indicator-dot ${isStoppedRef.current ? 'stopped' : (isPlaying ? 'active' : 'idle')}`}></span>
//                     <span className="status-label">
//                         Firebase Communication: {isStoppedRef.current ? 'Stopped' : (isPlaying ? 'Active' : 'Idle')}
//                     </span>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default RouteExecutor;






// import React, { useState, useEffect, useRef } from 'react';
// import { db } from '../services/firebase';
// import { ref, onValue, off, set } from 'firebase/database';

// const RouteExecutor = ({ selectedRouteId, onRouteSelect, isPlaying, onPlayStateChange }) => {
//     // --- STATE FOR UI RENDERING ---
//     const [routes, setRoutes] = useState([]);
//     const [currentMove, setCurrentMove] = useState(null);
//     const [timeLeft, setTimeLeft] = useState(0);
//     const [fireDetected, setFireDetected] = useState(false);
//     const [fireDetectionPause, setFireDetectionPause] = useState(false);

//     // --- REFS FOR THE EXECUTION ENGINE ---
//     const executionTimeoutRef = useRef(null);
//     const countdownIntervalRef = useRef(null);
//     const fireDetectionTimeoutRef = useRef(null);
//     const executionStateRef = useRef({
//         route: null,
//         moveIndex: 0,
//     });

//     // Add a ref to track if execution is stopped to prevent Firebase writes
//     const isStoppedRef = useRef(false);

//     // Add refs for fire detection handling
//     const fireDetectionStateRef = useRef({
//         isHandlingFire: false,
//         remainingTime: 0,
//         pausedMove: null,
//         pausedMoveIndex: 0
//     });

//     // Function to get servo values based on direction
//     const getServoValues = (direction) => {
//         const servoMap = {
//             'forward': { Servo1: 90, Servo2: 0 },
//             'forward-right': { Servo1: 120, Servo2: 0 },
//             'forward-left': { Servo1: 40, Servo2: 0 },
//             'backward': { Servo1: 90, Servo2: 180 },
//             'backward-left': { Servo1: 40, Servo2: 180 },
//             'backward-right': { Servo1: 120, Servo2: 180 },
//             'stopped': { Servo1: 90, Servo2: 90 },
//             // Legacy support
//             'left': { Servo1: 40, Servo2: 0 },
//             'right': { Servo1: 120, Servo2: 0 }
//         };

//         return servoMap[direction] || { Servo1: 90, Servo2: 90 }; // Default to stopped position
//     };

//     // Fire detection handler
//     const handleFireDetection = () => {
//         if (fireDetectionStateRef.current.isHandlingFire || !isPlaying) {
//             return; // Already handling fire or not playing
//         }

//         console.log('Fire detected! Initiating fire detection protocol...');

//         // Set fire detection state
//         setFireDetected(true);
//         setFireDetectionPause(true);
//         fireDetectionStateRef.current.isHandlingFire = true;

//         // Store current execution state
//         fireDetectionStateRef.current.remainingTime = timeLeft;
//         fireDetectionStateRef.current.pausedMove = currentMove;
//         fireDetectionStateRef.current.pausedMoveIndex = executionStateRef.current.moveIndex;

//         // Clear current execution timeout
//         clearTimeout(executionTimeoutRef.current);
//         clearInterval(countdownIntervalRef.current);

//         // Send stopped command to Firebase
//         const stoppedServoValues = getServoValues('stopped');
//         set(ref(db, 'currentRobotRoute'), {
//             direction: "stopped",
//             duration: 0,
//             Servo1: stoppedServoValues.Servo1,
//             Servo2: stoppedServoValues.Servo2,
//             fireDetected: true,
//             timestamp: new Date().toISOString()
//         }).catch(error => {
//             console.error('Firebase write error during fire detection:', error);
//         });

//         // Capture fire image and timestamp
//         const fireData = {
//             detectedAt: new Date().toISOString(),
//             location: `Move ${fireDetectionStateRef.current.pausedMoveIndex + 1}`,
//             currentMove: fireDetectionStateRef.current.pausedMove?.direction || 'unknown',
//             remainingTime: fireDetectionStateRef.current.remainingTime,
//             imageUrl: `fire_image_${Date.now()}.jpg`, // Placeholder for actual image capture
//             handled: true
//         };

//         // Store fire detection data in Firebase
//         set(ref(db, `fireDetections/${Date.now()}`), fireData).catch(error => {
//             console.error('Error storing fire detection data:', error);
//         });

//         console.log('Fire detection data captured:', fireData);

//         // Wait for 15 seconds, then resume
//         fireDetectionTimeoutRef.current = setTimeout(() => {
//             resumeAfterFireDetection();
//         }, 15000); // 15 seconds
//     };

//     // Resume execution after fire detection
//     const resumeAfterFireDetection = () => {
//         if (!fireDetectionStateRef.current.isHandlingFire) {
//             return;
//         }

//         console.log('Resuming execution after fire detection...');

//         // Reset fire detection states
//         setFireDetected(false);
//         setFireDetectionPause(false);
//         fireDetectionStateRef.current.isHandlingFire = false;

//         const remainingTime = fireDetectionStateRef.current.remainingTime;
//         const pausedMove = fireDetectionStateRef.current.pausedMove;

//         if (remainingTime > 0 && pausedMove && !isStoppedRef.current) {
//             // Resume the paused move with remaining time
//             setCurrentMove(pausedMove);
//             setTimeLeft(remainingTime);

//             // Send the paused move command back to Firebase
//             const servoValues = getServoValues(pausedMove.direction);
//             set(ref(db, 'currentRobotRoute'), {
//                 direction: pausedMove.direction,
//                 duration: remainingTime,
//                 Servo1: servoValues.Servo1,
//                 Servo2: servoValues.Servo2,
//                 fireDetected: false,
//                 resumedAfterFire: true,
//                 timestamp: new Date().toISOString(),
//             }).catch(error => {
//                 console.error('Firebase write error during resume:', error);
//             });

//             // Schedule the next move after remaining time
//             executionTimeoutRef.current = setTimeout(() => {
//                 if (!isStoppedRef.current) {
//                     // Move to next move in sequence
//                     executionStateRef.current.moveIndex = (fireDetectionStateRef.current.pausedMoveIndex + 1) % executionStateRef.current.route.moves.length;
//                     runExecutionLoop();
//                 }
//             }, remainingTime * 1000);

//             // Restart countdown timer for remaining time
//             countdownIntervalRef.current = setInterval(() => {
//                 setTimeLeft(prev => Math.max(0, prev - 1));
//             }, 1000);
//         } else {
//             // No remaining time, move to next move
//             if (!isStoppedRef.current) {
//                 executionStateRef.current.moveIndex = (fireDetectionStateRef.current.pausedMoveIndex + 1) % executionStateRef.current.route.moves.length;
//                 runExecutionLoop();
//             }
//         }

//         // Clear fire detection state
//         fireDetectionStateRef.current = {
//             isHandlingFire: false,
//             remainingTime: 0,
//             pausedMove: null,
//             pausedMoveIndex: 0
//         };
//     };

//     // Fetch all routes from Firebase
//     useEffect(() => {
//         const routesRef = ref(db, 'routes');
//         const listener = onValue(routesRef, (snapshot) => {
//             const data = snapshot.val();
//             const routesArray = data ? Object.keys(data).map(key => {
//                 const moves = data[key].moves ? Object.values(data[key].moves) : [];
//                 return { id: key, name: data[key].name, moves };
//             }) : [];
//             setRoutes(routesArray);
//         });
//         return () => off(routesRef, 'value', listener);
//     }, []);

//     // Function to format bicycle movement directions for display
//     const formatBicycleDirection = (direction) => {
//         const directionMap = {
//             'forward': '🚴 Forward',
//             'backward': '🚴 Backward',
//             'forward-left': '🚴↰ Forward + Left Turn',
//             'forward-right': '🚴↱ Forward + Right Turn',
//             'backward-left': '🚴↰ Backward + Left Turn',
//             'backward-right': '🚴↱ Backward + Right Turn',
//             // Legacy support for old directions
//             'left': '← Left',
//             'right': '→ Right'
//         };
//         return directionMap[direction] || direction;
//     };

//     // Function to get movement icon
//     const getMovementIcon = (direction) => {
//         if (direction.includes('forward')) {
//             if (direction.includes('left')) return '🚴↰';
//             if (direction.includes('right')) return '🚴↱';
//             return '🚴';
//         }
//         if (direction.includes('backward')) {
//             if (direction.includes('left')) return '🚴↰';
//             if (direction.includes('right')) return '🚴↱';
//             return '🚴';
//         }
//         return '🚴';
//     };

//     // --- THE EXECUTION ENGINE ---
//     const runExecutionLoop = () => {
//         // Check if execution has been stopped or fire is being handled
//         if (isStoppedRef.current || fireDetectionStateRef.current.isHandlingFire) {
//             return;
//         }

//         const { route, moveIndex } = executionStateRef.current;

//         if (!route || !route.moves || route.moves.length === 0) {
//             handleStop();
//             return;
//         }

//         const move = route.moves[moveIndex];
//         if (!move) {
//             handleStop();
//             return;
//         }

//         // 1. Update UI
//         setCurrentMove(move);
//         setTimeLeft(move.duration);

//         // 2. Update Firebase with servo values only if not stopped and no fire detected
//         if (!isStoppedRef.current && !fireDetectionStateRef.current.isHandlingFire) {
//             const servoValues = getServoValues(move.direction);
//             set(ref(db, 'currentRobotRoute'), {
//                 direction: move.direction,
//                 duration: move.duration,
//                 Servo1: servoValues.Servo1,
//                 Servo2: servoValues.Servo2,
//                 fireDetected: false,
//                 timestamp: new Date().toISOString(),
//             }).catch(error => {
//                 console.error('Firebase write error:', error);
//             });
//         }

//         // 3. Schedule the NEXT move
//         executionTimeoutRef.current = setTimeout(() => {
//             // Double check if execution is still running and no fire is being handled
//             if (!isStoppedRef.current && !fireDetectionStateRef.current.isHandlingFire) {
//                 // Update the ref for the next iteration
//                 executionStateRef.current.moveIndex = (moveIndex + 1) % route.moves.length;
//                 // Call the loop again
//                 runExecutionLoop();
//             }
//         }, move.duration * 1000);
//     };

//     // --- UI COUNTDOWN TIMER ---
//     useEffect(() => {
//         clearInterval(countdownIntervalRef.current);
//         if (isPlaying && timeLeft > 0) {
//             countdownIntervalRef.current = setInterval(() => {
//                 setTimeLeft(prev => Math.max(0, prev - 1));
//             }, 1000);
//         }
//         return () => clearInterval(countdownIntervalRef.current);
//     }, [isPlaying, timeLeft]);

//     // --- CONTROL FUNCTIONS ---
//     const handlePlay = () => {
//         const route = routes.find(r => r.id === selectedRouteId);
//         if (!route || route.moves.length === 0) {
//             alert('Please select a route with at least one move.');
//             return;
//         }

//         // Reset the stopped flag
//         isStoppedRef.current = false;

//         // Setup the engine's state via the ref
//         executionStateRef.current = { route, moveIndex: 0 };

//         // Set the UI to "playing" mode
//         onPlayStateChange(true);

//         // Kick off the engine
//         runExecutionLoop();
//     };

//     const handleStop = () => {
//         // 1. Set the stopped flag to prevent any further Firebase writes
//         isStoppedRef.current = true;

//         // 2. Stop the UI
//         onPlayStateChange(false);

//         // 3. Stop the engine by clearing its timers (including fire detection timer)
//         clearTimeout(executionTimeoutRef.current);
//         clearInterval(countdownIntervalRef.current);
//         clearTimeout(fireDetectionTimeoutRef.current);

//         // 4. Reset fire detection state
//         setFireDetected(false);
//         setFireDetectionPause(false);
//         fireDetectionStateRef.current = {
//             isHandlingFire: false,
//             remainingTime: 0,
//             pausedMove: null,
//             pausedMoveIndex: 0
//         };

//         // 5. Reset the UI state and send stopped command to Firebase
//         setCurrentMove(null);
//         setTimeLeft(0);

//         const stoppedServoValues = getServoValues('stopped');
//         set(ref(db, 'currentRobotRoute'), {
//             direction: "stopped",
//             duration: 0,
//             Servo1: stoppedServoValues.Servo1,
//             Servo2: stoppedServoValues.Servo2,
//             fireDetected: false,
//             timestamp: new Date().toISOString()
//         }).then(() => {
//             console.log('Firebase updated to stopped state with servo values.');
//         }).catch((error) => {
//             console.error('Error updating Firebase to stopped state:', error);
//         });
//         console.log('Route execution stopped.');
//     };

//     const handlePause = () => {
//         // Set stopped flag to prevent further Firebase writes during pause
//         isStoppedRef.current = true;

//         onPlayStateChange(false);
//         clearTimeout(executionTimeoutRef.current);
//         clearInterval(countdownIntervalRef.current);
//         clearTimeout(fireDetectionTimeoutRef.current);

//         // Reset fire detection state when pausing
//         setFireDetected(false);
//         setFireDetectionPause(false);
//         fireDetectionStateRef.current = {
//             isHandlingFire: false,
//             remainingTime: 0,
//             pausedMove: null,
//             pausedMoveIndex: 0
//         };

//         // Send stopped command to Firebase when pausing
//         const stoppedServoValues = getServoValues('stopped');
//         set(ref(db, 'currentRobotRoute'), {
//             direction: "stopped",
//             duration: 0,
//             Servo1: stoppedServoValues.Servo1,
//             Servo2: stoppedServoValues.Servo2,
//             fireDetected: false,
//             timestamp: new Date().toISOString()
//         }).then(() => {
//             console.log('Firebase updated to paused/stopped state with servo values.');
//         }).catch((error) => {
//             console.error('Error updating Firebase to paused state:', error);
//         });

//         console.log('Bicycle route execution paused - Firebase communication stopped');
//     };

//     // Handle route selection with name to update in parent component
//     const handleRouteSelection = (e) => {
//         const routeId = e.target.value;
//         const selectedRoute = routes.find(r => r.id === routeId);
//         onRouteSelect(routeId, selectedRoute?.name || '');
//     };

//     // Clean up on component unmount
//     useEffect(() => {
//         return () => {
//             // Ensure all timers are cleared and Firebase communication is stopped
//             isStoppedRef.current = true;
//             clearTimeout(executionTimeoutRef.current);
//             clearInterval(countdownIntervalRef.current);
//             clearTimeout(fireDetectionTimeoutRef.current);
//         };
//     }, []);

//     // Get route preview with bicycle movements
//     const getRoutePreview = () => {
//         const route = routes.find(r => r.id === selectedRouteId);
//         if (!route || !route.moves || route.moves.length === 0) return null;

//         return route.moves.slice(0, 5).map((move, index) => {
//             const servoValues = getServoValues(move.direction);
//             return (
//                 <div key={index} className="preview-step">
//                     <span className="step-icon">{getMovementIcon(move.direction)}</span>
//                     <span className="step-text">
//                         {formatBicycleDirection(move.direction)} ({move.duration}s)
//                     </span>
//                     <span className="servo-values">
//                         S1:{servoValues.Servo1}° S2:{servoValues.Servo2}°
//                     </span>
//                 </div>
//             );
//         });
//     };

//     return (
//         <div className="route-executor-panel bicycle-executor">
//             <h2>🚴 Bicycle Route Executor</h2>

//             <div className="route-selection">
//                 <label htmlFor="route-select">Select Bicycle Route:</label>
//                 <select
//                     id="route-select"
//                     onChange={handleRouteSelection}
//                     value={selectedRouteId}
//                     disabled={isPlaying}
//                 >
//                     <option value="">-- Select a Bicycle Route --</option>
//                     {routes.map(route => (
//                         <option key={route.id} value={route.id}>
//                             🚴 {route.name} ({route.moves ? Object.keys(route.moves).length : 0} movements)
//                         </option>
//                     ))}
//                 </select>
//             </div>

//             {/* Route Preview */}
//             {selectedRouteId && !isPlaying && (
//                 <div className="route-preview">
//                     <h3>Route Preview:</h3>
//                     <div className="preview-list">
//                         {getRoutePreview()}
//                         {routes.find(r => r.id === selectedRouteId)?.moves?.length > 5 && (
//                             <div className="preview-step more">
//                                 <span className="step-icon">...</span>
//                                 <span className="step-text">
//                                     +{routes.find(r => r.id === selectedRouteId).moves.length - 5} more movements
//                                 </span>
//                             </div>
//                         )}
//                     </div>
//                 </div>
//             )}

//             <div className="execution-display">
//                 <div className="status-section">
//                     <div className={`status-light ${isPlaying ? 'playing' : ''}`}>
//                         {isPlaying ? '🔴' : '⚪'}
//                     </div>
//                     <div className="status-text">
//                         {isPlaying ? 'EXECUTING ROUTE' : 'READY TO EXECUTE'}
//                     </div>
//                 </div>

//                 <div className="move-info">
//                     {fireDetectionPause ? (
//                         <div className="fire-detection-display">
//                             <div className="fire-alert">
//                                 <span className="fire-icon">🔥</span>
//                                 <span className="fire-text">FIRE DETECTED!</span>
//                             </div>
//                             <div className="fire-status">
//                                 <span className="fire-action">Capturing image and waiting 15 seconds...</span>
//                             </div>
//                         </div>
//                     ) : isPlaying && currentMove ? (
//                         <div className="current-movement">
//                             <div className="movement-display">
//                                 <span className="movement-icon">
//                                     {getMovementIcon(currentMove.direction)}
//                                 </span>
//                                 <span className="movement-text">
//                                     {formatBicycleDirection(currentMove.direction)}
//                                 </span>
//                             </div>
//                             <div className="servo-display">
//                                 {(() => {
//                                     const servoValues = getServoValues(currentMove.direction);
//                                     return (
//                                         <span className="servo-info">
//                                             Servo1: {servoValues.Servo1}° | Servo2: {servoValues.Servo2}°
//                                         </span>
//                                     );
//                                 })()}
//                             </div>
//                             <div className="time-display">
//                                 <span className="time-left">{timeLeft}</span>
//                                 <span className="time-unit">seconds left</span>
//                             </div>
//                         </div>
//                     ) : (
//                         <div className="ready-display">
//                             <span className="ready-icon">🚴</span>
//                             <span className="ready-text">Ready to Execute Bicycle Route</span>
//                         </div>
//                     )}
//                 </div>
//             </div>

//             <div className="execution-controls">
//                 {!isPlaying ? (
//                     <button
//                         onClick={handlePlay}
//                         disabled={!selectedRouteId}
//                         className="play-button"
//                     >
//                         ▶️ Execute Route
//                     </button>
//                 ) : (
//                     <button
//                         onClick={handlePause}
//                         className="pause-button"
//                         disabled={fireDetectionPause}
//                     >
//                         ⏸️ Pause Route
//                     </button>
//                 )}
//                 <button
//                     onClick={handleStop}
//                     disabled={!isPlaying && !currentMove}
//                     className="stop-button"
//                 >
//                     ⏹️ Stop Route
//                 </button>

//                 {/* Test Fire Detection Button */}
//                 <button
//                     onClick={handleFireDetection}
//                     disabled={!isPlaying || fireDetectionPause}
//                     className="fire-test-button"
//                     style={{
//                         backgroundColor: '#ff4444',
//                         color: 'white',
//                         marginLeft: '10px'
//                     }}
//                 >
//                     🔥 Test Fire Detection
//                 </button>
//             </div>

//             {/* Firebase Communication Status */}
//             <div className="communication-status">
//                 <div className="status-indicator">
//                     <span className={`indicator-dot ${isStoppedRef.current ? 'stopped' : (fireDetectionPause ? 'fire' : (isPlaying ? 'active' : 'idle'))}`}></span>
//                     <span className="status-label">
//                         Firebase Communication: {
//                             fireDetectionPause ? 'Fire Detection Mode' :
//                                 isStoppedRef.current ? 'Stopped' :
//                                     (isPlaying ? 'Active' : 'Idle')
//                         }
//                     </span>
//                 </div>

//                 {/* Fire Detection Status */}
//                 <div className="fire-detection-status">
//                     <span className={`fire-indicator ${fireDetected ? 'detected' : 'clear'}`}>
//                         {fireDetected ? '🔥' : '✅'}
//                     </span>
//                     <span className="fire-status-label">
//                         Fire Status: {fireDetected ? 'DETECTED' : 'Clear'}
//                     </span>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default RouteExecutor;







import React, { useState, useEffect, useRef } from 'react';
import { db } from '../services/firebase';
import { ref, onValue, off, set, push } from 'firebase/database';

const RouteExecutor = ({ selectedRouteId, onRouteSelect, isPlaying, onPlayStateChange }) => {
    // --- STATE FOR UI RENDERING ---
    const [routes, setRoutes] = useState([]);
    const [currentMove, setCurrentMove] = useState(null);
    const [timeLeft, setTimeLeft] = useState(0);
    const [fireDetected, setFireDetected] = useState(false);
    const [fireDetectionPause, setFireDetectionPause] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState('Checking...');
    const [lastFirebaseWrite, setLastFirebaseWrite] = useState(null);

    // --- REFS FOR THE EXECUTION ENGINE ---
    const executionTimeoutRef = useRef(null);
    const countdownIntervalRef = useRef(null);
    const fireDetectionTimeoutRef = useRef(null);
    const executionStateRef = useRef({
        route: null,
        moveIndex: 0,
    });

    // Add a ref to track if execution is stopped to prevent Firebase writes
    const isStoppedRef = useRef(false);

    // Add refs for fire detection handling
    const fireDetectionStateRef = useRef({
        isHandlingFire: false,
        remainingTime: 0,
        pausedMove: null,
        pausedMoveIndex: 0
    });

    // Test Firebase connection
    const testFirebaseConnection = async () => {
        try {
            console.log('Testing Firebase connection...');
            console.log('Database instance:', db);
            
            const testRef = ref(db, 'connectionTest');
            await set(testRef, {
                timestamp: new Date().toISOString(),
                test: 'connection_test'
            });
            
            console.log('✅ Firebase connection successful!');
            setConnectionStatus('Connected ✅');
            return true;
        } catch (error) {
            console.error('❌ Firebase connection failed:', error);
            setConnectionStatus(`Error: ${error.message}`);
            return false;
        }
    };

    // Enhanced Firebase write function with better error handling
    const writeToFirebase = async (path, data) => {
        try {
            console.log(`📝 Writing to Firebase path: ${path}`, data);
            
            const firebaseRef = ref(db, path);
            await set(firebaseRef, data);
            
            console.log('✅ Firebase write successful:', path);
            setLastFirebaseWrite(new Date().toLocaleTimeString());
            return true;
        } catch (error) {
            console.error('❌ Firebase write failed:', error);
            console.error('Error details:', {
                code: error.code,
                message: error.message,
                stack: error.stack
            });
            return false;
        }
    };

    // Function to get servo values based on direction
    const getServoValues = (direction) => {
        const servoMap = {
            'forward': { Servo1: 90, Servo2: 180 },
            'forward-right': { Servo1: 120, Servo2: 180 },
            'forward-left': { Servo1: 40, Servo2: 180 },
            'backward': { Servo1: 90, Servo2: 0 },
            'backward-left': { Servo1: 40, Servo2: 0 },
            'backward-right': { Servo1: 120, Servo2: 0 },
            'stopped': { Servo1: 90, Servo2: 90 },
            // Legacy support
            'left': { Servo1: 40, Servo2: 90 },
            'right': { Servo1: 120, Servo2: 90 }
        };

        return servoMap[direction] || { Servo1: 90, Servo2: 90 }; // Default to stopped position
    };

    // Fire detection handler
    const handleFireDetection = async () => {
        if (fireDetectionStateRef.current.isHandlingFire || !isPlaying) {
            return; // Already handling fire or not playing
        }

        console.log('🔥 Fire detected! Initiating fire detection protocol...');

        // Set fire detection state
        setFireDetected(true);
        setFireDetectionPause(true);
        fireDetectionStateRef.current.isHandlingFire = true;

        // Store current execution state
        fireDetectionStateRef.current.remainingTime = timeLeft;
        fireDetectionStateRef.current.pausedMove = currentMove;
        fireDetectionStateRef.current.pausedMoveIndex = executionStateRef.current.moveIndex;

        // Clear current execution timeout
        clearTimeout(executionTimeoutRef.current);
        clearInterval(countdownIntervalRef.current);

        // Send stopped command to Firebase
        const stoppedServoValues = getServoValues('stopped');
        const fireStopData = {
            direction: "stopped",
            duration: 0,
            Servo1: stoppedServoValues.Servo1,
            Servo2: stoppedServoValues.Servo2,
            fireDetected: true,
            timestamp: new Date().toISOString()
        };

        const fireStopSuccess = await writeToFirebase('currentRobotRoute', fireStopData);
        if (!fireStopSuccess) {
            console.error('Failed to send fire stop command to Firebase');
        }

        // Capture fire image and timestamp
        const fireData = {
            detectedAt: new Date().toISOString(),
            location: `Move ${fireDetectionStateRef.current.pausedMoveIndex + 1}`,
            currentMove: fireDetectionStateRef.current.pausedMove?.direction || 'unknown',
            remainingTime: fireDetectionStateRef.current.remainingTime,
            imageUrl: `fire_image_${Date.now()}.jpg`, // Placeholder for actual image capture
            handled: true
        };

        // Store fire detection data in Firebase
        const fireDataSuccess = await writeToFirebase(`fireDetections/${Date.now()}`, fireData);
        if (fireDataSuccess) {
            console.log('✅ Fire detection data stored successfully');
        }

        // Wait for 15 seconds, then resume
        fireDetectionTimeoutRef.current = setTimeout(() => {
            resumeAfterFireDetection();
        }, 15000); // 15 seconds
    };

    // Resume execution after fire detection
    const resumeAfterFireDetection = async () => {
        if (!fireDetectionStateRef.current.isHandlingFire) {
            return;
        }

        console.log('🔄 Resuming execution after fire detection...');

        // Reset fire detection states
        setFireDetected(false);
        setFireDetectionPause(false);
        fireDetectionStateRef.current.isHandlingFire = false;

        const remainingTime = fireDetectionStateRef.current.remainingTime;
        const pausedMove = fireDetectionStateRef.current.pausedMove;

        if (remainingTime > 0 && pausedMove && !isStoppedRef.current) {
            // Resume the paused move with remaining time
            setCurrentMove(pausedMove);
            setTimeLeft(remainingTime);

            // Send the paused move command back to Firebase
            const servoValues = getServoValues(pausedMove.direction);
            const resumeData = {
                direction: pausedMove.direction,
                duration: remainingTime,
                Servo1: servoValues.Servo1,
                Servo2: servoValues.Servo2,
                fireDetected: false,
                resumedAfterFire: true,
                timestamp: new Date().toISOString(),
            };

            await writeToFirebase('currentRobotRoute', resumeData);

            // Schedule the next move after remaining time
            executionTimeoutRef.current = setTimeout(() => {
                if (!isStoppedRef.current) {
                    // Move to next move in sequence
                    executionStateRef.current.moveIndex = (fireDetectionStateRef.current.pausedMoveIndex + 1) % executionStateRef.current.route.moves.length;
                    runExecutionLoop();
                }
            }, remainingTime * 1000);

            // Restart countdown timer for remaining time
            countdownIntervalRef.current = setInterval(() => {
                setTimeLeft(prev => Math.max(0, prev - 1));
            }, 1000);
        } else {
            // No remaining time, move to next move
            if (!isStoppedRef.current) {
                executionStateRef.current.moveIndex = (fireDetectionStateRef.current.pausedMoveIndex + 1) % executionStateRef.current.route.moves.length;
                runExecutionLoop();
            }
        }

        // Clear fire detection state
        fireDetectionStateRef.current = {
            isHandlingFire: false,
            remainingTime: 0,
            pausedMove: null,
            pausedMoveIndex: 0
        };
    };

    // Fetch all routes from Firebase
    useEffect(() => {
        console.log('🔄 Setting up Firebase listener for routes...');
        
        const routesRef = ref(db, 'routes');
        const listener = onValue(routesRef, (snapshot) => {
            console.log('📥 Routes data received from Firebase:', snapshot.val());
            
            const data = snapshot.val();
            const routesArray = data ? Object.keys(data).map(key => {
                const moves = data[key].moves ? Object.values(data[key].moves) : [];
                return { id: key, name: data[key].name, moves };
            }) : [];
            setRoutes(routesArray);
            console.log('✅ Routes updated:', routesArray.length, 'routes loaded');
        }, (error) => {
            console.error('❌ Firebase listener error:', error);
        });

        return () => {
            console.log('🔄 Cleaning up Firebase listener...');
            off(routesRef, 'value', listener);
        };
    }, []);

    // Test Firebase connection on component mount
    useEffect(() => {
        testFirebaseConnection();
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
            'left': '← Left',
            'right': '→ Right'
        };
        return directionMap[direction] || direction;
    };

    // Function to get movement icon
    const getMovementIcon = (direction) => {
        if (direction.includes('forward')) {
            if (direction.includes('left')) return '🚴↰';
            if (direction.includes('right')) return '🚴↱';
            return '🚴';
        }
        if (direction.includes('backward')) {
            if (direction.includes('left')) return '🚴↰';
            if (direction.includes('right')) return '🚴↱';
            return '🚴';
        }
        return '🚴';
    };

    // --- THE EXECUTION ENGINE ---
    const runExecutionLoop = async () => {
        // Check if execution has been stopped or fire is being handled
        if (isStoppedRef.current || fireDetectionStateRef.current.isHandlingFire) {
            console.log('⏹️ Execution loop stopped (stopped or fire handling)');
            return;
        }

        const { route, moveIndex } = executionStateRef.current;

        if (!route || !route.moves || route.moves.length === 0) {
            console.log('❌ No route or moves available');
            handleStop();
            return;
        }

        const move = route.moves[moveIndex];
        if (!move) {
            console.log('❌ No move available at index:', moveIndex);
            handleStop();
            return;
        }

        console.log(`🚴 Executing move ${moveIndex + 1}/${route.moves.length}:`, move);

        // 1. Update UI
        setCurrentMove(move);
        setTimeLeft(move.duration);

        // 2. Update Firebase with servo values only if not stopped and no fire detected
        if (!isStoppedRef.current && !fireDetectionStateRef.current.isHandlingFire) {
            const servoValues = getServoValues(move.direction);
            const moveData = {
                direction: move.direction,
                duration: move.duration,
                Servo1: servoValues.Servo1,
                Servo2: servoValues.Servo2,
                fireDetected: false,
                moveIndex: moveIndex,
                totalMoves: route.moves.length,
                timestamp: new Date().toISOString(),
            };

            console.log('📤 Sending move data to Firebase:', moveData);
            
            const writeSuccess = await writeToFirebase('currentRobotRoute', moveData);
            if (!writeSuccess) {
                console.error('❌ Failed to write move data to Firebase');
                // You might want to retry or handle this error
            }
        }

        // 3. Schedule the NEXT move
        executionTimeoutRef.current = setTimeout(() => {
            // Double check if execution is still running and no fire is being handled
            if (!isStoppedRef.current && !fireDetectionStateRef.current.isHandlingFire) {
                console.log(`⏭️ Moving to next move (${moveIndex + 1} -> ${(moveIndex + 1) % route.moves.length})`);
                // Update the ref for the next iteration
                executionStateRef.current.moveIndex = (moveIndex + 1) % route.moves.length;
                // Call the loop again
                runExecutionLoop();
            }
        }, move.duration * 1000);
    };

    // --- UI COUNTDOWN TIMER ---
    useEffect(() => {
        clearInterval(countdownIntervalRef.current);
        if (isPlaying && timeLeft > 0) {
            countdownIntervalRef.current = setInterval(() => {
                setTimeLeft(prev => Math.max(0, prev - 1));
            }, 1000);
        }
        return () => clearInterval(countdownIntervalRef.current);
    }, [isPlaying, timeLeft]);

    // --- CONTROL FUNCTIONS ---
    const handlePlay = async () => {
        const route = routes.find(r => r.id === selectedRouteId);
        if (!route || route.moves.length === 0) {
            alert('Please select a route with at least one move.');
            return;
        }

        console.log('▶️ Starting route execution:', route.name);

        // Test Firebase connection before starting
        const connectionOk = await testFirebaseConnection();
        if (!connectionOk) {
            alert('Firebase connection failed. Please check your connection and try again.');
            return;
        }

        // Reset the stopped flag
        isStoppedRef.current = false;

        // Setup the engine's state via the ref
        executionStateRef.current = { route, moveIndex: 0 };

        // Set the UI to "playing" mode
        onPlayStateChange(true);

        // Kick off the engine
        runExecutionLoop();
    };

    const handleStop = async () => {
        console.log('⏹️ Stopping route execution...');
        
        // 1. Set the stopped flag to prevent any further Firebase writes
        isStoppedRef.current = true;

        // 2. Stop the UI
        onPlayStateChange(false);

        // 3. Stop the engine by clearing its timers (including fire detection timer)
        clearTimeout(executionTimeoutRef.current);
        clearInterval(countdownIntervalRef.current);
        clearTimeout(fireDetectionTimeoutRef.current);

        // 4. Reset fire detection state
        setFireDetected(false);
        setFireDetectionPause(false);
        fireDetectionStateRef.current = {
            isHandlingFire: false,
            remainingTime: 0,
            pausedMove: null,
            pausedMoveIndex: 0
        };

        // 5. Reset the UI state and send stopped command to Firebase
        setCurrentMove(null);
        setTimeLeft(0);

        const stoppedServoValues = getServoValues('stopped');
        const stopData = {
            direction: "stopped",
            duration: 0,
            Servo1: stoppedServoValues.Servo1,
            Servo2: stoppedServoValues.Servo2,
            fireDetected: false,
            timestamp: new Date().toISOString()
        };

        const stopSuccess = await writeToFirebase('currentRobotRoute', stopData);
        if (stopSuccess) {
            console.log('✅ Stop command sent to Firebase successfully');
        } else {
            console.error('❌ Failed to send stop command to Firebase');
        }
    };

    const handlePause = async () => {
        console.log('⏸️ Pausing route execution...');
        
        // Set stopped flag to prevent further Firebase writes during pause
        isStoppedRef.current = true;

        onPlayStateChange(false);
        clearTimeout(executionTimeoutRef.current);
        clearInterval(countdownIntervalRef.current);
        clearTimeout(fireDetectionTimeoutRef.current);

        // Reset fire detection state when pausing
        setFireDetected(false);
        setFireDetectionPause(false);
        fireDetectionStateRef.current = {
            isHandlingFire: false,
            remainingTime: 0,
            pausedMove: null,
            pausedMoveIndex: 0
        };

        // Send stopped command to Firebase when pausing
        const stoppedServoValues = getServoValues('stopped');
        const pauseData = {
            direction: "stopped",
            duration: 0,
            Servo1: stoppedServoValues.Servo1,
            Servo2: stoppedServoValues.Servo2,
            fireDetected: false,
            paused: true,
            timestamp: new Date().toISOString()
        };

        const pauseSuccess = await writeToFirebase('currentRobotRoute', pauseData);
        if (pauseSuccess) {
            console.log('✅ Pause command sent to Firebase successfully');
        } else {
            console.error('❌ Failed to send pause command to Firebase');
        }
    };

    // Handle route selection with name to update in parent component
    const handleRouteSelection = (e) => {
        const routeId = e.target.value;
        const selectedRoute = routes.find(r => r.id === routeId);
        onRouteSelect(routeId, selectedRoute?.name || '');
    };

    // Clean up on component unmount
    useEffect(() => {
        return () => {
            console.log('🧹 Component unmounting, cleaning up...');
            // Ensure all timers are cleared and Firebase communication is stopped
            isStoppedRef.current = true;
            clearTimeout(executionTimeoutRef.current);
            clearInterval(countdownIntervalRef.current);
            clearTimeout(fireDetectionTimeoutRef.current);
        };
    }, []);

    // Get route preview with bicycle movements
    const getRoutePreview = () => {
        const route = routes.find(r => r.id === selectedRouteId);
        if (!route || !route.moves || route.moves.length === 0) return null;

        return route.moves.slice(0, 5).map((move, index) => {
            const servoValues = getServoValues(move.direction);
            return (
                <div key={index} className="preview-step">
                    <span className="step-icon">{getMovementIcon(move.direction)}</span>
                    <span className="step-text">
                        {formatBicycleDirection(move.direction)} ({move.duration}s)
                    </span>
                    <span className="servo-values">
                        S1:{servoValues.Servo1}° S2:{servoValues.Servo2}°
                    </span>
                </div>
            );
        });
    };

    return (
        <div className="route-executor-panel bicycle-executor">
            <h2>🚴 Bicycle Route Executor</h2>

            {/* Firebase Connection Status */}
            <div className="firebase-status" style={{
                backgroundColor: connectionStatus.includes('Connected') ? '#d4edda' : '#f8d7da',
                color: connectionStatus.includes('Connected') ? '#155724' : '#721c24',
                padding: '10px',
                borderRadius: '5px',
                marginBottom: '15px',
                fontSize: '14px'
            }}>
                <strong>Firebase Status:</strong> {connectionStatus}
                {lastFirebaseWrite && (
                    <div style={{ fontSize: '12px', marginTop: '5px' }}>
                        Last Write: {lastFirebaseWrite}
                    </div>
                )}
            </div>

            <div className="route-selection">
                <label htmlFor="route-select">Select Bicycle Route:</label>
                <select
                    id="route-select"
                    onChange={handleRouteSelection}
                    value={selectedRouteId}
                    disabled={isPlaying}
                >
                    <option value="">-- Select a Bicycle Route --</option>
                    {routes.map(route => (
                        <option key={route.id} value={route.id}>
                            🚴 {route.name} ({route.moves ? Object.keys(route.moves).length : 0} movements)
                        </option>
                    ))}
                </select>
            </div>

            {/* Route Preview */}
            {selectedRouteId && !isPlaying && (
                <div className="route-preview">
                    <h3>Route Preview:</h3>
                    <div className="preview-list">
                        {getRoutePreview()}
                        {routes.find(r => r.id === selectedRouteId)?.moves?.length > 5 && (
                            <div className="preview-step more">
                                <span className="step-icon">...</span>
                                <span className="step-text">
                                    +{routes.find(r => r.id === selectedRouteId).moves.length - 5} more movements
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            <div className="execution-display">
                <div className="status-section">
                    <div className={`status-light ${isPlaying ? 'playing' : ''}`}>
                        {isPlaying ? '🔴' : '⚪'}
                    </div>
                    <div className="status-text">
                        {isPlaying ? 'EXECUTING ROUTE' : 'READY TO EXECUTE'}
                    </div>
                </div>

                <div className="move-info">
                    {fireDetectionPause ? (
                        <div className="fire-detection-display">
                            <div className="fire-alert">
                                <span className="fire-icon">🔥</span>
                                <span className="fire-text">FIRE DETECTED!</span>
                            </div>
                            <div className="fire-status">
                                <span className="fire-action">Capturing image and waiting 15 seconds...</span>
                            </div>
                        </div>
                    ) : isPlaying && currentMove ? (
                        <div className="current-movement">
                            <div className="movement-display">
                                <span className="movement-icon">
                                    {getMovementIcon(currentMove.direction)}
                                </span>
                                <span className="movement-text">
                                    {formatBicycleDirection(currentMove.direction)}
                                </span>
                            </div>
                            <div className="servo-display">
                                {(() => {
                                    const servoValues = getServoValues(currentMove.direction);
                                    return (
                                        <span className="servo-info">
                                            Servo1: {servoValues.Servo1}° | Servo2: {servoValues.Servo2}°
                                        </span>
                                    );
                                })()}
                            </div>
                            <div className="time-display">
                                <span className="time-left">{timeLeft}</span>
                                <span className="time-unit">seconds left</span>
                            </div>
                        </div>
                    ) : (
                        <div className="ready-display">
                            <span className="ready-icon">🚴</span>
                            <span className="ready-text">Ready to Execute Bicycle Route</span>
                        </div>
                    )}
                </div>
            </div>

            <div className="execution-controls">
                {!isPlaying ? (
                    <button
                        onClick={handlePlay}
                        disabled={!selectedRouteId}
                        className="play-button"
                    >
                        ▶️ Execute Route
                    </button>
                ) : (
                    <button
                        onClick={handlePause}
                        className="pause-button"
                        disabled={fireDetectionPause}
                    >
                        ⏸️ Pause Route
                    </button>
                )}
                <button
                    onClick={handleStop}
                    disabled={!isPlaying && !currentMove}
                    className="stop-button"
                >
                    ⏹️ Stop Route
                </button>

                {/* Test Fire Detection Button */}
                <button
                    onClick={handleFireDetection}
                    disabled={!isPlaying || fireDetectionPause}
                    className="fire-test-button"
                    style={{
                        backgroundColor: '#ff4444',
                        color: 'white',
                        marginLeft: '10px'
                    }}
                >
                    🔥 Test Fire Detection
                </button>

                {/* Test Firebase Button */}
                <button
                    onClick={testFirebaseConnection}
                    className="test-firebase-button"
                    style={{
                        backgroundColor: '#007bff',
                        color: 'white',
                        marginLeft: '10px'
                    }}
                >
                    🔧 Test Firebase
                </button>
            </div>

            {/* Firebase Communication Status */}
            <div className="communication-status">
                <div className="status-indicator">
                    <span className={`indicator-dot ${isStoppedRef.current ? 'stopped' : (fireDetectionPause ? 'fire' : (isPlaying ? 'active' : 'idle'))}`}></span>
                    <span className="status-label">
                        Firebase Communication: {
                            fireDetectionPause ? 'Fire Detection Mode' :
                                isStoppedRef.current ? 'Stopped' :
                                    (isPlaying ? 'Active' : 'Idle')
                        }
                    </span>
                </div>

                {/* Fire Detection Status */}
                <div className="fire-detection-status">
                    <span className={`fire-indicator ${fireDetected ? 'detected' : 'clear'}`}>
                        {fireDetected ? '🔥' : '✅'}
                    </span>
                    <span className="fire-status-label">
                        Fire Status: {fireDetected ? 'DETECTED' : 'Clear'}
                    </span>
                </div>
            </div>

            {/* Debug Console */}
            <div className="debug-console" style={{
                backgroundColor: '#f8f9fa',
                border: '1px solid #dee2e6',
                borderRadius: '5px',
                padding: '10px',
                marginTop: '15px',
                fontSize: '12px',
                maxHeight: '200px',
                overflow: 'auto'
            }}>
                <strong>Debug Info:</strong>
                <div>Routes loaded: {routes.length}</div>
                <div>Selected route: {selectedRouteId || 'None'}</div>
                <div>Is playing: {isPlaying ? 'Yes' : 'No'}</div>
                <div>Current move: {currentMove ? `${currentMove.direction} (${currentMove.duration}s)` : 'None'}</div>
                <div>Time left: {timeLeft}s</div>
                <div>Firebase status: {connectionStatus}</div>
            </div>
        </div>
    );
};

export default RouteExecutor;