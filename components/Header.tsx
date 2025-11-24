import React from 'react';
import { LogoIcon } from './IconComponents';

const Header: React.FC = () => {
  return (
    <header className="bg-slate-900/50 backdrop-blur-xl shadow-lg sticky top-0 z-10 border-b border-slate-200/20">
      <div className="container mx-auto px-4 md:px-8 py-5 flex flex-col items-center text-center">
        <LogoIcon className="h-9 w-9 text-blue-500 mb-1" />
        <h1 className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">
          Bittencort compara
        </h1>
        <p className="text-sm text-slate-300 font-medium mt-1">Sua economia colaborativa</p>
      </div>
    </header>
  );
};

export default Header;