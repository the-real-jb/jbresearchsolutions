import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import HomePage from '@/pages/HomePage';
import BlogPage from '@/pages/BlogPage';
import BlogPostPage from '@/pages/BlogPostPage';
import { Toaster } from '@/components/ui/toaster';

// Lazy load the heavy Cosmic Scale page
const CosmicScalePage = lazy(() => import('@/pages/CosmicScalePage'));

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <Suspense fallback={
          <div className="min-h-screen bg-black flex items-center justify-center">
            <div className="w-12 h-12 rounded-full border-2 border-blue-400/30 border-t-blue-400 animate-spin" />
          </div>
        }>
          <Routes>
            <Route path="/cosmic-scale" element={<CosmicScalePage />} />
            <Route
              path="*"
              element={
                <>
                  <Header />
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/blog" element={<BlogPage />} />
                    <Route path="/blog/:slug" element={<BlogPostPage />} />
                    <Route path="*" element={<HomePage />} />
                  </Routes>
                  <Footer />
                </>
              }
            />
          </Routes>
        </Suspense>
        <Toaster />
      </div>
    </BrowserRouter>
  );
}

export default App;
