import React, { useEffect } from 'react';
import { useTasks } from '../context/TaskContext';
import LoadingSpinner from './LoadingSpinner';

const ActivityFeed = () => {
  const { feed, feedLoading, feedError, fetchFeed } = useTasks();

  useEffect(() => {
    fetchFeed();
    // Poll the feed every 30 seconds to keep it fresh
    const interval = setInterval(fetchFeed, 30000);
    return () => clearInterval(interval);
  }, [fetchFeed]);

  const getActionIcon = (action) => {
    switch (action) {
      case 'created':
        return (
          <span className="feed-icon created">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
            </svg>
          </span>
        );
      case 'updated':
        return (
          <span className="feed-icon updated">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H17" />
            </svg>
          </span>
        );
      case 'deleted':
        return (
          <span className="feed-icon deleted">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </span>
        );
      default:
        return null;
    }
  };

  const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'yesterday';
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  return (
    <div className="activity-feed glass">
      <div className="feed-header">
        <h3>Public Activity Feed</h3>
        <button 
          className="btn-refresh" 
          onClick={fetchFeed} 
          disabled={feedLoading}
          title="Refresh Feed"
        >
          <svg className={feedLoading ? 'spin' : ''} xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H17" />
          </svg>
        </button>
      </div>

      {feedError && <div className="feed-error alert-error">{feedError}</div>}

      <div className="feed-content">
        {feedLoading && feed.length === 0 ? (
          <div className="feed-spinner">
            <LoadingSpinner size="small" />
          </div>
        ) : feed.length === 0 ? (
          <p className="feed-empty">No task activities recorded yet.</p>
        ) : (
          <div className="feed-list">
            {feed.map((item) => (
              <div className="feed-item" key={item._id}>
                {getActionIcon(item.action)}
                <div className="feed-details">
                  <p>
                    <span className="feed-user">{item.username}</span>{' '}
                    <span className={`feed-action ${item.action}`}>{item.action}</span>{' '}
                    task <span className="feed-task-title">"{item.taskTitle}"</span>
                  </p>
                  <span className="feed-time">{formatRelativeTime(item.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityFeed;
