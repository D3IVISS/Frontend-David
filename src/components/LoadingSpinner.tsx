import React from 'react';

interface LoadingSpinnerProps {
  text?: string;
  size?: 'sm' | 'md' | 'lg';
  color?: 'blue' | 'green' | 'purple' | 'indigo';
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  text = 'Cargando datos...', 
  size = 'md',
  color = 'blue'
}) => {
  const sizeClasses = {
    sm: 'h-6 w-6 border-b-2',
    md: 'h-8 w-8 border-b-2',
    lg: 'h-12 w-12 border-b-4'
  };

  const colorClasses = {
    blue: 'border-blue-600',
    green: 'border-green-600',
    purple: 'border-purple-600',
    indigo: 'border-indigo-600'
  };

  return (
    <div className="text-center py-10 text-gray-500">
      <div className={`animate-spin rounded-full ${sizeClasses[size]} ${colorClasses[color]} mx-auto mb-4`}></div>
      <p className="text-sm font-medium">{text}</p>
    </div>
  );
};

export default LoadingSpinner;
