import React, { useState, useEffect } from 'react';
import { DrawingCanvas, Layer, DrawingTool } from './DrawingCanvas';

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

  // Expose drawing state globally for CategoryToolbar access
  useEffect(() => {
    console.log('DrawingPad: Exposing state, currentTool:', currentTool);
    (window as any).drawingPad = {
      setCurrentTool: (newTool: any) => {
        console.log('DrawingPad: setCurrentTool called with:', newTool);
        setCurrentTool(newTool);
      },
      setLayers,
      setCurrentLayer,
      currentTool,
      layers,
      currentLayer,
      canUndo,
      canRedo
    };
    console.log('DrawingPad: Global state exposed, drawingPad available:', !!(window as any).drawingPad);
  }, [currentTool, layers, currentLayer, canUndo, canRedo]);

  return (
    <div className="w-full h-full bg-gray-100">
      <DrawingCanvas
        currentTool={currentTool}
        currentLayer={currentLayer}
        layers={layers}
        onLayersChange={setLayers}
        onHistoryChange={handleHistoryChange}
      />
    </div>
  );
};
