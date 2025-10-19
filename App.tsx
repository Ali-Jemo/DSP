import React, { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import ImageLab from './components/ImageLab';
import SpeechLab from './components/SpeechLab';
import EquationExplorerLab from './components/EquationExplorerLab';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Image Lab');

  const renderContent = () => {
    switch (activeTab) {
      case 'Image Lab':
        return <ImageLab />;
      case 'Speech Lab':
        return <SpeechLab />;
      case 'Equation Explorer':
        return <EquationExplorerLab />;
      default:
        return <ImageLab />;
    }
  };

  return (
    <div className="bg-slate-900 min-h-screen text-slate-200 font-sans">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="container mx-auto px-4 py-8">
        {renderContent()}
      </main>
      <Footer />
    </div>
  );
};

export default App;
