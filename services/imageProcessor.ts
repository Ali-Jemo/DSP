import { FilterType } from '../types';

const applyConvolution = (
  src: Uint8ClampedArray,
  dst: Uint8ClampedArray,
  width: number,
  height: number,
  kernel: number[][],
  factor: number = 1,
  bias: number = 0,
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
      dst[dstOffset + 3] = src[dstOffset + 3]; // Keep alpha
    }
  }
};

export const applyFilter = (imageData: ImageData, filter: FilterType): ImageData => {
  const { data, width, height } = imageData;
  const newImageData = new ImageData(width, height);
  const newData = newImageData.data;

  switch (filter) {
    case FilterType.GRAYSCALE:
      for (let i = 0; i < data.length; i += 4) {
        const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
        newData[i] = avg;
        newData[i + 1] = avg;
        newData[i + 2] = avg;
        newData[i + 3] = data[i + 3];
      }
      return newImageData;

    case FilterType.SEPIA:
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const tr = 0.393 * r + 0.769 * g + 0.189 * b;
            const tg = 0.349 * r + 0.686 * g + 0.168 * b;
            const tb = 0.272 * r + 0.534 * g + 0.131 * b;
            newData[i] = Math.min(255, tr);
            newData[i + 1] = Math.min(255, tg);
            newData[i + 2] = Math.min(255, tb);
            newData[i + 3] = data[i + 3];
        }
        return newImageData;

    case FilterType.INVERT:
      for (let i = 0; i < data.length; i += 4) {
        newData[i] = 255 - data[i];
        newData[i + 1] = 255 - data[i + 1];
        newData[i + 2] = 255 - data[i + 2];
        newData[i + 3] = data[i + 3];
      }
      return newImageData;

    case FilterType.SOLARIZE:
        for (let i = 0; i < data.length; i += 4) {
            newData[i] = data[i] > 128 ? 255 - data[i] : data[i];
            newData[i + 1] = data[i + 1] > 128 ? 255 - data[i + 1] : data[i + 1];
            newData[i + 2] = data[i + 2] > 128 ? 255 - data[i + 2] : data[i + 2];
            newData[i + 3] = data[i + 3];
        }
        return newImageData;

    case FilterType.POSTERIZE: {
        const levels = 4;
        const step = 255 / (levels - 1);
        for (let i = 0; i < data.length; i += 4) {
            newData[i] = Math.round(data[i] / step) * step;
            newData[i + 1] = Math.round(data[i + 1] / step) * step;
            newData[i + 2] = Math.round(data[i + 2] / step) * step;
            newData[i + 3] = data[i + 3];
        }
        return newImageData;
    }

    case FilterType.ADD_NOISE:
      for (let i = 0; i < data.length; i += 4) {
        const noise = (Math.random() - 0.5) * 50;
        newData[i] = Math.max(0, Math.min(255, data[i] + noise));
        newData[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
        newData[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
        newData[i + 3] = data[i + 3];
      }
      return newImageData;
    
    case FilterType.EDGE_DETECTION: {
        // Simple Sobel operator
        const grayscaleData = applyFilter(imageData, FilterType.GRAYSCALE).data;
        const sobelX = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
        const sobelY = [[-1, -2, -1], [0, 0, 0], [1, 2, 1]];

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                let gx = 0, gy = 0;
                for (let ky = -1; ky <= 1; ky++) {
                    for (let kx = -1; kx <= 1; kx++) {
                        const pixelY = y + ky;
                        const pixelX = x + kx;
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
                newData[dstOffset] = magnitude;
                newData[dstOffset + 1] = magnitude;
                newData[dstOffset + 2] = magnitude;
                newData[dstOffset + 3] = 255;
            }
        }
        return newImageData;
    }

    case FilterType.SHARPEN: {
        const kernel = [
            [0, -1, 0],
            [-1, 5, -1],
            [0, -1, 0]
        ];
        applyConvolution(data, newData, width, height, kernel);
        return newImageData;
    }

    case FilterType.BLUR: {
        const kernel = [
            [1/9, 1/9, 1/9],
            [1/9, 1/9, 1/9],
            [1/9, 1/9, 1/9]
        ];
        applyConvolution(data, newData, width, height, kernel);
        return newImageData;
    }

    default:
      return imageData;
  }
};