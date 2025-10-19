import React from 'react';
import EquationDemo from './EquationDemo';
import FourierDemo from './FourierDemo';
import ZTransformDemo from './ZTransformDemo';
import { AudioIcon, GameIcon, AIIcon, NoiseReductionIcon, ChartBarIcon, ShieldCheckIcon } from './icons';

interface EquationCardProps {
    equation: string;
    icon: React.ElementType;
    title: string;
}

const EquationCard: React.FC<EquationCardProps> = ({ equation, icon: Icon, title }) => (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 mb-8 flex flex-col md:flex-row items-center gap-6">
        <div className="flex-shrink-0 text-cyan-400">
            <Icon className="w-12 h-12" />
        </div>
        <div>
            <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
            <p className="text-2xl font-mono text-cyan-400 tracking-wider">{equation}</p>
        </div>
    </div>
);

interface ApplicationCardProps {
    icon: React.ElementType;
    domain: string;
    task: string;
    description: string;
    color: string;
}

const ApplicationCard: React.FC<ApplicationCardProps> = ({ icon: Icon, domain, task, description, color }) => (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 flex flex-col items-center text-center h-full">
        <div className={`p-3 bg-slate-700/50 rounded-lg ${color} mb-4`}>
            <Icon className="w-8 h-8"/>
        </div>
        <h4 className="text-xl font-bold text-white">{domain}</h4>
        <p className={`font-semibold ${color} mb-2`}>{task}</p>
        <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
    </div>
);


const EquationExplorerLab: React.FC = () => {
  return (
    <div className="space-y-24">
      {/* Section 1: Difference Equation */}
      <section>
        <EquationCard 
            title="1. Difference Equation (Low-Pass Filter)"
            icon={NoiseReductionIcon}
            equation="y[n] = 0.5x[n] + 0.5x[n-1]"
        />
        <p className="text-slate-300 max-w-3xl mx-auto text-center mb-12">
            This equation defines a "Low-Pass Filter." Each new output (<code className="bg-slate-700 px-1 rounded text-white">y[n]</code>) is the average of the current input (<code className="bg-slate-700 px-1 rounded text-white">x[n]</code>) and the previous one (<code className="bg-slate-700 px-1 rounded text-white">x[n-1]</code>). This simple averaging process smooths out sudden jumps or "spikes" in a signal, reducing high-frequency noise.
        </p>
        <h4 className="text-2xl font-bold text-center text-white mb-8">Real-World Applications</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <ApplicationCard icon={AudioIcon} domain="Voice Smoothing" task="Calls & AI Assistants" description="Used in Siri, Google Assistant, Discord, and Zoom to mix each audio sample with the previous one, reducing sharp noises and making voices clearer and more stable." color="text-green-400" />
            <ApplicationCard icon={GameIcon} domain="Gaming" task="Motion Prediction" description="Prevents jerky character movement in games like FIFA or Call of Duty by predicting the next position based on current and previous data, smoothing out network lag." color="text-blue-400" />
            <ApplicationCard icon={AIIcon} domain="AI Feature Extraction" task="Voice Recognition" description="Linear Predictive Coding (LPC) uses this principle to predict the next audio sample, helping AI clearly distinguish between different sounds and words." color="text-purple-400" />
        </div>
        <EquationDemo />
      </section>

      {/* Section 2: Fourier Transform */}
      <section>
        <EquationCard 
            title="2. Fourier Transform"
            icon={ChartBarIcon}
            equation="X(f) = ∫ x(t) e^(-j2πft) dt"
        />
        <p className="text-slate-300 max-w-3xl mx-auto text-center mb-12">
            The Fourier Transform is a powerful mathematical tool that converts a signal from its time-domain representation (how it changes over time) into the frequency-domain (which frequencies are present in the signal). This allows us to analyze, filter, and manipulate the core components of a signal.
        </p>
         <h4 className="text-2xl font-bold text-center text-white mb-8">Real-World Applications</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
             <ApplicationCard icon={AudioIcon} domain="Audio Engineering" task="Music Analysis & EQs" description="Separates a song into its constituent frequencies, allowing engineers to isolate and adjust the bass, mid, and treble tones, or identify the notes played by an instrument." color="text-green-400" />
            <ApplicationCard icon={GameIcon} domain="Gaming" task="Realistic Audio DSP" description="Used to process in-game audio. For example, applying a low-pass filter (muffling high frequencies) to the sound of an explosion that happens outside a building." color="text-blue-400" />
            <ApplicationCard icon={AIIcon} domain="Image Processing" task="Compression & Enhancement" description="The 2D Fourier Transform is fundamental to image compression (like JPEG) and filtering, allowing for efficient noise removal and feature detection." color="text-purple-400" />
        </div>
        <FourierDemo />
      </section>

      {/* Section 3: Z-Transform */}
      <section>
        <EquationCard 
            title="3. Z-Transform"
            icon={ShieldCheckIcon}
            equation="X(z) = Σ x[n] z^(-n)"
        />
        <p className="text-slate-300 max-w-3xl mx-auto text-center mb-12">
            The Z-Transform converts a discrete-time signal (a sequence of numbers) into a complex frequency-domain representation. Its most critical application is in analyzing the <span className="font-bold text-white">stability</span> of a digital system or filter. Before implementing a filter in hardware, engineers use the Z-Transform to prove mathematically that it won't produce an uncontrolled, infinite output.
        </p>
         <h4 className="text-2xl font-bold text-center text-white mb-8">Real-World Applications</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <ApplicationCard icon={AudioIcon} domain="Hardware Design" task="Audio Filter Design" description="Engineers use it to design and validate digital filters for microphones and speakers, ensuring they are stable and won't create unwanted oscillations or feedback loops." color="text-green-400" />
            {/* FIX: Replaced inner double quotes with single quotes in the description prop to prevent a JSX parsing error. */}
            <ApplicationCard icon={GameIcon} domain="Control Systems" task="Physics Simulation" description="Ensures that the algorithms controlling in-game physics, like vehicle suspension or character animations, remain stable and don't 'blow up' under extreme conditions." color="text-blue-400" />
            <ApplicationCard icon={AIIcon} domain="AI & Robotics" task="Sensor Signal Processing" description="Used to design stable systems that process signals from multiple sensors (like in self-driving cars), guaranteeing reliable and predictable behavior." color="text-purple-400" />
        </div>
        <ZTransformDemo />
      </section>
    </div>
  );
};

export default EquationExplorerLab;
