import React, { useState, useEffect, useRef } from 'react';
import { Clock, Play, Square, BarChart3, Calendar, Settings, TrendingUp, Plus, Edit3, Trash2, Download } from 'lucide-react';

const TimeTrackerApp = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isTracking, setIsTracking] = useState(false);
  const [currentActivity, setCurrentActivity] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [activities, setActivities] = useState([
    { id: 1, name: 'Work', color: '#2563EB', icon: '💼' },
    { id: 2, name: 'Exercise', color: '#059669', icon: '🏃' },
    { id: 3, name: 'Reading', color: '#7C3AED', icon: '📚' },
    { id: 4, name: 'Cooking', color: '#DC2626', icon: '🍳' },
    { id: 5, name: 'Learning', color: '#EA580C', icon: '🎓' },
    { id: 6, name: 'Entertainment', color: '#DB2777', icon: '🎮' }
  ]);
  const [logs, setLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('home');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [newActivityName, setNewActivityName] = useState('');
  const [timeframe, setTimeframe] = useState('today');
  
  const intervalRef = useRef(null);
  const colors = ['#2563EB', '#059669', '#7C3AED', '#DC2626', '#EA580C', '#DB2777', '#0891B2', '#65A30D', '#C2410C', '#BE185D'];

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Update elapsed time when tracking
  useEffect(() => {
    if (isTracking && startTime) {
      intervalRef.current = setInterval(() => {
        setElapsedTime(Date.now() - startTime);
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isTracking, startTime]);

  const formatTime = (milliseconds) => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}:${(minutes % 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
    }
    return `${minutes}:${(seconds % 60).toString().padStart(2, '0')}`;
  };

  const formatDuration = (milliseconds) => {
    const minutes = Math.floor(milliseconds / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    return `${minutes}m`;
  };

  const startActivity = (activity) => {
    if (isTracking && currentActivity) {
      // Stop current activity first
      stopActivity();
    }
    
    setCurrentActivity(activity);
    setStartTime(Date.now());
    setIsTracking(true);
    setElapsedTime(0);
  };

  const stopActivity = () => {
    if (isTracking && currentActivity && startTime) {
      const endTime = Date.now();
      const newLog = {
        id: Date.now(),
        activity: currentActivity,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        duration: endTime - startTime,
        date: new Date().toISOString().split('T')[0]
      };
      
      setLogs(prev => [...prev, newLog]);
    }
    
    setIsTracking(false);
    setCurrentActivity(null);
    setStartTime(null);
    setElapsedTime(0);
  };

  const addNewActivity = () => {
    if (newActivityName.trim()) {
      const newActivity = {
        id: Date.now(),
        name: newActivityName.trim(),
        color: colors[activities.length % colors.length],
        icon: '⭐'
      };
      setActivities(prev => [...prev, newActivity]);
      setNewActivityName('');
      setShowActivityModal(false);
    }
  };

  const deleteActivity = (activityId) => {
    setActivities(prev => prev.filter(a => a.id !== activityId));
    setLogs(prev => prev.filter(log => log.activity.id !== activityId));
  };

  const getTodayLogs = () => {
    const today = new Date().toISOString().split('T')[0];
    return logs.filter(log => log.date === today);
  };

  const getLogsForTimeframe = () => {
    const now = new Date();
    let startDate;
    
    switch (timeframe) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        startDate = new Date(0);
    }
    
    return logs.filter(log => new Date(log.date) >= startDate);
  };

  const getActivityStats = () => {
    const timeframeLogs = getLogsForTimeframe();
    const stats = {};
    
    timeframeLogs.forEach(log => {
      const activityName = log.activity.name;
      if (!stats[activityName]) {
        stats[activityName] = {
          activity: log.activity,
          totalTime: 0,
          sessionCount: 0,
          sessions: []
        };
      }
      stats[activityName].totalTime += log.duration;
      stats[activityName].sessionCount += 1;
      stats[activityName].sessions.push(log.duration);
    });
    
    // Calculate average session length
    Object.keys(stats).forEach(key => {
      const totalSessions = stats[key].sessions.length;
      stats[key].avgSession = totalSessions > 0 ? stats[key].totalTime / totalSessions : 0;
    });
    
    return Object.values(stats).sort((a, b) => b.totalTime - a.totalTime);
  };

  const getTotalTrackedTime = () => {
    return getLogsForTimeframe().reduce((total, log) => total + log.duration, 0);
  };

  const exportData = () => {
    const data = {
      activities,
      logs,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timetracker-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const renderHome = () => (
    <div className="space-y-6">
      {/* Current Activity Status */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="text-center">
          {isTracking ? (
            <div className="space-y-4">
              <div className="flex items-center justify-center space-x-2 text-emerald-600">
                <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">Currently Tracking</span>
              </div>
              
              <div className="space-y-2">
                <div className="text-2xl font-bold text-gray-800" style={{ color: currentActivity.color }}>
                  {currentActivity.icon} {currentActivity.name}
                </div>
                <div className="text-3xl font-mono font-bold text-gray-900">
                  {formatTime(elapsedTime)}
                </div>
              </div>
              
              <div className="flex space-x-3">
                <button
                  onClick={stopActivity}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2"
                >
                  <Square size={18} />
                  <span>Stop</span>
                </button>
                <button
                  onClick={() => setShowActivityModal(true)}
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2"
                >
                  <Edit3 size={18} />
                  <span>Switch</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-gray-500 text-lg">Ready to track</div>
              <button
                onClick={() => setShowActivityModal(true)}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white px-8 py-4 rounded-xl text-lg font-medium transition-colors flex items-center justify-center space-x-3"
              >
                <Play size={24} />
                <span>Start Activity</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Quick Activities */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Start</h3>
        <div className="grid grid-cols-2 gap-3">
          {activities.slice(0, 6).map(activity => (
            <button
              key={activity.id}
              onClick={() => startActivity(activity)}
              className="p-4 rounded-xl border-2 border-gray-100 hover:border-gray-300 transition-colors text-left"
              style={{ borderColor: `${activity.color}20` }}
            >
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{activity.icon}</span>
                <div>
                  <div className="font-medium text-gray-800">{activity.name}</div>
                  <div className="text-sm text-gray-500" style={{ color: activity.color }}>
                    Tap to start
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Today's Summary */}
      {getTodayLogs().length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Today's Activities</h3>
          <div className="space-y-3">
            {getTodayLogs().slice(-3).map(log => (
              <div key={log.id} className="flex items-center justify-between py-2">
                <div className="flex items-center space-x-3">
                  <span style={{ color: log.activity.color }}>{log.activity.icon}</span>
                  <div>
                    <div className="font-medium text-gray-800">{log.activity.name}</div>
                    <div className="text-sm text-gray-500">
                      {log.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                      {log.endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
                <div className="text-sm font-medium text-gray-600">
                  {formatDuration(log.duration)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderStats = () => {
    const stats = getActivityStats();
    const totalTime = getTotalTrackedTime();
    
    return (
      <div className="space-y-6">
        {/* Timeframe Selector */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex space-x-2 overflow-x-auto">
            {['today', 'week', 'month', 'year'].map(period => (
              <button
                key={period}
                onClick={() => setTimeframe(period)}
                className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors ${
                  timeframe === period 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.length}</div>
            <div className="text-sm text-gray-500">Activities</div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">
            <div className="text-2xl font-bold text-green-600">{formatDuration(totalTime)}</div>
            <div className="text-sm text-gray-500">Total Time</div>
          </div>
        </div>

        {/* Activity Breakdown */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Time Distribution</h3>
          {stats.length > 0 ? (
            <div className="space-y-4">
              {stats.map((stat, index) => {
                const percentage = totalTime > 0 ? (stat.totalTime / totalTime * 100) : 0;
                return (
                  <div key={stat.activity.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="text-lg">{stat.activity.icon}</span>
                        <div>
                          <div className="font-medium text-gray-800">{stat.activity.name}</div>
                          <div className="text-sm text-gray-500">
                            {stat.sessionCount} sessions • Avg {formatDuration(stat.avgSession)}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-800">{formatDuration(stat.totalTime)}</div>
                        <div className="text-sm text-gray-500">{percentage.toFixed(1)}%</div>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full transition-all duration-300"
                        style={{ 
                          width: `${percentage}%`,
                          backgroundColor: stat.activity.color
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              No activities tracked yet
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderRankings = () => {
    const stats = getActivityStats();
    
    return (
      <div className="space-y-6">
        {/* Timeframe Selector */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex space-x-2 overflow-x-auto">
            {['today', 'week', 'month', 'year'].map(period => (
              <button
                key={period}
                onClick={() => setTimeframe(period)}
                className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors ${
                  timeframe === period 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Time Contribution Board */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-800">Time Contribution Board</h3>
            <button
              onClick={exportData}
              className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 text-sm"
            >
              <Download size={16} />
              <span>Export</span>
            </button>
          </div>
          
          {stats.length > 0 ? (
            <div className="space-y-1">
              <div className="grid grid-cols-12 gap-2 text-xs font-medium text-gray-500 uppercase tracking-wide pb-2">
                <div className="col-span-1">#</div>
                <div className="col-span-5">Activity</div>
                <div className="col-span-3">Total Time</div>
                <div className="col-span-3">Sessions</div>
              </div>
              
              {stats.map((stat, index) => (
                <div key={stat.activity.id} className="grid grid-cols-12 gap-2 items-center py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 rounded-lg px-2 transition-colors">
                  <div className="col-span-1">
                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-600">
                      {index + 1}
                    </div>
                  </div>
                  <div className="col-span-5 flex items-center space-x-3">
                    <span className="text-xl">{stat.activity.icon}</span>
                    <div>
                      <div className="font-medium text-gray-800">{stat.activity.name}</div>
                      <div className="text-xs text-gray-500">Avg {formatDuration(stat.avgSession)}</div>
                    </div>
                  </div>
                  <div className="col-span-3">
                    <div className="font-semibold text-gray-800">{formatDuration(stat.totalTime)}</div>
                  </div>
                  <div className="col-span-3">
                    <div className="text-sm text-gray-600">{stat.sessionCount}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              No activities to rank yet
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderSettings = () => (
    <div className="space-y-6">
      {/* Manage Activities */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Activities</h3>
          <button
            onClick={() => setShowActivityModal(true)}
            className="flex items-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm transition-colors"
          >
            <Plus size={16} />
            <span>Add</span>
          </button>
        </div>
        
        <div className="space-y-2">
          {activities.map(activity => (
            <div key={activity.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
              <div className="flex items-center space-x-3">
                <span className="text-xl">{activity.icon}</span>
                <div>
                  <div className="font-medium text-gray-800">{activity.name}</div>
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: activity.color }}
                  ></div>
                </div>
              </div>
              <button
                onClick={() => deleteActivity(activity.id)}
                className="text-red-500 hover:text-red-700 p-2"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Data Export */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Data Management</h3>
        <div className="space-y-3">
          <button
            onClick={exportData}
            className="w-full flex items-center justify-center space-x-2 bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg transition-colors"
          >
            <Download size={18} />
            <span>Export Data</span>
          </button>
          <p className="text-sm text-gray-500 text-center">
            Export all your activities and time logs as JSON
          </p>
        </div>
      </div>

      {/* App Info */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">About</h3>
        <div className="space-y-2 text-sm text-gray-600">
          <div>TimeTracker Pro v1.0</div>
          <div>Track every minute of your day</div>
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="font-medium">Total Tracked Sessions: {logs.length}</div>
            <div className="font-medium">Total Activities: {activities.length}</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-md mx-auto bg-white shadow-xl min-h-screen">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 sticky top-0 z-50">
          <div className="text-center">
            <div className="text-3xl font-bold mb-1">
              {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="text-blue-100 text-sm">
              {currentTime.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-4 pb-20">
          {activeTab === 'home' && renderHome()}
          {activeTab === 'stats' && renderStats()}
          {activeTab === 'rankings' && renderRankings()}
          {activeTab === 'settings' && renderSettings()}
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-200">
          <div className="grid grid-cols-4">
            {[
              { id: 'home', icon: Clock, label: 'Home' },
              { id: 'stats', icon: BarChart3, label: 'Stats' },
              { id: 'rankings', icon: TrendingUp, label: 'Rankings' },
              { id: 'settings', icon: Settings, label: 'Settings' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`p-4 flex flex-col items-center space-y-1 transition-colors ${
                  activeTab === tab.id 
                    ? 'text-blue-600 bg-blue-50' 
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <tab.icon size={20} />
                <span className="text-xs font-medium">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Activity Selection Modal */}
        {showActivityModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-sm max-h-96 overflow-y-auto">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Select Activity</h3>
              
              <div className="space-y-3 mb-6">
                {activities.map(activity => (
                  <button
                    key={activity.id}
                    onClick={() => {
                      startActivity(activity);
                      setShowActivityModal(false);
                    }}
                    className="w-full p-4 border-2 border-gray-100 hover:border-blue-300 rounded-xl text-left transition-colors flex items-center space-x-3"
                  >
                    <span className="text-2xl">{activity.icon}</span>
                    <div>
                      <div className="font-medium text-gray-800">{activity.name}</div>
                      <div className="text-sm" style={{ color: activity.color }}>
                        Tap to start tracking
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <div className="border-t border-gray-200 pt-4 space-y-3">
                <input
                  type="text"
                  placeholder="New activity name"
                  value={newActivityName}
                  onChange={(e) => setNewActivityName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyPress={(e) => e.key === 'Enter' && addNewActivity()}
                />
                <div className="flex space-x-2">
                  <button
                    onClick={addNewActivity}
                    disabled={!newActivityName.trim()}
                    className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    Add Activity
                  </button>
                  <button
                    onClick={() => {
                      setShowActivityModal(false);
                      setNewActivityName('');
                    }}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TimeTrackerApp;