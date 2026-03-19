import React from 'react';

/**
 * Loading spinner component
 * Displays an animated spinner for indicating loading state.
 */
const Loading = () => {
  return (
    <div className="loading-spinner" role="status" aria-live="polite" aria-label="Loading">
      <div className="spinner" aria-hidden="true"></div>
    </div>
  );
};

export default Loading;
