
import React, { useState, useEffect, useRef } from 'react';
import { db } from '../services/firebase';
import { ref, push, set, update, onValue, off } from 'firebase/database';

const RobotControl = ({ routeToEdit, onFinishEditing }) => {
    // Session and route state
    const [routeName, setRouteName] = useState('');
    const [currentRouteMoves, setCurrentRouteMoves] = useState([]);
    const [isSessionActive, setIsSessionActive] = useState(false);
    const [currentRouteId, setCurrentRouteId] = useState(null);

    // Real-time movement and timer state
    const [isMoving, setIsMoving] = useState(false);
    const [activeDirection, setActiveDirection] = useState(null);
    const [activeMoveKey, setActiveMoveKey] = useState(null);
    const [elapsedTime, setElapsedTime] = useState(0);

    // Bicycle-specific movement state
    const [primaryDirection, setPrimaryDirection] = useState('forward'); // 'forward' or 'backward'
    const [isRecording, setIsRecording] = useState(false);

    // State for editing a specific move
    const [moveBeingReplaced, setMoveBeingReplaced] = useState(null);

    const intervalRef = useRef(null);

    // Effect to enter edit mode
    useEffect(() => {
        if (routeToEdit) {
            setRouteName(routeToEdit.name);
            setCurrentRouteId(routeToEdit.id);
            setIsSessionActive(true);
        }
    }, [routeToEdit]);

    // Effect to listen for real-time move changes
    useEffect(() => {
        if (!currentRouteId) {
            setCurrentRouteMoves([]);
            return;
        }
        const movesRef = ref(db, `routes/${currentRouteId}/moves`);
        const listener = onValue(movesRef, (snapshot) => {
            const data = snapshot.val();
            const movesArray = data ? Object.keys(data).map(key => ({ key, ...data[key] })) : [];
            setCurrentRouteMoves(movesArray);
        });
        return () => off(movesRef, 'value', listener);
    }, [currentRouteId]);

    // Effect for the timer
    useEffect(() => {
        if (isMoving && isRecording) {
            const startTime = Date.now();
            intervalRef.current = setInterval(() => {
                setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
            }, 1000);
        } else {
            clearInterval(intervalRef.current);
        }
        return () => clearInterval(intervalRef.current);
    }, [isMoving, isRecording]);

    // Function to combine directions for bicycle movement
    const getCombinedDirection = (turn = null) => {
        if (turn) {
            return `${primaryDirection}-${turn}`; // e.g., "forward-left", "backward-right"
        }
        return primaryDirection; // Just "forward" or "backward"
    };

    const handleStartMove = (turn = null) => {
        if (isMoving || !isSessionActive) return;

        const direction = getCombinedDirection(turn);

        if (moveBeingReplaced) {
            const moveRef = ref(db, `routes/${currentRouteId}/moves/${moveBeingReplaced}`);
            update(moveRef, { direction, duration: 0 })
                .then(() => {
                    setActiveMoveKey(moveBeingReplaced);
                    setActiveDirection(direction);
                    setIsMoving(true);
                    setIsRecording(true);
                    setElapsedTime(0);
                });
        } else {
            const movesRef = ref(db, `routes/${currentRouteId}/moves`);
            const newMoveRef = push(movesRef);
            set(newMoveRef, { direction, duration: 0 })
                .then(() => {
                    setActiveMoveKey(newMoveRef.key);
                    setActiveDirection(direction);
                    setIsMoving(true);
                    setIsRecording(true);
                    setElapsedTime(0);
                });
        }
    };

    const handleStopMove = () => {
        if (!isMoving || !activeMoveKey || !isRecording) return;

        const finalDuration = elapsedTime > 0 ? elapsedTime : 1;
        const moveRef = ref(db, `routes/${currentRouteId}/moves/${activeMoveKey}`);
        update(moveRef, { duration: finalDuration })
            .then(() => {
                setIsMoving(false);
                setIsRecording(false);
                setActiveDirection(null);
                setActiveMoveKey(null);
                setMoveBeingReplaced(null);
                setElapsedTime(0);
            });
    };

    const handleFinishSession = () => {
        if (routeToEdit) {
            onFinishEditing();
        }
        setIsSessionActive(false);
        setIsMoving(false);
        setIsRecording(false);
        setActiveDirection(null);
        setMoveBeingReplaced(null);
        setCurrentRouteId(null);
        setRouteName('');
        setPrimaryDirection('forward');
    };

    const handleStartSession = () => {
        if (routeName.trim() === '') {
            alert('Please enter a name for the route.');
            return;
        }
        const newRouteRef = push(ref(db, 'routes'));
        set(newRouteRef, { name: routeName, createdAt: new Date().toISOString() })
            .then(() => {
                setCurrentRouteId(newRouteRef.key);
                setIsSessionActive(true);
            });
    };

    const getButtonClass = (buttonType, turn = null) => {
        const currentDirection = getCombinedDirection(turn);
        let baseClass = `btn-${buttonType}`;

        if (isMoving && activeDirection === currentDirection) {
            baseClass += ' active-movement';
        }
        if (!isRecording && isMoving) {
            baseClass += ' disabled';
        }
        return baseClass;
    };

    const formatDirectionDisplay = (direction) => {
        switch (direction) {
            case 'forward': return 'Forward';
            case 'backward': return 'Backward';
            case 'forward-left': return 'Forward + Left Turn';
            case 'forward-right': return 'Forward + Right Turn';
            case 'backward-left': return 'Backward + Left Turn';
            case 'backward-right': return 'Backward + Right Turn';
            default: return direction;
        }
    };

    return (
        <div className="control-panel">
            {!isSessionActive ? (
                <div className="start-mapping-container">
                    <h2>🚴 Create a New Bicycle Route</h2>
                    <input
                        type="text"
                        value={routeName}
                        onChange={(e) => setRouteName(e.target.value)}
                        placeholder="Enter Route Name"
                        className="route-input-main"
                    />
                    <button onClick={handleStartSession} className="start-mapping-button">
                        Start Mapping
                    </button>
                </div>
            ) : (
                <>
                    <h2>{routeToEdit ? `Editing: ${routeName}` : `Mapping: ${routeName}`}</h2>

                    {moveBeingReplaced && (
                        <div className="editing-indicator">
                            Replacing Step {currentRouteMoves.findIndex(m => m.key === moveBeingReplaced) + 1}
                            <button onClick={() => setMoveBeingReplaced(null)} className="cancel-replace-btn">
                                Cancel
                            </button>
                        </div>
                    )}

                    {/* Primary Direction Selection */}
                    <div className="primary-direction-selector">
                        <h3>Primary Movement Direction:</h3>
                        <div className="direction-toggle">
                            <button
                                className={`direction-btn ${primaryDirection === 'forward' ? 'active' : ''}`}
                                onClick={() => setPrimaryDirection('forward')}
                                disabled={isMoving}
                            >
                                🚴 Forward
                            </button>
                            <button
                                className={`direction-btn ${primaryDirection === 'backward' ? 'active' : ''}`}
                                onClick={() => setPrimaryDirection('backward')}
                                disabled={isMoving}
                            >
                                🚴 Backward
                            </button>
                        </div>
                    </div>

                    {/* Bicycle Movement Controls */}
                    <div className="bicycle-movement-controls">
                        <h3>Movement Controls:</h3>

                        {/* Straight Movement */}
                        <div className="straight-movement">
                            <button
                                className={getButtonClass('straight')}
                                onClick={() => handleStartMove()}
                                disabled={isMoving}
                            >
                                🚴 {primaryDirection === 'forward' ? 'Go Forward' : 'Go Backward'}
                            </button>
                        </div>

                        {/* Turning Movement */}
                        <div className="turning-movement">
                            <button
                                className={getButtonClass('turn-left', 'left')}
                                onClick={() => handleStartMove('left')}
                                disabled={isMoving}
                            >
                                ↰ {primaryDirection === 'forward' ? 'Forward + Left' : 'Backward + Left'}
                            </button>

                            <button
                                className={getButtonClass('turn-right', 'right')}
                                onClick={() => handleStartMove('right')}
                                disabled={isMoving}
                            >
                                ↱ {primaryDirection === 'forward' ? 'Forward + Right' : 'Backward + Right'}
                            </button>
                        </div>

                        {/* Status Display */}
                        <div className="movement-status">
                            {isMoving && isRecording ? (
                                <div className="recording-status">
                                    <span className="status-icon">🔴</span>
                                    <span>Recording: {formatDirectionDisplay(activeDirection)}</span>
                                    <span className="timer">{elapsedTime}s</span>
                                </div>
                            ) : (
                                <div className="idle-status">
                                    <span className="status-icon">⚪</span>
                                    <span>Ready to Record</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Stop Button (when moving) */}
                    {isMoving && isRecording && (
                        <div className="stop-button-container">
                            <button onClick={handleStopMove} className="stop-button">
                                ⏹️ Stop & Save Movement
                            </button>
                        </div>
                    )}

                    {/* Current Route Display */}
                    <div className="current-route">
                        <h3>Bicycle Route Steps:</h3>
                        {currentRouteMoves.length > 0 ? (
                            <ul>
                                {currentRouteMoves.map((move, index) => (
                                    <li key={move.key} className={move.key === moveBeingReplaced ? 'is-editing' : ''}>
                                        <span className="step-number">{index + 1}.</span>
                                        <span className="step-description">
                                            {formatDirectionDisplay(move.direction)} for {move.duration}s
                                        </span>
                                        {routeToEdit && (
                                            <button
                                                onClick={() => setMoveBeingReplaced(move.key)}
                                                disabled={isMoving || moveBeingReplaced}
                                                className="replace-btn"
                                            >
                                                ✏️ Replace
                                            </button>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="no-steps">No movements recorded yet. Start by selecting a movement above.</p>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="action-buttons">
                        <button
                            onClick={handleFinishSession}
                            disabled={isMoving}
                            className="tertiary"
                        >
                            {routeToEdit ? '✅ Finish Editing' : '✅ Finish Mapping'}
                        </button>
                    </div>

                    {/* Instructions */}
                    <div className="instructions">
                        <h4>💡 Instructions:</h4>
                        <ul>
                            <li>Choose your primary direction (Forward/Backward)</li>
                            <li>Select straight movement or combine with turning</li>
                            <li>Press and hold the movement button to record duration</li>
                            <li>Release when you want to stop that movement</li>
                        </ul>
                    </div>
                </>
            )}
        </div>
    );
};

export default RobotControl;