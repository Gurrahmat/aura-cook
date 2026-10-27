import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useKitchen } from '../context/KitchenContext';
import { selectPantryCount } from '../store/pantrySlice';
import { Utensils, Home, BookOpen, Flame, Box, Timer } from 'lucide-react';

export const Navbar = () => {
  const { timers, setIsTimerDrawerOpen } = useKitchen();
  const pantryCount = useSelector(selectPantryCount);

  return (
    <nav className="navbar navbar-expand-lg navbar-auracook">
      <div className="container-fluid">
        <Link 
          className="navbar-brand-auracook" 
          to="/"
        >
          <Utensils className="me-2" /> AuraCook
        </Link>

        <div className="collapse navbar-collapse show" id="navbarContent">
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-1">
            <li className="nav-item">
              <NavLink 
                to="/"
                end
                className={({ isActive }) => `nav-link-auracook ${isActive ? 'active' : ''}`}
              >
                <Home size={18} /> Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink 
                to="/recipes"
                className={({ isActive }) => `nav-link-auracook ${isActive ? 'active' : ''}`}
              >
                <BookOpen size={18} /> Recipes
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink 
                to="/cooking"
                className={({ isActive }) => `nav-link-auracook ${isActive ? 'active' : ''}`}
              >
                <Flame size={18} /> Cooking Mode
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink 
                to="/pantry"
                className={({ isActive }) => `nav-link-auracook ${isActive ? 'active' : ''}`}
              >
                <Box size={18} /> Pantry
                <span className="badge rounded-pill bg-light text-dark ms-1" style={{ fontSize: '0.72rem' }}>
                  {pantryCount}
                </span>
              </NavLink>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-3">
            <button 
              className="btn btn-auracook-secondary btn-toggle-timer position-relative"
              onClick={() => setIsTimerDrawerOpen(true)}
            >
              <Timer size={18} className="me-1" /> Timers
              <span className="badge-timer-count ms-2">{timers.length}</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

