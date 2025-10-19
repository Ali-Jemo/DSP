import React from 'react';
import InteractiveDemo from './InteractiveDemo';
import DspFunctionsTable from './DspFunctionsTable';
import PipelineDiagram from './PipelineDiagram';

const ImageLab: React.FC = () => {
  return (
    <>
      <InteractiveDemo />
      <DspFunctionsTable />
      <PipelineDiagram />
    </>
  );
};

export default ImageLab;
