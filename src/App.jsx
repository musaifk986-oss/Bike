
// src/App.jsx
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import RobotControl from './components/RobotControl';
import RouteExecutor from './components/RouteExecutor';
import RouteList from './components/RouteList';
// import ErrorBoundary from './components/ErrorBoundary'; // Uncomment if you create the ErrorBoundary
import './styles/App.css';

function App() {
  // Navigation state
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Route editing state
  const [routeToEdit, setRouteToEdit] = useState(null);

  // Route execution state - lifted up from RouteExecutor
  const [selectedRouteId, setSelectedRouteId] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [executingRouteName, setExecutingRouteName] = useState('');

  const handleViewChange = (viewId) => {
    console.log('Switching to view:', viewId); // Debug log
    setActiveView(viewId);
    // Clear any editing state when switching views
    if (viewId !== 'route-creation') {
      setRouteToEdit(null);
    }
  };

  const handleToggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const handleEditRoute = (route) => {
    setRouteToEdit(route);
    setActiveView('route-creation');
  };

  const handleFinishEditing = () => {
    setRouteToEdit(null);
    setActiveView('route-management');
  };

  const handleRouteSelection = (routeId, routeName) => {
    setSelectedRouteId(routeId);
    if (routeName) {
      setExecutingRouteName(routeName);
    }
  };

  const handlePlayStateChange = (isPlaying) => {
    setIsPlaying(isPlaying);
    // If stopping, clear the route selection
    if (!isPlaying) {
      setSelectedRouteId('');
      setExecutingRouteName('');
    }
  };

  const renderContent = () => {
    try {
      switch (activeView) {
        case 'dashboard':
          return (
            <div className="view-container dashboard-view">
              <Dashboard />
            </div>
          );

        case 'route-creation':
          return (
            <div className="view-container">
              <div className="view-header">
                <h1>🗺 Route Creation</h1>
                <p>Create and map new robot routes</p>
              </div>
              <RobotControl
                routeToEdit={routeToEdit}
                onFinishEditing={handleFinishEditing}
              />
            </div>
          );

        case 'route-execution':
          return (
            <div className="view-container">
              <div className="view-header">
                <h1>▶ Route Execution</h1>
                <p>Execute your saved robot routes</p>
              </div>
              <RouteExecutor
                selectedRouteId={selectedRouteId}
                onRouteSelect={handleRouteSelection}
                isPlaying={isPlaying}
                onPlayStateChange={handlePlayStateChange}
              />
            </div>
          );

        case 'route-management':
          return (
            <div className="view-container">
              <div className="view-header">
                <h1>📂 Route Management</h1>
                <p>Manage and organize your saved routes</p>
              </div>
              <RouteList onEdit={handleEditRoute} />
            </div>
          );

        case 'settings':
          return (
            <div className="view-container">
              <div className="settings-panel">
                <div className="settings-container">
                  <h1>⚙ System Settings</h1>
                  <div className="settings-content">
                    <div className="settings-section">
                      <h2>Detection Settings</h2>
                      <div className="setting-item">
                        <label>Fire Detection Confidence</label>
                        <input type="range" min="0.5" max="1.0" step="0.1" defaultValue="0.8" />
                        <span>80%</span>
                      </div>
                      <div className="setting-item">
                        <label>Person Detection Confidence</label>
                        <input type="range" min="0.3" max="0.9" step="0.1" defaultValue="0.5" />
                        <span>50%</span>
                      </div>
                      <div className="setting-item">
                        <label>Gender Detection Confidence</label>
                        <input type="range" min="0.5" max="1.0" step="0.1" defaultValue="0.7" />
                        <span>70%</span>
                      </div>
                    </div>

                    <div className="settings-section">
                      <h2>System Configuration</h2>
                      <div className="setting-item">
                        <label>Camera Source</label>
                        <select defaultValue="0">
                          <option value="0">Built-in Camera</option>
                          <option value="1">External Camera 1</option>
                          <option value="2">External Camera 2</option>
                        </select>
                      </div>
                      <div className="setting-item">
                        <label>Auto-save Routes</label>
                        <input type="checkbox" defaultChecked />
                      </div>
                      <div className="setting-item">
                        <label>Enable Notifications</label>
                        <input type="checkbox" defaultChecked />
                      </div>
                    </div>

                    <div className="settings-section">
                      <h2>Display Options</h2>
                      <div className="setting-item">
                        <label>Theme</label>
                        <select defaultValue="dark">
                          <option value="dark">Dark</option>
                          <option value="light">Light</option>
                          <option value="auto">Auto</option>
                        </select>
                      </div>
                      <div className="setting-item">
                        <label>Animation Speed</label>
                        <select defaultValue="normal">
                          <option value="slow">Slow</option>
                          <option value="normal">Normal</option>
                          <option value="fast">Fast</option>
                          <option value="off">Disabled</option>
                        </select>
                      </div>
                    </div>

                    <div className="settings-actions">
                      <button className="save-settings">Save Settings</button>
                      <button className="reset-settings secondary">Reset to Defaults</button>
                      <button className="export-settings tertiary">Export Configuration</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );

        default:
          return (
            <div className="view-container">
              <Dashboard />
            </div>
          );
      }
    } catch (error) {
      console.error('Error rendering content:', error);
      return (
        <div className="view-container">
          <div className="error-fallback">
            <div className="error-container">
              <div className="error-icon">⚠️</div>
              <h2>View Error</h2>
              <p>There was an error loading this view. Please try refreshing the page.</p>
              <button onClick={() => setActiveView('dashboard')} className="retry-button">
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="app">
      <Sidebar
        activeView={activeView}
        onViewChange={handleViewChange}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleSidebar}
        isRouteExecuting={isPlaying}
        executingRouteName={executingRouteName}
      />

      <main className={`main-content ${sidebarCollapsed ? 'sidebar-collapsed' : 'sidebar-expanded'}`}>
        <div className="content-wrapper">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default App;