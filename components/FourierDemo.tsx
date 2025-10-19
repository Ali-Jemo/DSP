import React, { useRef, useEffect, useState } from 'react';

const FourierDemo: React.FC = () => {
  const timeCanvasRef = useRef<HTMLCanvasElement>(null);
  const freqCanvasRef = useRef<HTMLCanvasElement>(null);

  const [freq1, setFreq1] = useState(2);
  const [amp1, setAmp1] = useState(0.3);
  const [freq2, setFreq2] = useState(5);
  const [amp2, setAmp2] = useState(0.2);

  useEffect(() => {
    const timeCanvas = timeCanvasRef.current;
    const freqCanvas = freqCanvasRef.current;
    if (!timeCanvas || !freqCanvas) return;

    const timeCtx = timeCanvas.getContext('2d');
    const freqCtx = freqCanvas.getContext('2d');
    if (!timeCtx || !freqCtx) return;
    
    const w = timeCanvas.width;
    const h = timeCanvas.height;
    const centerY = h / 2;
    const numPoints = w; // one point per pixel

    // Clear canvases
    timeCtx.clearRect(0, 0, w, h);
    freqCtx.clearRect(0, 0, w, h);

    // Draw grid lines
    timeCtx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    timeCtx.lineWidth = 1;
    timeCtx.beginPath();
    timeCtx.moveTo(0, centerY);
    timeCtx.lineTo(w, centerY);
    timeCtx.stroke();
    
    freqCtx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    freqCtx.lineWidth = 1;
    freqCtx.beginPath();
    freqCtx.moveTo(0, h-1);
    freqCtx.lineTo(w, h-1);
    freqCtx.stroke();


    // Draw Time Domain Signal
    timeCtx.beginPath();
    timeCtx.strokeStyle = '#22d3ee'; // cyan-400
    timeCtx.lineWidth = 2;
    timeCtx.moveTo(0, centerY);

    for (let i = 0; i < numPoints; i++) {
        const t = i / numPoints; // time from 0 to 1
        const y1 = amp1 * Math.sin(2 * Math.PI * freq1 * t);
        const y2 = amp2 * Math.sin(2 * Math.PI * freq2 * t);
        const y = y1 + y2;
        timeCtx.lineTo(i, centerY - y * (h / 2));
    }
    timeCtx.stroke();

    // Draw Frequency Domain Signal
    const maxFreq = 15;
    const drawBar = (freq: number, amp: number, color: string) => {
        if (amp > 0) {
            const x = (freq / maxFreq) * w;
            const barHeight = amp * h;
            freqCtx.fillStyle = color;
            freqCtx.fillRect(x - 2, h - barHeight, 4, barHeight);
        }
    };
    
    drawBar(freq1, amp1, '#a78bfa'); // violet-400
    drawBar(freq2, amp2, '#f472b6'); // pink-400


  }, [freq1, amp1, freq2, amp2]);

  const Slider: React.FC<{label: string, value: number, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, min: number, max: number, step: number}> = 
  ({label, value, onChange, min, max, step}) => (
    <div className="flex flex-col flex-1 min-w-[150px]">
        <label className="text-sm text-slate-400 mb-1">{label}: <span className="font-bold text-white">{value.toFixed(2)}</span></label>
        <input type="range" min={min} max={max} step={step} value={value} onChange={onChange} className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer" />
    </div>
  )

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 max-w-4xl mx-auto">
      <h3 className="text-xl font-bold text-white mb-2 text-center">Interactive Visualization</h3>
      <p className="text-slate-400 text-center mb-4">Adjust the frequencies and amplitudes to see how the time and frequency domains are related.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
            <h4 className="font-semibold text-center text-slate-300 mb-2">Time Domain Signal</h4>
            <div className="bg-slate-900 rounded-lg border border-slate-700">
                <canvas ref={timeCanvasRef} width="400" height="200" className="w-full"></canvas>
            </div>
        </div>
        <div>
            <h4 className="font-semibold text-center text-slate-300 mb-2">Frequency Domain Signal</h4>
            <div className="bg-slate-900 rounded-lg border border-slate-700">
                <canvas ref={freqCanvasRef} width="400" height="200" className="w-full"></canvas>
            </div>
        </div>
      </div>
      
      <div className="bg-slate-900/50 rounded-lg border border-slate-700 p-4">
        <div className="flex flex-wrap gap-4 justify-center">
            <Slider label="Freq 1" value={freq1} onChange={(e) => setFreq1(parseFloat(e.target.value))} min={0} max={15} step={0.1} />
            <Slider label="Amp 1" value={amp1} onChange={(e) => setAmp1(parseFloat(e.target.value))} min={0} max={0.5} step={0.01} />
            <Slider label="Freq 2" value={freq2} onChange={(e) => setFreq2(parseFloat(e.target.value))} min={0} max={15} step={0.1} />
            <Slider label="Amp 2" value={amp2} onChange={(e) => setAmp2(parseFloat(e.target.value))} min={0} max={0.5} step={0.01} />
        </div>
      </div>
    </div>
  );
};

export default FourierDemo;
