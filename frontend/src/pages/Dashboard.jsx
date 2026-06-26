import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import Navbar from '../components/Navbar';
import FilterBar from '../components/FilterBar';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import ActivityFeed from '../components/ActivityFeed';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const {
    tasks,
    loading: tasksLoading,
    error,
    fetchTasks,
    deleteTask,
  } = useTasks();

  const navigate = useNavigate();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchTasks();
    }
  }, [user, fetchTasks]);

  if (authLoading || (!user && authLoading)) {
    return <LoadingSpinner fullPage size="large" />;
  }

  if (!user) return null;

  // Calculate statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'Done').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
  const todoTasks = tasks.filter((t) => t.status === 'To Do').length;

  const handleEditClick = (task) => {
    setTaskToEdit(task);
    setIsFormOpen(true);
  };

  const handleCreateClick = () => {
    setTaskToEdit(null);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setTaskToEdit(null);
  };

  const handleDeleteClick = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      await deleteTask(id);
    }
  };

  return (
    <div className="dashboard-page">
      <Navbar />

      <main className="dashboard-main">
        {/* Statistics Grid */}
        <section className="stats-grid">
          <div className="stat-card glass">
            <div className="stat-icon total">🗂</div>
            <div className="stat-info">
              <span className="stat-label">Total Tasks</span>
              <span className="stat-value">{totalTasks}</span>
            </div>
          </div>
          <div className="stat-card glass">
            <div className="stat-icon todo">📋</div>
            <div className="stat-info">
              <span className="stat-label">To Do</span>
              <span className="stat-value">{todoTasks}</span>
            </div>
          </div>
          <div className="stat-card glass">
            <div className="stat-icon in-progress">⚡</div>
            <div className="stat-info">
              <span className="stat-label">In Progress</span>
              <span className="stat-value">{inProgressTasks}</span>
            </div>
          </div>
          <div className="stat-card glass">
            <div className="stat-icon completed">✓</div>
            <div className="stat-info">
              <span className="stat-label">Completed</span>
              <span className="stat-value">{completedTasks}</span>
            </div>
          </div>
        </section>

        {/* Dashboard Content Grid */}
        <div className="dashboard-content-layout">
          {/* Tasks Section */}
          <section className="tasks-section">
            <div className="tasks-header">
              <h2>My Personal Tasks</h2>
              <button className="btn btn-primary btn-add-task" onClick={handleCreateClick}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/>
                </svg>
                Create Task
              </button>
            </div>

            <FilterBar />

            {error && <div className="error-message alert-error">{error}</div>}

            <div className="tasks-list-container">
              {tasksLoading ? (
                <div className="tasks-loading">
                  <LoadingSpinner size="medium" />
                  <p>Loading tasks...</p>
                </div>
              ) : tasks.length === 0 ? (
                <div className="tasks-empty glass">
                  <span className="empty-icon">📭</span>
                  <h3>No tasks found</h3>
                  <p>Create a task or clear filters to get started.</p>
                </div>
              ) : (
                <div className="tasks-grid">
                  {tasks.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onEdit={handleEditClick}
                      onDelete={handleDeleteClick}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Sidebar Section */}
          <aside className="dashboard-sidebar">
            <ActivityFeed />
          </aside>
        </div>
      </main>

      {/* Task Modal Form */}
      {isFormOpen && (
        <TaskForm taskToEdit={taskToEdit} onClose={handleFormClose} />
      )}
    </div>
  );
};

export default Dashboard;
