
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { db } from '../services/firebase'; // Import your Firebase config
import { ref, onValue, update } from 'firebase/database';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import './Dashboard.css';

// Register Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

const API_BASE_URL = 'http://localhost:8000';

const Dashboard = () => {
    const [status, setStatus] = useState({
        fire_detected: false,
        women_detected: false,
        group_detected: false,
    });
    const [isFeedError, setIsFeedError] = useState(false);
    const [alertHistory, setAlertHistory] = useState([]);
    const [gyroState, setGyroState] = useState(0); // Track Gyro state (0 or 1)
    
    // Robot data from Firebase
    const [robotData, setRobotData] = useState({
        voltage: 0,
        current: 0,
        soc: 0,
        vibration: 0,
        angle: 0,
        timestamp: '',
        direction: 'stopped',
        duration: 0,
        fireDetected: false,
        servo1: 0,
        servo2: 0
    });
    
    // Historical data for charts (keep last 20 points)
    const [chartData, setChartData] = useState({
        voltage: [],
        current: [],
        soc: [],
        vibration: [],
        angle: [],
        timestamps: []
    });

    const CHART_DATA_LIMIT = 20;

    // CRITICAL FIX: Add a timestamp to the URL to prevent the browser from caching it.
    const videoFeedUrl = `${API_BASE_URL}/video_feed?t=${new Date().getTime()}`;

    // Fetch status from API
    useEffect(() => {
        const interval = setInterval(() => {
            axios.get(`${API_BASE_URL}/status`)
                .then(response => {
                    const newStatus = response.data;

                    // Track new alerts
                    const currentTime = new Date().toLocaleTimeString();
                    const newAlerts = [];

                    if (newStatus.fire_detected && !status.fire_detected) {
                        newAlerts.push({ type: 'FIRE', time: currentTime, severity: 'critical' });
                    }
                    if (newStatus.group_detected && !status.group_detected) {
                        newAlerts.push({ type: 'GROUP', time: currentTime, severity: 'warning' });
                    }
                    if (newStatus.women_detected && !status.women_detected) {
                        newAlerts.push({ type: 'WOMEN', time: currentTime, severity: 'info' });
                    }

                    if (newAlerts.length > 0) {
                        setAlertHistory(prev => [...newAlerts, ...prev].slice(0, 5));
                    }

                    setStatus(newStatus);
                    setIsFeedError(false);
                })
                .catch(error => {
                    console.error("Status API error:", error);
                    setIsFeedError(true);
                });
        }, 1000);

        return () => clearInterval(interval);
    }, [status]);

    // Listen to Firebase robot data
    useEffect(() => {
        const robotRef = ref(db, 'currentRobotRoute'); // Using your Firebase structure
        
        const unsubscribe = onValue(robotRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                console.log('Firebase data received:', data); // Debug log
                
                const newRobotData = {
                    voltage: parseFloat(data.Voltage) || 0,
                    current: parseFloat(data.Current) || 0,
                    soc: parseInt(data.Soc) || 0,
                    vibration: parseFloat(data.Vibration) || 0,
                    angle: parseFloat(data.Angle) || 0,
                    timestamp: data.timestamp || new Date().toISOString(),
                    direction: data.direction || 'stopped',
                    duration: parseInt(data.duration) || 0,
                    fireDetected: data.fireDetected || false,
                    servo1: parseInt(data.Servo1) || 0,
                    servo2: parseInt(data.Servo2) || 0
                };
                
                setRobotData(newRobotData);
                
                // Update chart data
                const currentTime = new Date().toLocaleTimeString();
                setChartData(prev => ({
                    voltage: [...prev.voltage, newRobotData.voltage].slice(-CHART_DATA_LIMIT),
                    current: [...prev.current, newRobotData.current].slice(-CHART_DATA_LIMIT),
                    soc: [...prev.soc, newRobotData.soc].slice(-CHART_DATA_LIMIT),
                    vibration: [...prev.vibration, newRobotData.vibration].slice(-CHART_DATA_LIMIT),
                    angle: [...prev.angle, newRobotData.angle].slice(-CHART_DATA_LIMIT),
                    timestamps: [...prev.timestamps, currentTime].slice(-CHART_DATA_LIMIT)
                }));
            }
        }, (error) => {
            console.error("Firebase connection error:", error);
        });

        return () => unsubscribe();
    }, []);

    // Chart configuration
    const getChartOptions = (title, yAxisLabel, color) => ({
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false,
            },
            title: {
                display: true,
                text: title,
                font: {
                    size: 14,
                    weight: 'bold'
                }
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                title: {
                    display: true,
                    text: yAxisLabel
                }
            },
            x: {
                title: {
                    display: true,
                    text: 'Time'
                }
            }
        },
        elements: {
            point: {
                radius: 2
            },
            line: {
                borderColor: color,
                backgroundColor: color + '20',
                borderWidth: 2
            }
        }
    });

    const createChartData = (data, label, color) => ({
        labels: chartData.timestamps,
        datasets: [
            {
                label: label,
                data: data,
                borderColor: color,
                backgroundColor: color + '20',
                fill: true,
            },
        ],
    });
