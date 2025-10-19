import React, { useRef, useEffect, useState } from 'react';

const ZTransformDemo: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [coefficientA, setCoefficientA] = useState(0.5);

  const isStable = Math.abs(coefficientA) < 1;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const centerX = w / 2;
    const centerY = h / 2;
    const radius = Math.min(w, h) * 0.4;

    // Clear canvas
    ctx.clearRect(0, 0, w, h);

    // Draw axes
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(w, centerY);
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, h);
    ctx.stroke();

    // Draw Unit Circle
    ctx.beginPath();
    ctx.strokeStyle = '#64748b'; // slate-500
    ctx.lineWidth = 2;
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.stroke();

    // Draw Pole
    const poleX = centerX + coefficientA * radius;
    const poleY = centerY;
    
    ctx.beginPath();
    ctx.strokeStyle = isStable ? '#34d399' : '#f87171'; // green-400 or red-400
    ctx.lineWidth = 4;
    const crossSize = 8;
    ctx.moveTo(poleX - crossSize, poleY - crossSize);
    ctx.lineTo(poleX + crossSize, poleY + crossSize);
    ctx.moveTo(poleX + crossSize, poleY - crossSize);
    ctx.lineTo(poleX - crossSize, poleY + crossSize);
    ctx.stroke();


  }, [coefficientA, isStable]);

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 max-w-4xl mx-auto">
      <h3 className="text-xl font-bold text-white mb-2 text-center">Interactive Stability Analysis</h3>
      <p className="text-slate-400 text-center mb-4">
        For a simple filter <code className="bg-slate-700 text-white px-1 rounded">y[n] = x[n] + a*y[n-1]</code>, stability depends on the coefficient 'a'. If the 'pole' (position 'a' on the graph) is inside the unit circle, the system is stable.
      </p>

      <div className="flex flex-col md:flex-row items-center gap-6">
        <div className="w-full md:w-1/2 bg-slate-900 rounded-lg border border-slate-700 p-2">
          <canvas ref={canvasRef} width="300" height="300" className="w-full"></canvas>
        </div>
        <div className="w-full md:w-1/2 flex flex-col items-center">
            <div className={`px-8 py-4 rounded-lg text-3xl font-bold transition-all ${
                isStable ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
            }`}>
                {isStable ? 'STABLE' : 'UNSTABLE'}
            </div>
            <div className="w-full max-w-xs mt-6">
                <label className="text-sm text-slate-400 mb-1 block text-center">Coefficient 'a': <span className="font-bold text-white">{coefficientA.toFixed(2)}</span></label>
                <input 
                    type="range" 
                    min="-1.5" 
                    max="1.5" 
                    step="0.01" 
                    value={coefficientA} 
                    onChange={(e) => setCoefficientA(parseFloat(e.target.value))} 
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                />
                 <div className="flex justify-between text-xs text-slate-500 mt-1">
                    <span>-1.5</span>
                    <span>0.0</span>
                    <span>1.5</span>
                </div>
            </div>
            <p className="text-xs text-slate-500 mt-4 text-center">If the output grows infinitely for a finite input, the system is unstable.</p>
        </div>
      </div>
    </div>
  );
};

export default ZTransformDemo;
