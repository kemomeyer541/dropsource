import React, { useState } from 'react';
import { DrawingCanvas, Layer, DrawingTool } from './DrawingCanvas';
import { DrawingSidebar } from './DrawingSidebar';

export const DrawingPad: React.FC = () => {
  const [currentTool, setCurrentTool] = useState<DrawingTool>({
    type: 'pencil',
    color: '#000000',
    size: 5,
    opacity: 1
  });

  const [layers, setLayers] = useState<Layer[]>([
    {
      id: 'layer-1',
      name: 'Background',
      visible: true,
      locked: false,
      opacity: 1,
      objects: []
    }
  ]);

  const [currentLayer, setCurrentLayer] = useState('layer-1');
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const handleHistoryChange = (undo: boolean, redo: boolean) => {
    setCanUndo(undo);
    setCanRedo(redo);
  };

  return (
    <div className="flex w-full h-full bg-gray-100">
      <div className="flex-1 relative">
        <DrawingCanvas
          currentTool={currentTool}
          currentLayer={currentLayer}
          layers={layers}
          onLayersChange={setLayers}
          onHistoryChange={handleHistoryChange}
        />
      </div>
      <DrawingSidebar
        currentTool={currentTool}
        onToolChange={setCurrentTool}
        layers={layers}
        currentLayer={currentLayer}
        onLayersChange={setLayers}
        onLayerChange={setCurrentLayer}
        canUndo={canUndo}
        canRedo={canRedo}
      />
    </div>
  );
};
