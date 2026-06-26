import React, { createContext, useState, useContext, useCallback } from 'react';
import api from '../api';

const TaskContext = createContext(null);

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [feed, setFeed] = useState([]);
  const [loading, setLoading] = useState(false);
  const [feedLoading, setFeedLoading] = useState(false);
  const [error, setError] = useState(null);
  const [feedError, setFeedError] = useState(null);

  // Filters state
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    search: '',
  });

  const fetchTasks = useCallback(async (currentFilters = filters) => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (currentFilters.status) params.status = currentFilters.status;
      if (currentFilters.priority) params.priority = currentFilters.priority;
      if (currentFilters.search) params.search = currentFilters.search;

      const res = await api.get('/tasks', { params });
      setTasks(res.data);
      setLoading(false);
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.error || 'Failed to fetch tasks');
    }
  }, [filters]);

  const fetchFeed = useCallback(async () => {
    setFeedLoading(true);
    setFeedError(null);
    try {
      const res = await api.get('/feed');
      setFeed(res.data);
      setFeedLoading(false);
    } catch (err) {
      setFeedLoading(false);
      setFeedError(err.response?.data?.error || 'Failed to fetch activity feed');
    }
  }, []);

  const createTask = async (taskData) => {
    setError(null);
    try {
      const res = await api.post('/tasks', taskData);
      setTasks((prevTasks) => [res.data, ...prevTasks]);
      fetchFeed(); // Refresh the activity feed
      return { success: true };
    } catch (err) {
      const errMsg = err.response?.data?.error || 'Failed to create task';
      setError(errMsg);
      return { success: false, error: errMsg };
    }
  };

  const updateTask = async (id, taskData) => {
    setError(null);
    try {
      const res = await api.put(`/tasks/${id}`, taskData);
      setTasks((prevTasks) =>
        prevTasks.map((task) => (task._id === id ? res.data : task))
      );
      fetchFeed(); // Refresh the activity feed
      return { success: true };
    } catch (err) {
      const errMsg = err.response?.data?.error || 'Failed to update task';
      setError(errMsg);
      return { success: false, error: errMsg };
    }
  };

  const deleteTask = async (id) => {
    setError(null);
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prevTasks) => prevTasks.filter((task) => task._id !== id));
      fetchFeed(); // Refresh the activity feed
      return { success: true };
    } catch (err) {
      const errMsg = err.response?.data?.error || 'Failed to delete task';
      setError(errMsg);
      return { success: false, error: errMsg };
    }
  };

  const updateFilters = (newFilters) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);
    fetchTasks(updated);
  };

  const resetFilters = () => {
    const reset = { status: '', priority: '', search: '' };
    setFilters(reset);
    fetchTasks(reset);
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        feed,
        loading,
        feedLoading,
        error,
        feedError,
        filters,
        fetchTasks,
        fetchFeed,
        createTask,
        updateTask,
        deleteTask,
        updateFilters,
        resetFilters,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};
