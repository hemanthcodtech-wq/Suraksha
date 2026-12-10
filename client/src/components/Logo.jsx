import React from 'react';
import logoImg from '../assets/ologo.png';

export const Logo = ({ size = 'normal', inverted = false }) => {
  return (
    <div className={`logo-wrapper logo-${size} ${inverted ? 'logo-inverted' : ''}`}>
      <img 
        src={logoImg} 
        alt="Asset Verify Logo" 
        className="logo-img" 
      />
    </div>
  );
};

export default Logo;