// 🎛️ Servo mapping based on direction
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
    'right': { Servo1: 120, Servo2: 90 },
  };
  return servoMap[direction] || { Servo1: 90, Servo2: 90 };
};

// 🚗 Send direction + servo values to Firebase (preserves other data)
const handleDirection = async (direction) => {
  try {
    const { Servo1, Servo2 } = getServoValues(direction);

    await update(ref(db, 'currentRobotRoute'), {
      direction,
      Servo1,
      Servo2,
      timestamp: new Date().toISOString(),
    });

    console.log(`Sent: ${direction}, Servo1=${Servo1}, Servo2=${Servo2}`);
  } catch (error) {
    console.error("Error sending manual control command:", error);
  }
};

// 🔄 Handle Gyro (DC Motor) Control - Toggle on click (preserves other data)
const handleGyroToggle = async () => {
  const newState = gyroState === 0 ? 1 : 0;
  try {
    await update(ref(db, 'currentRobotRoute'), { Dc_motor: newState });
    setGyroState(newState);
    console.log(`Gyro ${newState === 1 ? 'ON' : 'OFF'} - Sent: Dc_motor = ${newState}`);
  } catch (error) {
    console.error("Error toggling Gyro:", error);
  }
};



    const getDetectionIcon = (type) => {
        switch (type) {
            case 'fire': return '🔥';
            case 'group': return '👥';
            case 'women': return '👩';
            default: return '❓';
        }
    };

    const getDetectionStatus = (detected) => {
        return detected ? 'DETECTED' : 'NOT DETECTED';
    };

    const getCardClass = (detected, severity = 'alert') => {
        return `detection-card ${detected ? `active-${severity}` : 'inactive'}`;
    };

    const getStatusColor = (value, type) => {
        switch (type) {
            case 'voltage':
                return value >= 16.0 ? '#4CAF50' : value >= 15.0 ? '#FF9800' : '#F44336';
            case 'current':
                return value <= 110 ? '#4CAF50' : '#FF9800';
            case 'soc':
                return value >= 80 ? '#4CAF50' : value >= 50 ? '#FF9800' : '#F44336';
            case 'vibration':
                return value <= 0.5 ? '#4CAF50' : '#FF9800';
            case 'angle':
                return '#2196F3'; // Blue for angle
            default:
                return '#666';
        }
    };

    const getDirectionIcon = (direction) => {
        switch (direction) {
            case 'forward': return '⬆️';
            case 'backward': return '⬇️';
            case 'left': return '⬅️';
            case 'right': return '➡️';
            case 'stopped': return '⏹️';
            default: return '❓';
        }
    };

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <h1>🛡️ Live Safety Detection System</h1>
                <div className="system-status">
                    <span className={`status-indicator ${isFeedError ? 'offline' : 'online'}`}>
                        {isFeedError ? '🔴 OFFLINE' : '🟢 ONLINE'}
                    </span>
                </div>
            </header>

            <div className="main-content">
                <div className="video-section">
                    <div className="video-feed-container">
                        {isFeedError ? (
                            <div className="error-overlay">
                                <p>📷 Video Feed Unavailable</p>
                                <span>Could not connect to the server at {API_BASE_URL}.<br />Please ensure the backend is running correctly.</span>
                            </div>
                        ) : (
                            <img
                                src={videoFeedUrl}
                                alt="Live video feed"
                                onError={() => setIsFeedError(true)}
                            />
                        )}
                    </div>
{/* 🚗 Manual Direction Controls */}
<div className="manual-controls">
  <h3>🕹️ Manual Robot Controls</h3>
  <div className="control-grid">
    <button onClick={() => handleDirection('forward')} className="control-btn forward">⬆️ Forward</button>
    <div className="side-controls">
      <button onClick={() => handleDirection('forward-left')} className="control-btn left">⬅️ Left</button>
      <button onClick={() => handleDirection('stopped')} className="control-btn stop">🛑 Stop</button>
      <button onClick={() => handleDirection('forward-right')} className="control-btn right">➡️ Right</button>
    </div>
    <button onClick={() => handleDirection('backward')} className="control-btn backward">⬇️ Backward</button>
  </div>
  
  {/* 🔄 Gyro (DC Motor) Control */}
  <div className="gyro-control">
    <button 
      onClick={handleGyroToggle}
      className={`control-btn gyro ${gyroState === 1 ? 'active' : 'inactive'}`}
    >
      🔄 Gyro {gyroState === 1 ? '(ON)' : '(OFF)'}
    </button>
  </div>
