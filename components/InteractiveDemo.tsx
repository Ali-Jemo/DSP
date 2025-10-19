import React, { useState, useRef, useEffect, useCallback } from 'react';
import { FilterType } from '../types';
import { applyFilter } from '../services/imageProcessor';
import { UploadIcon, SparklesIcon, ZoomInIcon } from './icons';

const InteractiveDemo: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterType>(FilterType.NONE);
  const [isLoading, setIsLoading] = useState(false);
  const [simpleModalImage, setSimpleModalImage] = useState<string | null>(null);
  const [isInteractiveModalOpen, setIsInteractiveModalOpen] = useState(false);
  const originalCanvasRef = useRef<HTMLCanvasElement>(null);
  const processedCanvasRef = useRef<HTMLCanvasElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setOriginalImage(e.target?.result as string);
        setActiveFilter(FilterType.NONE);
      };
      reader.readAsDataURL(event.target.files[0]);
    }
  };

  const processImage = useCallback(() => {
    if (!originalImage || !originalCanvasRef.current || !processedCanvasRef.current) return;
    
    setIsLoading(true);
    
    const originalCtx = originalCanvasRef.current.getContext('2d', { willReadFrequently: true });
    const processedCtx = processedCanvasRef.current.getContext('2d');
    if (!originalCtx || !processedCtx) return;

    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
        originalCanvasRef.current!.width = img.width;
        originalCanvasRef.current!.height = img.height;
        processedCanvasRef.current!.width = img.width;
        processedCanvasRef.current!.height = img.height;

        originalCtx.drawImage(img, 0, 0);

        if (activeFilter === FilterType.NONE) {
            processedCtx.drawImage(img, 0, 0);
            setProcessedImage(processedCanvasRef.current!.toDataURL());
            setIsLoading(false);
            return;
        }

        // Use a worker to avoid blocking the main thread for heavy computations
        const worker = new Worker(URL.createObjectURL(new Blob([`
            (${workerFunction.toString()})();
        `], { type: 'application/javascript' })));

        const imageData = originalCtx.getImageData(0, 0, img.width, img.height);

        worker.onmessage = (e) => {
            const newImageData = e.data;
            processedCtx.putImageData(newImageData, 0, 0);
            setProcessedImage(processedCanvasRef.current!.toDataURL());
            setIsLoading(false);
            worker.terminate();
        };

        worker.postMessage({ imageData, filter: activeFilter });
    };
    img.src = originalImage;
  }, [originalImage, activeFilter]);

  useEffect(() => {
    processImage();
  }, [processImage]);

  const FilterButton: React.FC<{ filter: FilterType }> = ({ filter }) => (
    <button
      onClick={() => setActiveFilter(filter)}
      className={`px-4 py-2 text-sm font-semibold rounded-md transition-all duration-200 ${
        activeFilter === filter
          ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/30'
          : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
      }`}
    >
      {filter}
    </button>
  );

  return (
    <section className="mb-16">
      <h2 className="text-3xl font-bold text-center text-white mb-2">Interactive DSP Demo</h2>
      <p className="text-center text-slate-400 mb-8 max-w-2xl mx-auto">Upload an image and apply different signal processing filters to see the results in real-time. This is where theory meets practice.</p>

      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
        <div className="flex flex-col items-center mb-6">
          <label htmlFor="image-upload" className="cursor-pointer inline-flex items-center gap-2 px-6 py-3 bg-cyan-600 text-white rounded-lg font-semibold hover:bg-cyan-500 transition-colors shadow-md">
            <UploadIcon className="w-5 h-5" />
            {originalImage ? 'Upload a Different Image' : 'Upload an Image'}
          </label>
          <input id="image-upload" type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          <p className="text-xs text-slate-500 mt-2">Your image stays in your browser. No data is sent to any server.</p>
        </div>

        {originalImage && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <ImageDisplay title="Original Image" src={originalImage} onClick={() => setSimpleModalImage(originalImage)}/>
              <ImageDisplay title="Processed Image" src={processedImage} isLoading={isLoading} filterName={activeFilter} onClick={() => setIsInteractiveModalOpen(true)}/>
            </div>

            <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><SparklesIcon className="w-6 h-6 text-cyan-400"/>Apply a DSP Filter</h3>
              <div className="flex flex-wrap gap-3">
                {Object.values(FilterType).map(filter => (
                  <FilterButton key={filter} filter={filter} />
                ))}
              </div>
            </div>
          </>
        )}
      </div>
      <canvas ref={originalCanvasRef} className="hidden"></canvas>
      <canvas ref={processedCanvasRef} className="hidden"></canvas>
      {simpleModalImage && <SimpleImageModal src={simpleModalImage} onClose={() => setSimpleModalImage(null)} />}
      {isInteractiveModalOpen && (
        <InteractiveImageModal 
            src={processedImage}
            onClose={() => setIsInteractiveModalOpen(false)}
            isLoading={isLoading}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
        />
      )}
    </section>
  );
};


