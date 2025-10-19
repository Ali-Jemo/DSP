
import React from 'react';

const functions = [
  {
    name: '1. Noise Reduction',
    description: 'Removing random noise or artifacts from an image.',
    examples: 'Cleaning images from security cameras in the dark.',
  },
  {
    name: '2. Edge Detection & Enhancement',
    description: 'Highlighting the boundaries of objects within an image.',
    examples: 'Detecting face outlines or objects for Computer Vision.',
  },
  {
    name: '3. Image Compression',
    description: 'Reducing the file size of an image without significant quality loss.',
    examples: 'JPEG & HEIF algorithms based on DCT (Discrete Cosine Transform).',
  },
  {
    name: '4. Image Filtering',
    description: 'Applying filters to enhance brightness, contrast, or colors.',
    examples: 'Adjusting lighting and sharpness in smartphone photos.',
  },
  {
    name: '5. Pre-processing for AI',
    description: 'Preparing an image to extract features for object recognition.',
    examples: 'Face, vehicle, and character detection systems.',
  },
  {
    name: '6. Medical Imaging',
    description: 'Enhancing medical images like MRI or X-rays for better analysis.',
    examples: 'Increasing resolution and contrast before medical diagnosis.',
  },
];

const DspFunctionsTable: React.FC = () => {
  return (
    <section className="mb-16">
      <h2 className="text-3xl font-bold text-center text-white mb-2">Core DSP Functions in Image Analysis</h2>
      <p className="text-center text-slate-400 mb-8 max-w-2xl mx-auto">An image is a 2D signal. All the tools we use in DSP—like transforms, filters, and denoising—are fundamental to image processing.</p>
      
      <div className="overflow-x-auto bg-slate-800/50 border border-slate-700 rounded-lg">
        <table className="min-w-full divide-y divide-slate-700">
          <thead className="bg-slate-800">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">DSP Function</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Description</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Application Examples</th>
            </tr>
          </thead>
          <tbody className="bg-slate-900/50 divide-y divide-slate-700">
            {functions.map((func) => (
              <tr key={func.name}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-cyan-400">{func.name}</td>
                <td className="px-6 py-4 whitespace-normal text-sm text-slate-300">{func.description}</td>
                <td className="px-6 py-4 whitespace-normal text-sm text-slate-400">{func.examples}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default DspFunctionsTable;
