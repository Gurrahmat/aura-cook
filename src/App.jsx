import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { KitchenProvider } from './context/KitchenContext';
import { Navbar } from './components/Navbar';
import { MultiTimerDrawer } from './components/MultiTimerDrawer';
import { ToastContainer } from './components/ToastContainer';
import { HomePage } from './pages/HomePage';
import { RecipesPage } from './pages/RecipesPage';
import { CookingPage } from './pages/CookingPage';
import { PantryPage } from './pages/PantryPage';

const AppContent = () => {
  return (
    <div className="app-layout">
      <Navbar />
      
      <main className="py-3">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/recipes" element={<RecipesPage />} />
          <Route path="/cooking" element={<CookingPage />} />
          <Route path="/cooking/:recipeId" element={<CookingPage />} />
          <Route path="/pantry" element={<PantryPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <MultiTimerDrawer />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <KitchenProvider>
      <AppContent />
    </KitchenProvider>
  );
}