</div>
                    {/* Robot Data Section */}
                    <div className="robot-data-section">
                        <h2>🤖 Robot Status</h2>
                        
                        {/* Primary Metrics */}
                        <div className="robot-metrics">
                            <div className="metric-card">
                                <div className="metric-icon">⚡</div>
                                <div className="metric-info">
                                    <h3>Voltage</h3>
                                    <span 
                                        className="metric-value"
                                        style={{ color: getStatusColor(robotData.voltage, 'voltage') }}
                                    >
                                        {robotData.voltage.toFixed(2)}V
                                    </span>
                                </div>
                            </div>

                            <div className="metric-card">
                                <div className="metric-icon">🔋</div>
                                <div className="metric-info">
                                    <h3>Current</h3>
                                    <span 
                                        className="metric-value"
                                        style={{ color: getStatusColor(robotData.current, 'current') }}
                                    >
                                        {robotData.current}A
                                    </span>
                                </div>
                            </div>

                            <div className="metric-card">
                                <div className="metric-icon">📊</div>
                                <div className="metric-info">
                                    <h3>SOC</h3>
                                    <span 
                                        className="metric-value"
                                        style={{ color: getStatusColor(robotData.soc, 'soc') }}
                                    >
                                        {robotData.soc}%
                                    </span>
                                </div>
                            </div>

                            <div className="metric-card">
                                <div className="metric-icon">📳</div>
                                <div className="metric-info">
                                    <h3>Vibration</h3>
                                    <span 
                                        className="metric-value"
                                        style={{ color: getStatusColor(robotData.vibration, 'vibration') }}
                                    >
                                        {robotData.vibration.toFixed(1)}
                                    </span>
                                </div>
                            </div>

                            <div className="metric-card">
                                <div className="metric-icon">🧭</div>
                                <div className="metric-info">
                                    <h3>Angle</h3>
                                    <span 
                                        className="metric-value"
                                        style={{ color: getStatusColor(robotData.angle, 'angle') }}
                                    >
                                        {robotData.angle.toFixed(1)}°
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Additional Robot Info */}
                        {/* <div className="robot-additional-info">
                            <div className="info-card">
                                <span className="info-label">Direction:</span>
                                <span className="info-value">
                                    {getDirectionIcon(robotData.direction)} {robotData.direction.toUpperCase()}
                                </span>
                            </div>
                            <div className="info-card">
                                <span className="info-label">Duration:</span>
                                <span className="info-value">{robotData.duration}s</span>
                            </div>
                            <div className="info-card">
                                <span className="info-label">Fire Status:</span>
                                <span className={`info-value ${robotData.fireDetected ? 'danger' : 'safe'}`}>
                                    {robotData.fireDetected ? '🔥 DETECTED' : '✅ SAFE'}
                                </span>
                            </div>
                            <div className="info-card">
                                <span className="info-label">Last Update:</span>
                                <span className="info-value">
                                    {robotData.timestamp ? new Date(robotData.timestamp).toLocaleString() : 'No data'}
                                </span>
                            </div>
                        </div> */}

                        {/* Charts Section */}
                        <div className="charts-section">
                            <h3>📈 Real-time Graphs</h3>
                            <div className="charts-grid">
                                <div className="chart-container">
                                    <Line 
                                        data={createChartData(chartData.voltage, 'Voltage', '#4CAF50')}
                                        options={getChartOptions('Voltage (V)', 'Voltage', '#4CAF50')}
                                    />
                                </div>

                                <div className="chart-container">
                                    <Line 
                                        data={createChartData(chartData.current, 'Current', '#FF9800')}
                                        options={getChartOptions('Current (A)', 'Current', '#FF9800')}
                                    />
                                </div>

                                <div className="chart-container">
                                    <Line 
                                        data={createChartData(chartData.soc, 'SOC', '#2196F3')}
                                        options={getChartOptions('State of Charge (%)', 'SOC', '#2196F3')}
                                    />
                                </div>

                                <div className="chart-container">
                                    <Line 
                                        data={createChartData(chartData.vibration, 'Vibration', '#9C27B0')}
                                        options={getChartOptions('Vibration Level', 'Vibration', '#9C27B0')}
                                    />
                                </div>

                                <div className="chart-container">
                                    <Line 
                                        data={createChartData(chartData.angle, 'Angle', '#F44336')}
                                        options={getChartOptions('Angle (°)', 'Angle', '#F44336')}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                </div>



                <div className="detection-panel">
                    <h2>🎯 Active Detections</h2>

                    <div className="detection-grid">
                        {/* Fire Detection */}
                        <div className={getCardClass(status.fire_detected, 'critical')}>
                            <div className="detection-header">
                                <span className="detection-icon">🔥</span>
                                <h3>Fire Detection</h3>
                            </div>
                            <div className="detection-status">
                                <span className={`status-text ${status.fire_detected ? 'detected' : 'clear'}`}>
                                    {getDetectionStatus(status.fire_detected)}
                                </span>
                            </div>
                            {status.fire_detected && (
                                <div className="alert-badge critical">
                                    ⚠️ EMERGENCY
                                </div>
                            )}
                        </div>

                        {/* Group Detection */}
                        <div className={getCardClass(status.group_detected, 'warning')}>
                            <div className="detection-header">
                                <span className="detection-icon">👥</span>
                                <h3>Group Detection</h3>
                            </div>
                            <div className="detection-status">
                                <span className={`status-text ${status.group_detected ? 'detected' : 'clear'}`}>
                                    {getDetectionStatus(status.group_detected)}
                                </span>
                            </div>
                            {status.group_detected && (
                                <div className="alert-badge warning">
                                    📊 3+ PEOPLE
                                </div>
                            )}
                        </div>

                        {/* Women Detection */}
                        <div className={getCardClass(status.women_detected, 'info')}>
                            <div className="detection-header">
                                <span className="detection-icon">👩</span>
                                <h3>Women Detection</h3>
                            </div>
                            <div className="detection-status">
                                <span className={`status-text ${status.women_detected ? 'detected' : 'clear'}`}>
                                    {getDetectionStatus(status.women_detected)}
                                </span>
                            </div>
                            {status.women_detected && (
                                <div className="alert-badge info">
                                    👩 WOMEN PRESENT
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Alert History */}
                    {alertHistory.length > 0 && (
                        <div className="alert-history">
                            <h3>📋 Recent Alerts</h3>
                            <div className="alert-list">
                                {alertHistory.map((alert, index) => (
                                    <div key={index} className={`alert-item ${alert.severity}`}>
                                        <span className="alert-icon">{getDetectionIcon(alert.type.toLowerCase())}</span>
                                        <span className="alert-text">{alert.type} DETECTED</span>
                                        <span className="alert-time">{alert.time}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Emergency Banner */}
            {(status.fire_detected || robotData.fireDetected) && (
                <div className="emergency-banner">
                    <div className="emergency-content">
                        <span className="emergency-icon">🚨</span>
                        <span className="emergency-text">FIRE EMERGENCY DETECTED - IMMEDIATE ATTENTION REQUIRED</span>
                        <span className="emergency-icon">🚨</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;

