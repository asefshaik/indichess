import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import {
  Gamepad2,
  Puzzle,
  GraduationCap,
  Settings,
  Moon,
  Sun,
  Sword,
  LogOut,
  Menu
} from 'lucide-react';
import "./component-styles/SideNav.css";

const Sidebar = ({ theme, toggleTheme, onOpenProfile }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { label: 'Play', icon: Gamepad2, path: '/home' },
    { label: 'Puzzles', icon: Puzzle, action: () => alert("Puzzles coming soon!") },
    { label: 'Learn', icon: GraduationCap, action: () => alert("Learning modules coming soon for YOU!") },
  ];

  const handleNavigation = (item) => {
    if (item.path) {
      navigate(item.path);
    } else if (item.action) {
      item.action();
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post(
        "http://localhost:8083/auth/logout",
        {},
        { withCredentials: true }
      );
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
      navigate("/");
    }
  };

  return (
    <motion.div
      className={`modern-sidebar ${collapsed ? 'collapsed' : ''}`}
      animate={{ width: collapsed ? 80 : 260 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <div className="sidebar-header">
        <div className="logo-area" onClick={() => navigate("/home")}>
          <Sword className="logo-icon" size={32} color="var(--accent-primary)" />
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="brand-text"
            >
              IndiChess
            </motion.span>
          )}
        </div>
        <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>
          <Menu size={20} />
        </button>
      </div>

      <div className="sidebar-menu">
        {menuItems.map((item, index) => {
          const isActive = location.pathname === item.path;
          return (
            <div
              key={index}
              className={`menu-item-row ${isActive ? 'active' : ''}`}
              onClick={() => handleNavigation(item)}
            >
              <item.icon className="menu-icon" size={22} />
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  {item.label}
                </motion.span>
              )}
              {isActive && !collapsed && <motion.div layoutId="active-pill" className="active-indicator" />}
            </div>
          );
        })}
      </div>

      <div className="sidebar-footer">
        <div className="menu-item-row" onClick={toggleTheme}>
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          {!collapsed && <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>}
        </div>
        <div className="menu-item-row" onClick={onOpenProfile}>
          <Settings size={20} />
          {!collapsed && <span>Settings</span>}
        </div>
        <div className="menu-item-row" onClick={handleLogout} style={{ color: '#ff4d4d' }}>
          <LogOut size={20} />
          {!collapsed && <span>Logout</span>}
        </div>
      </div>
    </motion.div>
  );
};

export default Sidebar;
