'use client';

import React from 'react';

interface TextAreaProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  rows?: number;
  cols?: number;
  maxLength?: number;
  className?: string;
  resize?: 'none' | 'both' | 'horizontal' | 'vertical';
  variant?: 'default' | 'small' | 'large';
  helpText?: string;
}

const TextArea: React.FC<TextAreaProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  error,
  rows = 4,
  cols,
  maxLength,
  className = '',
  resize = 'vertical',
  variant = 'default',
  helpText
}) => {
  const textareaId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`;
  
  const getRowsByVariant = () => {
    switch (variant) {
      case 'small': return rows || 2;
      case 'large': return rows || 6;
      default: return rows || 4;
    }
  };

  return (
    <div className={`textarea-field ${className}`}>
      {label && (
        <label 
          htmlFor={textareaId} 
          className={`textarea-label ${required ? 'required' : ''}`}
        >
          {label}
          {required && <span className="required-asterisk">*</span>}
        </label>
      )}
      
      {helpText && !error && (
        <div className="textarea-help">
          {helpText}
        </div>
      )}
      
      <div className="textarea-wrapper">
        <textarea
          id={textareaId}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          rows={getRowsByVariant()}
          cols={cols}
          maxLength={maxLength}
          className={`textarea-input ${variant} ${error ? 'error' : ''} ${disabled ? 'disabled' : ''}`}
          style={{ resize }}
        />
        
        {maxLength && (
          <div className="character-count">
            {value.length}/{maxLength}
          </div>
        )}
      </div>
      
      {error && (
        <div className="textarea-error">
          {error}
        </div>
      )}
    </div>
  );
};

export default TextArea;
