'use client';

import React from 'react';

interface LogoProps {
  collapsed?: boolean;
  className?: string;
}

const Logo = ({ collapsed = false, className = "" }: LogoProps) => {
  return (
    <div className={`logo-component ${className}`}>
      <div className="logo-icon">
        <img 
          src={collapsed 
            ? "https://media.licdn.com/dms/image/v2/C510BAQEDu8FolYZSCQ/company-logo_200_200/company-logo_200_200/0/1630574996638?e=2147483647&v=beta&t=dAVqPASYnZMZ2CbdaJKESx23eCKuW9sBWFg1D8pbR6k"
            : "https://technospurs.com/img/logo.svg"
          }
          alt="TechnoSpurs Logo"
          style={{
            width: collapsed ? '32px' : '90%',
            height: collapsed ? '32px' : 'auto',
            maxHeight: collapsed ? '32px' : '48px',
            objectFit: 'contain',
            transition: 'all 0.3s ease'
          }}
        />
      </div>
      
    
    </div>
  );
};

export default Logo;
