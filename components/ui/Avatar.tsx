import React from 'react';

interface AvatarProps {
  firstName: string;
  lastName: string;
  image?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Avatar = ({ 
  firstName, 
  lastName, 
  image, 
  size = 'md',
  className = '' 
}: AvatarProps) => {
  const sizeClasses = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg'
  };

  const getInitials = () => {
    const firstInitial = firstName?.charAt(0)?.toUpperCase() || '';
    const lastInitial = lastName?.charAt(0)?.toUpperCase() || '';
    return `${firstInitial}${lastInitial}`;
  };

  const getBackgroundColor = () => {
    const name = `${firstName}${lastName}`.toLowerCase();
    const colors = [
      'bg-gray-500',
    
    ];
    
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    return colors[Math.abs(hash) % colors.length];
  };

  if (image) {
    return (
      <div className={`${sizeClasses[size]} rounded-full overflow-hidden ${className}`}>
        <img
          src={image}
          alt={`${firstName} ${lastName}`}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      </div>
    );
  }

  return (
    <div 
      className={`
        ${sizeClasses[size]} 
        ${getBackgroundColor()} 
        rounded-full 
        flex 
        items-center 
        justify-center 
        text-white 
        font-semibold
        ${className}
      `}
    >
      {getInitials()}
    </div>
  );
};

export default Avatar;