const ImageDisplay: React.FC<{title: string, src: string | null, isLoading?: boolean, filterName?: string, onClick?: () => void}> = ({ title, src, isLoading, filterName, onClick }) => (
    <div className="bg-slate-900 rounded-lg overflow-hidden border border-slate-700">
        <h4 className="text-center py-2 bg-slate-800 font-semibold text-slate-300">{title}</h4>
        <div className="group aspect-w-16 aspect-h-9 bg-slate-950/50 flex items-center justify-center min-h-[300px] relative"
             onClick={src && !isLoading ? onClick : undefined}
        >
            {isLoading && (
                 <div className="absolute inset-0 bg-slate-900/80 flex flex-col items-center justify-center z-10 backdrop-blur-sm">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
                    <p className="mt-4 text-slate-300 font-semibold">Processing: {filterName}</p>
                 </div>
            )}
            {src ? (
                 <>
                    <img src={src} alt={title} className="object-contain max-h-full max-w-full transition-opacity group-hover:opacity-80" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                        <ZoomInIcon className="w-12 h-12 text-white" />
                    </div>
                </>
            ) : (
                <div className="text-slate-500">Image will appear here</div>
            )}
        </div>
    </div>
);

const SimpleImageModal: React.FC<{ src: string, onClose: () => void }> = ({ src, onClose }) => {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    return (
        <div 
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="relative max-w-4xl max-h-[90vh] bg-slate-900 rounded-lg shadow-2xl p-2"
                onClick={(e) => e.stopPropagation()}
            >
                <img src={src} alt="Enlarged view" className="object-contain w-full h-full max-h-[calc(90vh-1rem)]" />
                <button
                    onClick={onClose}
                    className="absolute -top-4 -right-4 bg-white rounded-full p-1.5 text-slate-800 hover:bg-slate-200 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white"
                    aria-label="Close image viewer"
                >
                    <svg xmlns="http://www.w.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    );
};

const InteractiveImageModal: React.FC<{
  src: string | null;
  onClose: () => void;
  isLoading: boolean;
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}> = ({ src, onClose, isLoading, activeFilter, onFilterChange }) => {
    
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    return (
        <div 
            className="fixed inset-0 bg-black/80 z-50 flex flex-col items-center justify-center p-4 backdrop-blur-sm animate-fade-in"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="relative w-full max-w-4xl h-[80vh] bg-slate-900 rounded-lg shadow-2xl p-2 flex items-center justify-center"
                onClick={(e) => e.stopPropagation()}
            >
                {isLoading && (
                     <div className="absolute inset-0 bg-slate-900/80 flex flex-col items-center justify-center z-20 backdrop-blur-sm">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
                        <p className="mt-4 text-slate-300 font-semibold">Processing: {activeFilter}</p>
                     </div>
                )}
                {src && <img src={src} alt="Enlarged processed view" className="object-contain w-full h-full" />}
                <button
                    onClick={onClose}
                    className="absolute -top-4 -right-4 bg-white rounded-full p-1.5 text-slate-800 hover:bg-slate-200 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white z-30"
                    aria-label="Close image viewer"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
            <div 
              className="relative w-full max-w-4xl mt-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-slate-800/80 backdrop-blur-sm p-3 rounded-lg border border-slate-700">
                <div className="flex items-center gap-3 overflow-x-auto modal-filter-bar">
                  {Object.values(FilterType).map(filter => (
                    <button
                      key={filter}
                      onClick={() => onFilterChange(filter)}
                      className={`flex-shrink-0 px-4 py-2 text-xs font-semibold rounded-md transition-all duration-200 ${
                        activeFilter === filter
                          ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/30'
                          : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>
            </div>
        </div>
    );
};


// This function will be stringified and run in a Web Worker
const workerFunction = () => {
    // Re-implement the filter logic inside the worker scope.
    // Cannot import from parent scope.
    
    const applyConvolution = (
        src: Uint8ClampedArray, dst: Uint8ClampedArray, width: number, height: number, kernel: number[][], factor = 1, bias = 0
    ) => {
        const kernelSize = kernel.length;
        const halfKernelSize = Math.floor(kernelSize / 2);

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
            let r = 0, g = 0, b = 0;

            for (let ky = 0; ky < kernelSize; ky++) {
                for (let kx = 0; kx < kernelSize; kx++) {
                const pixelY = y + (ky - halfKernelSize);
                const pixelX = x + (kx - halfKernelSize);

                if (pixelY >= 0 && pixelY < height && pixelX >= 0 && pixelX < width) {
                    const offset = (pixelY * width + pixelX) * 4;
                    const weight = kernel[ky][kx];
                    r += src[offset] * weight;
                    g += src[offset + 1] * weight;
                    b += src[offset + 2] * weight;
                }
                }
            }

            const dstOffset = (y * width + x) * 4;
            dst[dstOffset] = Math.max(0, Math.min(255, factor * r + bias));
            dst[dstOffset + 1] = Math.max(0, Math.min(255, factor * g + bias));
            dst[dstOffset + 2] = Math.max(0, Math.min(255, factor * b + bias));
            dst[dstOffset + 3] = src[dstOffset + 3];
            }
        }
    };

    self.onmessage = (e) => {
        const { imageData, filter } = e.data;
        const { data, width, height } = imageData;
        const newImageData = new ImageData(width, height);
        const newData = newImageData.data;

        switch (filter) {
            case 'Grayscale':
                for (let i = 0; i < data.length; i += 4) {
                    const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
                    newData[i] = avg; newData[i + 1] = avg; newData[i + 2] = avg; newData[i + 3] = data[i + 3];
                }
                break;
            case 'Sepia':
                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i], g = data[i+1], b = data[i+2];
                    const tr = 0.393 * r + 0.769 * g + 0.189 * b;
                    const tg = 0.349 * r + 0.686 * g + 0.168 * b;
                    const tb = 0.272 * r + 0.534 * g + 0.131 * b;
                    newData[i] = Math.min(255, tr);
                    newData[i + 1] = Math.min(255, tg);
                    newData[i + 2] = Math.min(255, tb);
                    newData[i + 3] = data[i + 3];
                }
                break;
            case 'Invert Colors':
                for (let i = 0; i < data.length; i += 4) {
                    newData[i] = 255 - data[i]; newData[i + 1] = 255 - data[i + 1]; newData[i + 2] = 255 - data[i + 2]; newData[i + 3] = data[i + 3];
                }
                break;
            case 'Solarize':
                for (let i = 0; i < data.length; i += 4) {
                    newData[i] = data[i] > 128 ? 255 - data[i] : data[i];
                    newData[i + 1] = data[i + 1] > 128 ? 255 - data[i + 1] : data[i + 1];
                    newData[i + 2] = data[i + 2] > 128 ? 255 - data[i + 2] : data[i + 2];
                    newData[i + 3] = data[i + 3];
                }
                break;
            case 'Posterize':
                const levels = 4;
                const step = 255 / (levels - 1);
                for (let i = 0; i < data.length; i += 4) {
                    newData[i] = Math.round(data[i] / step) * step;
                    newData[i + 1] = Math.round(data[i + 1] / step) * step;
                    newData[i + 2] = Math.round(data[i + 2] / step) * step;
                    newData[i + 3] = data[i + 3];
                }
                break;
            case 'Add Noise':
                for (let i = 0; i < data.length; i += 4) {
                    const noise = (Math.random() - 0.5) * 50;
                    newData[i] = Math.max(0, Math.min(255, data[i] + noise));
                    newData[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
                    newData[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
                    newData[i + 3] = data[i + 3];
                }
                break;
            case 'Edge Detection': {
                const grayscaleData = new Uint8ClampedArray(data.length);
                 for (let i = 0; i < data.length; i += 4) {
                    const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
                    grayscaleData[i] = grayscaleData[i + 1] = grayscaleData[i + 2] = avg;
                    grayscaleData[i + 3] = data[i + 3];
                }
                const sobelX = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
                const sobelY = [[-1, -2, -1], [0, 0, 0], [1, 2, 1]];
                for (let y = 0; y < height; y++) {
                    for (let x = 0; x < width; x++) {
                        let gx = 0, gy = 0;
                        for (let ky = -1; ky <= 1; ky++) {
                            for (let kx = -1; kx <= 1; kx++) {
                                const pixelY = y + ky; const pixelX = x + kx;
                                if (pixelY >= 0 && pixelY < height && pixelX >= 0 && pixelX < width) {
                                    const offset = (pixelY * width + pixelX) * 4;
                                    const value = grayscaleData[offset];
                                    gx += value * sobelX[ky + 1][kx + 1];
                                    gy += value * sobelY[ky + 1][kx + 1];
                                }
                            }
                        }
                        const magnitude = Math.sqrt(gx * gx + gy * gy);
                        const dstOffset = (y * width + x) * 4;
                        newData[dstOffset] = magnitude; newData[dstOffset + 1] = magnitude; newData[dstOffset + 2] = magnitude; newData[dstOffset + 3] = 255;
                    }
                }
                break;
            }
            case 'Sharpen': {
                const kernel = [[0, -1, 0], [-1, 5, -1], [0, -1, 0]];
                applyConvolution(data, newData, width, height, kernel);
                break;
            }
            case 'Blur': {
                const kernel = [[1/9, 1/9, 1/9], [1/9, 1/9, 1/9], [1/9, 1/9, 1/9]];
                applyConvolution(data, newData, width, height, kernel);
                break;
            }
            default:
                newData.set(data);
                break;
        }
        self.postMessage(newImageData);
    };
};

export default InteractiveDemo;