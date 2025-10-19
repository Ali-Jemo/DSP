
import React from 'react';
import { ArrowRightIcon } from './icons';

const PipelineDiagram: React.FC = () => {
  return (
    <section>
      <h2 className="text-3xl font-bold text-center text-white mb-2">The Image Processing Pipeline</h2>
      <p className="text-center text-slate-400 mb-8 max-w-2xl mx-auto">DSP is often the crucial first step before an image is fed into an AI model for deeper understanding.</p>

      <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-0">
        <PipelineStage
          title="DSP: Clean & Prepare Image"
          description="Filters noise, enhances edges, corrects colors, and prepares a clean signal."
          color="cyan"
        />
        <div className="text-slate-500 mx-4 my-4 md:my-0">
            <ArrowRightIcon className="w-12 h-12 rotate-90 md:rotate-0" />
        </div>
        <PipelineStage
          title="AI: Understand & Decide"
          description="Recognizes objects, classifies scenes, and makes decisions based on the processed image."
          color="indigo"
        />
      </div>
    </section>
  );
};

interface PipelineStageProps {
    title: string;
    description: string;
    color: 'cyan' | 'indigo';
}

const PipelineStage: React.FC<PipelineStageProps> = ({ title, description, color }) => {
    const colorClasses = {
        cyan: {
            bg: 'bg-cyan-900/30',
            border: 'border-cyan-500/50',
            text: 'text-cyan-400',
        },
        indigo: {
            bg: 'bg-indigo-900/30',
            border: 'border-indigo-500/50',
            text: 'text-indigo-400',
        }
    }
    const classes = colorClasses[color];

    return (
        <div className={`p-6 rounded-lg border ${classes.border} ${classes.bg} max-w-sm w-full text-center backdrop-blur-sm`}>
            <h3 className={`text-xl font-bold ${classes.text} mb-2`}>{title}</h3>
            <p className="text-slate-400 text-sm">{description}</p>
        </div>
    )
}

export default PipelineDiagram;
