'use client';

import React from 'react';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import MenuIcon from '@mui/icons-material/Menu';

interface HeaderProps {
  title?: string;
  showSearch?: boolean;
  className?: string;
  onMobileMenuToggle?: () => void;
  showMobileMenu?: boolean;
}

const Header = ({ 
  className = "",
  onMobileMenuToggle,
  showMobileMenu = false
}: HeaderProps) => {
  return (
    <header className={`app-header ${className}`}>
      <div className="header-content">
        {/* Mobile Menu Button - only visible below 770px */}
        <div className="header-left">
          <button 
            className="mobile-menu-btn"
            onClick={onMobileMenuToggle}
            aria-label="Toggle mobile menu"
          >
            <MenuIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="header-right">
          <div className="header-actions">
            <div className="profile-section">
              <button className="profile-btn">
                <AccountCircleIcon className="w-8 h-8" />
                <div className="profile-info">
                  <span className="profile-name">Boobalan R </span>
                  <span className="profile-role">Administrator</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
