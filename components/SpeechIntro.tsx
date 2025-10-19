import React from 'react';
import { NoiseReductionIcon, SpectralAnalysisIcon, PatternRecognitionIcon, ContextUnderstandingIcon } from './icons'; 

const introPoints = [
    {
        icon: NoiseReductionIcon,
        title: 'Noise Reduction',
        description: 'DSP algorithms remove background noise (traffic, fans, conversations) using advanced filtering techniques.',
        color: 'text-blue-400'
    },
    {
        icon: SpectralAnalysisIcon,
        title: 'Spectral Analysis',
        description: 'The audio signal is converted into a frequency spectrum using the Fourier Transform, revealing the unique acoustic characteristics of speech.',
        color: 'text-green-400'
    },
    {
        icon: PatternRecognitionIcon,
        title: 'Pattern Recognition',
        description: 'AI models compare the processed spectral patterns against thousands of stored examples to identify words and phrases.',
        color: 'text-purple-400'
    },
    {
        icon: ContextUnderstandingIcon,
        title: 'Context Understanding',
        description: 'Advanced DSP enables the system to distinguish between similar-sounding words based on context and linguistic patterns.',
        color: 'text-yellow-400'
    }
];

const SpeechIntro: React.FC = () => {
  return (
    <section className="mb-16">
      <h2 className="text-3xl font-bold text-center text-white mb-2">Speech Recognition & NLP</h2>
      <p className="text-center text-slate-400 mb-8 max-w-3xl mx-auto">Modern voice assistants like ”Hey Siri” or ”Ok Google” demonstrate the seamless integration of DSP and AI. Here's how it works.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {introPoints.map((point, index) => (
          <div key={index} className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 flex items-start gap-4 h-full">
            <div className={`flex-shrink-0 mt-1 p-3 bg-slate-700/50 rounded-lg ${point.color}`}>
                <point.icon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-1">{point.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{point.description}</p>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-8 bg-cyan-900/30 border border-cyan-500/50 rounded-lg p-6 text-center">
        <h3 className="text-xl font-bold text-cyan-400 mb-2">Critical Impact</h3>
        <p className="text-slate-300 max-w-2xl mx-auto">Without sophisticated DSP preprocessing, voice assistants would interpret random acoustic vibrations as speech, rendering them completely ineffective.</p>
      </div>
    </section>
  );
};

export default SpeechIntro;
