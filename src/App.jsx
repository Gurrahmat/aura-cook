import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { KitchenProvider } from './context/KitchenContext';
import { Navbar } from './components/Navbar';
import { MultiTimerDrawer } from './components/MultiTimerDrawer';
import { ToastContainer } from './components/ToastContainer';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const RecipesPage = lazy(() => import('./pages/RecipesPage').then((m) => ({ default: m.RecipesPage })));
const RecipeDetailPage = lazy(() => import('./pages/RecipeDetailPage').then((m) => ({ default: m.RecipeDetailPage })));
const CookingPage = lazy(() => import('./pages/CookingPage').then((m) => ({ default: m.CookingPage })));
const PantryPage = lazy(() => import('./pages/PantryPage').then((m) => ({ default: m.PantryPage })));

const PageLoader = () => (
  <div className="container py-5 text-center" role="status" aria-live="polite">
    <div className="spinner-border text-terracotta mb-2" />
    <p className="text-muted small mb-0">Loading kitchen view...</p>
  </div>
);

const AppContent = () => {
  return (
    <div className="app-layout">
      <Navbar />

      <main className="py-3">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/recipes">
              <Route index element={<RecipesPage />} />
              <Route path=":recipeId" element={<RecipeDetailPage />} />
            </Route>
            <Route path="/cooking">
              <Route index element={<CookingPage />} />
              <Route path=":recipeId" element={<CookingPage />} />
            </Route>
            <Route path="/pantry" element={<PantryPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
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
