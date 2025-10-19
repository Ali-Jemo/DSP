
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950/50 border-t border-slate-800 mt-16">
      <div className="container mx-auto px-4 py-6 text-center text-slate-500">
        <p>&copy; {new Date().getFullYear()} DSP Image Analysis Lab. A demonstration of core image processing concepts.</p>
      </div>
    </footer>
  );
};

export default Footer;
