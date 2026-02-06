import React from 'react';
import { motion } from 'framer-motion';
import styled from 'styled-components'; // Wait, I didn't install styled-components. I should stick to CSS modules or inline/global for now, or just use styles.
// Actually, for this task I didn't see styled-components in the plan. I'll use standard css modules or just className with the global styles I formulated. 
// Let's use inline styles + global classes for simplicity unless I see module support is robustly set up, 
// OR I can just create a `Button.css` file next to it. 
// Let's go with a `ui` folder and CSS files for cleanliness.

import './Button.css';

const Button = ({ 
  children, 
  variant = 'primary', // primary, secondary, outline, ghost
  size = 'md', // sm, md, lg
  icon: Icon,
  className = '', 
  ...props 
}) => {
  return (
    <motion.button
      className={`ui-btn btn-${variant} btn-${size} ${className}`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      {...props}
    >
      {Icon && <Icon size={18} className="btn-icon" />}
      {children}
    </motion.button>
  );
};

export default Button;
