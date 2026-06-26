import React from 'react';

const LoadingSpinner = ({ size = 'medium', fullPage = false }) => {
  const spinnerClass = `spinner ${size}`;
  
  if (fullPage) {
    return (
      <div className="spinner-overlay">
        <div className={spinnerClass}></div>
      </div>
    );
  }

  return <div className={spinnerClass}></div>;
};

export default LoadingSpinner;
