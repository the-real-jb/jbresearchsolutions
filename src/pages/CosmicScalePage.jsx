import React from 'react';
import { Helmet } from 'react-helmet';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import CosmicScaleWidget from '@/components/CosmicScaleWidget';
import { Button } from '@/components/ui/button';

const CosmicScalePage = () => {
  return (
    <div className="min-h-screen bg-black flex flex-col">
      <Helmet>
        <title>Cosmic Scale | JB Research Solutions</title>
        <meta
          name="description"
          content="Explore the scale of the universe, from protons to the observable universe, in our interactive 3D cosmic scale experience."
        />
      </Helmet>

      {/* Navigation Header */}
      <div className="absolute top-0 left-0 right-0 z-50 p-6 flex justify-between items-center pointer-events-none">
        <div className="pointer-events-auto">
          <Link to="/">
            <Button variant="ghost" className="text-white hover:bg-white/10 group">
              <ArrowLeft className="mr-2 w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to Home
            </Button>
          </Link>
        </div>
        <div className="text-white/30 font-mono text-xs tracking-widest uppercase hidden md:block">
          Interactive Cosmic Scale Explorer
        </div>
      </div>

      {/* Full Screen Widget Container */}
      <div className="flex-grow relative">
        <CosmicScaleWidget />
      </div>
    </div>
  );
};

export default CosmicScalePage;
