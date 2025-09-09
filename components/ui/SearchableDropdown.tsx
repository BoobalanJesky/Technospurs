import React, { useState, useRef, useEffect } from 'react';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

interface Option {
  value: string | number;
  label: string;
}

interface SearchableDropdownProps {
  label: string;
  value: string | number;
  onChange: (value: string | number) => void;
  options: Option[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  allowClear?: boolean;
  clearText?: string;
  searchPlaceholder?: string;
  className?: string;
  id?: string;
}

const SearchableDropdown: React.FC<SearchableDropdownProps> = ({
  label,
  value,
  onChange,
  options,
  placeholder = "Search or select...",
  disabled = false,
  required = false,
  error,
  allowClear = true,
  clearText = "All",
  searchPlaceholder,
  className = "",
  id
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Get current display value
  const currentOption = options.find(opt => opt.value === value);
  const displayValue = currentOption ? currentOption.label : '';

  // Filter options based on search
  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchValue.toLowerCase())
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchValue('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    setSearchValue(inputValue);
    
    // Find matching option
    const matchingOption = options.find(opt => 
      opt.label.toLowerCase().includes(inputValue.toLowerCase())
    );
    
    if (matchingOption) {
      onChange(matchingOption.value);
    } else if (inputValue === '') {
      onChange('');
    }
    
    setIsOpen(true);
  };

  const handleOptionSelect = (optionValue: string | number) => {
    onChange(optionValue);
    setIsOpen(false);
    setSearchValue('');
  };

  const handleInputFocus = () => {
    setIsOpen(true);
    setSearchValue('');
  };

  const handleInputBlur = () => {
    // Small delay to allow option selection
    setTimeout(() => {
      setIsOpen(false);
      setSearchValue('');
    }, 200);
  };

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
    setSearchValue('');
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <label 
        htmlFor={id} 
        className="block text-sm font-medium text-gray-700 mb-2"
      >
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      
      <div className="relative">
        <input
          id={id}
          type="text"
          placeholder={searchPlaceholder || placeholder}
          value={searchValue || displayValue}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          disabled={disabled}
          className={`w-full px-3 py-2 pr-8 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed ${
            error ? 'border-red-300' : 'border-gray-300'
          }`}
        />
        
        <button
          type="button"
          onClick={toggleDropdown}
          disabled={disabled}
          className="absolute inset-y-0 right-0 flex items-center px-2 text-gray-400 hover:text-gray-600 disabled:cursor-not-allowed"
        >
          <ExpandMoreIcon className="w-4 h-4" />
        </button>
        
        {isOpen && !disabled && (
          <div className="absolute z-[9999] w-full mt-1 bg-white border border-gray-300 rounded-md shadow-xl max-h-60 overflow-auto">
            {allowClear && (
              <button
                type="button"
                onClick={() => handleOptionSelect('')}
                className="w-full px-3 py-2 text-left hover:bg-blue-50 hover:text-blue-700 focus:bg-blue-50 focus:text-blue-700 focus:outline-none border-b border-gray-100"
              >
                {clearText}
              </button>
            )}
            
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleOptionSelect(option.value)}
                  className="w-full px-3 py-2 text-left hover:bg-blue-50 hover:text-blue-700 focus:bg-blue-50 focus:text-blue-700 focus:outline-none"
                >
                  {option.label}
                </button>
              ))
            ) : (
              <div className="px-3 py-2 text-gray-500 text-sm">
                No options found
              </div>
            )}
          </div>
        )}
      </div>
      
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};

export default SearchableDropdown;
