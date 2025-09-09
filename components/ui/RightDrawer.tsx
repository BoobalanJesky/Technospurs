import React, { useState, useEffect } from 'react';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: any;
}

const RightDrawer = ({ isOpen, onClose, title, children }: DrawerProps) => {
  const [animationState, setAnimationState] = useState('exited');
  const [hasBeenOpened, setHasBeenOpened] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [touchStartX, setTouchStartX] = useState(0);
  const [touchCurrentX, setTouchCurrentX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Check if we're in mobile view
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 770);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setHasBeenOpened(true);
      setAnimationState('entering');
      // Small delay to trigger the animation
      const timer = setTimeout(() => {
        setAnimationState('entered');
      }, 10);
      return () => clearTimeout(timer);
    } else {
      setAnimationState('exiting');
      const timer = setTimeout(() => {
        setAnimationState('exited');
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleOverlayClick = (e: any) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  const handleClose = () => {
    setAnimationState('exiting');
    // Delay the onClose callback to allow animation to complete
    setTimeout(() => {
      onClose();
    }, 300);
  };

  const handleEscapeKey = (e: any) => {
    if (e.key === 'Escape') {
      handleClose();
    }
  };

  // Touch handlers for mobile swipe-to-close
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!isMobile) return;
    setTouchStartX(e.touches[0].clientY); // Use clientY for vertical swipe
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isMobile || !isDragging) return;
    setTouchCurrentX(e.touches[0].clientY); // Use clientY for vertical swipe
  };

  const handleTouchEnd = () => {
    if (!isMobile || !isDragging) return;
    
    const swipeDistance = touchCurrentX - touchStartX; // Positive = swipe down
    const swipeThreshold = 100; // Minimum swipe distance to close
    
    if (swipeDistance > swipeThreshold) {
      handleClose();
    }
    
    setIsDragging(false);
    setTouchStartX(0);
    setTouchCurrentX(0);
  };

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscapeKey);
      // Prevent body scroll when drawer is open
      document.body.style.overflow = 'hidden';
    } else {
      document.removeEventListener('keydown', handleEscapeKey);
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen && animationState === 'exited' && hasBeenOpened) {
    return null;
  }

  // Don't render anything if it has never been opened and is not open
  if (!isOpen && !hasBeenOpened) {
    return null;
  }

  return (
    <div 
      className={`drawer-overlay ${isMobile ? 'mobile-drawer-overlay' : ''} ${animationState}`}
      onClick={handleOverlayClick}
    >
      <div 
        className={`drawer-content ${isMobile ? 'mobile-drawer-content' : ''} ${animationState}`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={isMobile && isDragging ? {
          transform: `translateY(${Math.max(0, touchCurrentX - touchStartX)}px)`
        } : undefined}
      >
        <div className="drawer-header">
          <h2 className={`text-xl font-semibold text-gray-900 ${isMobile ? 'text-lg mt-2' : ''}`}>
            {title}
          </h2>
          <button
            onClick={handleClose}
            className={`text-gray-400 hover:text-gray-600 transition-all duration-200 p-2 hover:bg-gray-100 rounded-lg group ${isMobile ? 'absolute top-4 right-4' : ''}`}
            aria-label="Close drawer"
          >
            <svg 
              className={`${isMobile ? 'w-5 h-5' : 'w-6 h-6'} group-hover:scale-110 transition-transform duration-200`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="drawer-body">
          {children}
        </div>
      </div>
    </div>
  );
};

export default RightDrawer;
