import React from 'react';
import { useTasks } from '../context/TaskContext';

const FilterBar = () => {
  const { filters, updateFilters, resetFilters } = useTasks();

  const handleSearchChange = (e) => {
    updateFilters({ search: e.target.value });
  };

  const handleStatusChange = (e) => {
    updateFilters({ status: e.target.value });
  };

  const handlePriorityChange = (e) => {
    updateFilters({ priority: e.target.value });
  };

  const hasActiveFilters = filters.status || filters.priority || filters.search;

  return (
    <div className="filter-bar glass">
      <div className="filter-search">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="search-icon" viewBox="0 0 16 16">
          <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
        </svg>
        <input
          type="text"
          placeholder="Search tasks by keyword..."
          value={filters.search}
          onChange={handleSearchChange}
        />
      </div>

      <div className="filter-selects">
        <div className="select-wrapper">
          <label htmlFor="filter-status" className="sr-only">Status</label>
          <select
            id="filter-status"
            value={filters.status}
            onChange={handleStatusChange}
          >
            <option value="">All Statuses</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </select>
        </div>

        <div className="select-wrapper">
          <label htmlFor="filter-priority" className="sr-only">Priority</label>
          <select
            id="filter-priority"
            value={filters.priority}
            onChange={handlePriorityChange}
          >
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button className="btn btn-text btn-reset" onClick={resetFilters}>
            Clear Filters
          </button>
        )}
      </div>
    </div>
  );
};

export default FilterBar;
