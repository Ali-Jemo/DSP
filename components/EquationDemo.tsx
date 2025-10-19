import React, { useRef, useEffect, useState, useCallback } from 'react';
import { SparklesIcon } from './icons';

const EquationDemo: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [signal, setSignal] = useState<number[]>([]);
  const [filteredSignal, setFilteredSignal] = useState<number[]>([]);
  
  const generateSignal = useCallback(() => {
    const dataPoints = 100;
    const newSignal = new Array(dataPoints).fill(0).map(() => Math.random() > 0.9 ? Math.random() * 0.8 + 0.1 : Math.random() * 0.2 + 0.4);
    setSignal(newSignal);
  }, []);

  const filterSignal = useCallback(() => {
    if (signal.length === 0) return;
    const newFilteredSignal = [signal[0]]; // First element remains the same
    for (let i = 1; i < signal.length; i++) {
        const x_n = signal[i];
        const x_n_minus_1 = signal[i - 1];
        const y_n = 0.5 * x_n + 0.5 * x_n_minus_1;
        newFilteredSignal.push(y_n);
    }
    setFilteredSignal(newFilteredSignal);
  }, [signal]);

  useEffect(() => {
    generateSignal();
  }, [generateSignal]);

  useEffect(() => {
    filterSignal();
  }, [filterSignal]);

  useEffect(() => {
    if (!canvasRef.current || signal.length === 0 || filteredSignal.length === 0) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const width = canvas.width;
    const height = canvas.height;
    const stepX = width / (signal.length - 1);

    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Draw grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    for(let i = 0; i < 5; i++) {
        const y = (height / 4) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    }


    // Draw Original Signal
    ctx.beginPath();
    ctx.strokeStyle = '#22d3ee'; // cyan-400
    ctx.lineWidth = 2;
    ctx.moveTo(0, height - signal[0] * height);
    for (let i = 1; i < signal.length; i++) {
        ctx.lineTo(i * stepX, height - signal[i] * height);
    }
    ctx.stroke();

    // Draw Filtered Signal
    ctx.beginPath();
    ctx.strokeStyle = '#a78bfa'; // violet-400
    ctx.lineWidth = 3;
    ctx.moveTo(0, height - filteredSignal[0] * height);
    for (let i = 1; i < filteredSignal.length; i++) {
        ctx.lineTo(i * stepX, height - filteredSignal[i] * height);
    }
    ctx.stroke();

  }, [signal, filteredSignal]);


  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 max-w-4xl mx-auto">
      <h3 className="text-xl font-bold text-white mb-2 text-center">Interactive Visualization</h3>
      <p className="text-slate-400 text-center mb-4">See the equation in action. The filter smooths the jagged input signal.</p>
      
      <div className="bg-slate-900 rounded-lg p-4 border border-slate-700 mb-4">
        <canvas ref={canvasRef} width="800" height="250" className="w-full"></canvas>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
                <div className="w-4 h-1 bg-cyan-400 rounded-full"></div>
                <span className="text-sm text-slate-300">Input Signal (x[n])</span>
            </div>
             <div className="flex items-center gap-2">
                <div className="w-4 h-1 bg-violet-400 rounded-full"></div>
                <span className="text-sm text-slate-300">Filtered Signal (y[n])</span>
            </div>
        </div>
        <button 
            onClick={generateSignal}
            className="inline-flex items-center gap-2 px-6 py-2 bg-cyan-600 text-white rounded-lg font-semibold hover:bg-cyan-500 transition-colors shadow-md w-full sm:w-auto"
        >
            <SparklesIcon className="w-5 h-5"/>
            Generate New Signal
        </button>
      </div>
    </div>
  );
};

export default EquationDemo;