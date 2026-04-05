
import React from 'react';
import { AppView } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentView: AppView;
  setView: (view: AppView) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentView, setView }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <nav className="fixed top-0 left-0 w-full z-50 mix-blend-difference px-8 py-6 flex justify-between items-center pointer-events-none">
        <h1 
          className="text-2xl font-serif tracking-widest cursor-pointer pointer-events-auto"
          onClick={() => setView('public')}
        >
          RAYAAN KER
        </h1>
        <div className="flex gap-8 pointer-events-auto">
          <button 
            onClick={() => setView('public')}
            className={`text-xs uppercase tracking-widest transition-opacity hover:opacity-100 ${currentView === 'public' ? 'opacity-100' : 'opacity-60'}`}
          >
            Editorial
          </button>
          <button 
            onClick={() => setView('admin')}
            className={`text-xs uppercase tracking-widest transition-opacity hover:opacity-100 ${currentView === 'admin' ? 'opacity-100' : 'opacity-60'}`}
          >
            Manager
          </button>
        </div>
      </nav>
      <main className="flex-grow">
        {children}
      </main>
      <footer className="py-12 border-t border-white/5 bg-black flex flex-col items-center">
        <p className="text-[10px] uppercase tracking-[0.3em] opacity-30">© 2024 RAYAAN KER EDITORIAL. ALL RIGHTS RESERVED.</p>
      </footer>
    </div>
  );
};

export default Layout;
