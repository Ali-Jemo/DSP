import React from 'react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  const tabs = ['Image Lab', 'Speech Lab', 'Equation Explorer'];

  return (
    <header className="bg-slate-950/50 border-b border-slate-800 sticky top-0 z-20 backdrop-blur-sm">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <h1 className="text-2xl font-bold text-white">
            <span className="text-cyan-400">DSP</span> Playground
          </h1>
          <nav className="hidden md:flex items-center gap-2 bg-slate-800/70 p-1 rounded-lg border border-slate-700">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-colors duration-200 ${
                  activeTab === tab
                    ? 'bg-cyan-500 text-white'
                    : 'text-slate-300 hover:bg-slate-700'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
