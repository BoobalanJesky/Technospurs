'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Logo from './Logo';
import PersonIcon from '@mui/icons-material/Person';
import DashboardIcon from '@mui/icons-material/Dashboard';
import InventoryIcon from '@mui/icons-material/Inventory';
import PeopleIcon from '@mui/icons-material/People';
import WorkIcon from '@mui/icons-material/Work';
import NotificationsIcon from '@mui/icons-material/Notifications';
import SettingsIcon from '@mui/icons-material/Settings';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  hasChildren?: boolean;
  children?: MenuItem[];
  isActive?: boolean;
}

interface SidebarProps {
  isCollapsed?: boolean;
  onToggle?: () => void;
  isMobile?: boolean;
  mobileMenuOpen?: boolean;
  onMobileOverlayClick?: () => void;
}

const Sidebar = ({ 
  isCollapsed: propIsCollapsed, 
  onToggle, 
  isMobile = false, 
  mobileMenuOpen = false, 
  onMobileOverlayClick 
}: SidebarProps) => {
  const [isCollapsed, setIsCollapsed] = useState(propIsCollapsed || false);
  const [isHovered, setIsHovered] = useState(false);
  const [currentPath, setCurrentPath] = useState('/');

  const menuItems: MenuItem[] = [
  
    {
      id: 'users',
      label: 'User',
      icon: <PeopleIcon className="w-5 h-5" />,
      path: '/',
      isActive: true
    },
  
  
  ];

  useEffect(() => {
    setCurrentPath(window.location.pathname);
  }, []);

  const handleToggle = () => {
    setIsCollapsed(!isCollapsed);
    onToggle?.();
  };

  const shouldExpand = isHovered || !isCollapsed;
  const isVisible = isMobile ? mobileMenuOpen : true;

  return (
    <div 
      className={`sidebar-container ${
        isMobile ? 'mobile-sidebar' : ''
      } ${
        isMobile 
          ? (mobileMenuOpen ? 'mobile-open' : 'mobile-closed') 
          : isCollapsed 
            ? 'collapsed' 
            : 'expanded'
      } ${isHovered ? 'hovered' : ''}`}
      onMouseEnter={() => !isMobile && setIsHovered(true)}
      onMouseLeave={() => !isMobile && setIsHovered(false)}
    >
      {/* Sidebar */}
      <div className="sidebar">
        {/* Header */}
        <div className="sidebar-header">
          <Logo collapsed={isCollapsed && !isHovered && !isMobile} />
          
          {/* Toggle button - hide on mobile, only show when expanded or hovered on desktop */}
          {!isMobile && shouldExpand && (
            <button 
              onClick={handleToggle}
              className="toggle-btn desktop-toggle"
              aria-label="Toggle sidebar"
            >
              <div className={`toggle-dot ${isCollapsed ? 'collapsed' : ''}`}></div>
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <ul className="nav-list">
            {menuItems.map((item) => (
              <li key={item.id} className="nav-item">
                <Link 
                  href={item.path}
                  className={`nav-link ${item.isActive ? 'active' : ''} ${currentPath === item.path ? 'current' : ''}`}
                >
                  <div className="nav-icon">
                    {item.icon}
                  </div>
                  {(shouldExpand || isMobile) && (
                    <>
                      <span className="nav-text">{item.label}</span>
                      {item.hasChildren && (
                        <ChevronRightIcon className="nav-chevron" />
                      )}
                    </>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      
      {/* Expand button for collapsed state - only on desktop */}
      {!isMobile && isCollapsed && !isHovered && (
        <button 
          onClick={handleToggle}
          className="expand-btn desktop-expand"
          aria-label="Expand sidebar"
        >
          <ChevronRightIcon className="expand-icon" />
        </button>
      )}
    </div>
  );
};

export default Sidebar;
