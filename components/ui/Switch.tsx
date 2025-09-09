import React from 'react';

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  id?: string;
}

const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  label,
  disabled = false,
  size = 'md',
  className = '',
  id
}) => {
  const sizeClasses = {
    sm: {
      switch: 'w-9 h-5',
      thumb: 'w-4 h-4',
      translate: 'translate-x-4'
    },
    md: {
      switch: 'w-11 h-6',
      thumb: 'w-5 h-5',
      translate: 'translate-x-5'
    },
    lg: {
      switch: 'w-14 h-7',
      thumb: 'w-6 h-6',
      translate: 'translate-x-7'
    }
  };

  const currentSize = sizeClasses[size];

  const handleToggle = () => {
    if (!disabled) {
      onChange(!checked);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      handleToggle();
    }
  };

  return (
    <div className={`flex items-center ${className}`}>
      {label && (
        <label 
          htmlFor={id} 
          className={`mr-3 text-sm font-medium ${
            disabled ? 'text-gray-400' : 'text-gray-700'
          } cursor-pointer select-none`}
        >
          {label}
        </label>
      )}
      
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        aria-disabled={disabled}
        disabled={disabled}
        onClick={handleToggle}
        onKeyDown={handleKeyPress}
        className={`
          ${currentSize.switch}
          relative inline-flex items-center rounded-full transition-colors duration-300 ease-in-out
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
          ${disabled 
            ? 'opacity-50 cursor-not-allowed bg-gray-300' 
            : checked 
              ? 'bg-gradient-to-r from-green-400 via-green-500 to-green-600 shadow-lg' 
              : 'bg-gradient-to-r from-gray-300 via-gray-400 to-gray-500 shadow-md'
          }
          ${!disabled && 'hover:shadow-lg transform hover:scale-105'}
        `}
      >
        <span
          className={`
            ${currentSize.thumb}
            inline-block rounded-full bg-white shadow-lg transform transition-all duration-300 ease-in-out
            ${checked ? currentSize.translate : 'translate-x-0.5'}
            ${!disabled && 'drop-shadow-md'}
          `}
        />
      </button>
      
      {checked && (
        <span className="ml-2 text-sm font-medium text-green-600">Active</span>
      )}
      {!checked && (
        <span className="ml-2 text-sm font-medium text-orange-600">Inactive</span>
      )}
    </div>
  );
};

export default Switch;
