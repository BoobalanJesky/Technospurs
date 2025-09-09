'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

interface AppLayoutProps {
  children: React.ReactNode;
  pageTitle?: string;
  showSearch?: boolean;
}

const AppLayout = ({ 
  children, 
  pageTitle = "Customer Management", 
  showSearch = true 
}: AppLayoutProps) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Check if we're in mobile view
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 770;
      setIsMobile(mobile);
      // Auto-close mobile menu when switching to desktop
      if (!mobile) {
        setMobileMenuOpen(false);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleSidebarToggle = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const handleMobileMenuToggle = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleMobileOverlayClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <div className="app-layout">
      <Sidebar 
        isCollapsed={sidebarCollapsed}
        onToggle={handleSidebarToggle}
        isMobile={isMobile}
        mobileMenuOpen={mobileMenuOpen}
        onMobileOverlayClick={handleMobileOverlayClick}
      />
      
      <div className={`main-content ${
        isMobile 
          ? 'mobile-layout' 
          : sidebarCollapsed 
            ? 'sidebar-collapsed' 
            : 'sidebar-expanded'
      }`}>
        <Header 
          title={pageTitle}
          showSearch={showSearch}
          onMobileMenuToggle={handleMobileMenuToggle}
          showMobileMenu={mobileMenuOpen}
        />
        <main className="page-content">
          <div className="page-container">
            {children}
          </div>
        </main>
      </div>
      
      {/* Mobile overlay */}
      {isMobile && mobileMenuOpen && (
        <div 
          className="mobile-overlay"
          onClick={handleMobileOverlayClick}
        />
      )}
    </div>
  );
};

export default AppLayout;
