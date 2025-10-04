import React, { useEffect, useRef, useState } from 'react';
import { Canvas, FabricObject, PencilBrush, CircleBrush, SprayBrush, PatternBrush, Rect, Circle, Triangle, Line, IText, FabricImage, Shadow } from 'fabric';

export interface Layer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
  objects: FabricObject[];
  snapshot?: string; // Base64 image data for layer preview
}

export interface DrawingTool {
  type: 'pencil' | 'brush' | 'eraser' | 'spray' | 'pattern' | 'select' | 'rect' | 'circle' | 'triangle' | 'line' | 'text' | 'fill';
  color: string;
  size: number;
  opacity: number;
}

interface DrawingCanvasProps {
  currentTool: DrawingTool;
  currentLayer: string;
  layers: Layer[];
  onLayersChange: (layers: Layer[]) => void;
  onHistoryChange: (canUndo: boolean, canRedo: boolean) => void;
}

export const DrawingCanvas: React.FC<DrawingCanvasProps> = ({
  currentTool,
  currentLayer,
  layers,
  onLayersChange,
  onHistoryChange
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<Canvas | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [historyStep, setHistoryStep] = useState(-1);
  const isDrawing = useRef(false);
  const drawingShape = useRef<FabricObject | null>(null);

  // Initialize Fabric canvas
  useEffect(() => {
    if (!canvasRef.current) return;

    const fabricCanvas = new Canvas(canvasRef.current, {
      width: window.innerWidth - 300, // Account for sidebar
      height: window.innerHeight - 100,
      backgroundColor: '#ffffff',
      isDrawingMode: false,
      selection: currentTool.type === 'select',
      preserveObjectStacking: true
    });

    fabricCanvasRef.current = fabricCanvas;

    // Handle window resize
    const handleResize = () => {
      fabricCanvas.setDimensions({
        width: window.innerWidth - 300,
        height: window.innerHeight - 100
      });
      fabricCanvas.renderAll();
    };

    window.addEventListener('resize', handleResize);

    // Save initial state
    saveToHistory(fabricCanvas);

    return () => {
      window.removeEventListener('resize', handleResize);
      fabricCanvas.dispose();
    };
  }, []);

  // Update tool settings
  useEffect(() => {
    console.log('DrawingCanvas: Tool update effect, currentTool:', currentTool);
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const layer = layers.find(l => l.id === currentLayer);
    if (layer?.locked) {
      canvas.isDrawingMode = false;
      canvas.selection = false;
      return;
    }

    // Handle drawing tools
    if (['pencil', 'brush', 'eraser', 'spray', 'pattern'].includes(currentTool.type)) {
      canvas.isDrawingMode = true;
      canvas.selection = false;

      let brush;
      switch (currentTool.type) {
        case 'pencil':
          brush = new PencilBrush(canvas);
          break;
        case 'brush':
          brush = new CircleBrush(canvas);
          break;
        case 'eraser':
          brush = new PencilBrush(canvas);
          brush.shadow = null;
          break;
        case 'spray':
          brush = new SprayBrush(canvas);
          break;
        case 'pattern':
          brush = new PatternBrush(canvas);
          break;
        default:
          brush = new PencilBrush(canvas);
      }

      // Apply brush settings
      brush.width = currentTool.size;
      brush.opacity = currentTool.opacity;
      
      // Ensure opacity is applied to the brush
      if (brush.setOpacity) {
        brush.setOpacity(currentTool.opacity);
      }
      
      if (currentTool.type === 'eraser') {
        console.log('DrawingCanvas: Setting up eraser brush');
        // Create a new brush specifically for erasing
        const eraserBrush = new PencilBrush(canvas);
        eraserBrush.color = 'rgba(0,0,0,0)'; // Transparent color
        eraserBrush.globalCompositeOperation = 'destination-out';
        eraserBrush.shadow = null;
        eraserBrush.width = currentTool.size;
        eraserBrush.opacity = 1;
        
        // Set the eraser brush as the active brush
        canvas.freeDrawingBrush = eraserBrush;
        
        console.log('DrawingCanvas: Eraser brush set, color:', eraserBrush.color, 'composite:', eraserBrush.globalCompositeOperation);
      } else {
        brush.color = currentTool.color;
        brush.globalCompositeOperation = 'source-over';
        
        // For brush tool, add shadow for natural brush effect
        if (currentTool.type === 'brush') {
          brush.shadow = new Shadow({
            color: currentTool.color,
            blur: currentTool.size * 0.8,
            offsetX: 0,
            offsetY: 0
          });
          // Make brush more like a real brush with variable width
          brush.width = currentTool.size;
        }
      }
      
      canvas.freeDrawingBrush = brush;
    } 
    // Handle selection tool
    else if (currentTool.type === 'select') {
      canvas.isDrawingMode = false;
      canvas.selection = true;
    }
    // Handle fill tool
    else if (currentTool.type === 'fill') {
      canvas.isDrawingMode = false;
      canvas.selection = false;
      // Don't fill immediately - let user click to fill
    }
    // Handle shape and text tools
    else {
      canvas.isDrawingMode = false;
      canvas.selection = false;
    }
  }, [currentTool, currentLayer, layers]);

  // Handle shape drawing
  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const handleMouseDown = (e: any) => {
      // Handle fill tool
      if (currentTool.type === 'fill') {
        canvas.backgroundColor = currentTool.color;
        canvas.renderAll();
        saveToHistory(canvas);
        return;
      }
      
      if (!['rect', 'circle', 'triangle', 'line'].includes(currentTool.type)) return;
      
      const layer = layers.find(l => l.id === currentLayer);
      if (layer?.locked) return;

      isDrawing.current = true;
      const pointer = canvas.getPointer(e.e);
      const { x, y } = pointer;

      const commonProps = {
        left: x,
        top: y,
        fill: currentTool.type === 'line' ? 'transparent' : currentTool.color,
        stroke: currentTool.color,
        strokeWidth: currentTool.size,
        opacity: currentTool.opacity,
        selectable: false
      };

      let shape: FabricObject | null = null;

      switch (currentTool.type) {
        case 'rect':
          shape = new Rect({
            ...commonProps,
            width: 0,
            height: 0
          });
          break;
        case 'circle':
          shape = new Circle({
            ...commonProps,
            radius: 0
          });
          break;
        case 'triangle':
          shape = new Triangle({
            ...commonProps,
            width: 0,
            height: 0
          });
          break;
        case 'line':
          shape = new Line([x, y, x, y], {
            ...commonProps,
            fill: undefined
          });
          break;
      }

      if (shape) {
        drawingShape.current = shape;
        canvas.add(shape);
        canvas.renderAll();
      }
    };

    const handleMouseMove = (e: any) => {
      if (!isDrawing.current || !drawingShape.current) return;

      const pointer = canvas.getPointer(e.e);
      const shape = drawingShape.current;
      const startX = shape.left || 0;
      const startY = shape.top || 0;

      if (currentTool.type === 'rect') {
        shape.set({
          width: Math.abs(pointer.x - startX),
          height: Math.abs(pointer.y - startY),
          left: Math.min(startX, pointer.x),
          top: Math.min(startY, pointer.y)
        });
      } else if (currentTool.type === 'circle') {
        const radius = Math.sqrt(
          Math.pow(pointer.x - startX, 2) + Math.pow(pointer.y - startY, 2)
        ) / 2;
        shape.set({ radius });
      } else if (currentTool.type === 'triangle') {
        shape.set({
          width: Math.abs(pointer.x - startX),
          height: Math.abs(pointer.y - startY),
          left: Math.min(startX, pointer.x),
          top: Math.min(startY, pointer.y)
        });
      } else if (currentTool.type === 'line' && shape.type === 'line') {
        (shape as any).set({ x2: pointer.x, y2: pointer.y });
      }

      canvas.renderAll();
    };

    const handleMouseUp = () => {
      if (isDrawing.current && drawingShape.current) {
        drawingShape.current.set({ selectable: true });
        saveToHistory(canvas);
      }
      isDrawing.current = false;
      drawingShape.current = null;
    };

    canvas.on('mouse:down', handleMouseDown);
    canvas.on('mouse:move', handleMouseMove);
    canvas.on('mouse:up', handleMouseUp);

    return () => {
      canvas.off('mouse:down', handleMouseDown);
      canvas.off('mouse:move', handleMouseMove);
      canvas.off('mouse:up', handleMouseUp);
    };
  }, [currentTool, currentLayer, layers]);

  // Handle path created (for drawing tools)
  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const handlePathCreated = () => {
      saveToHistory(canvas);
    };

    canvas.on('path:created', handlePathCreated);

    return () => {
      canvas.off('path:created', handlePathCreated);
    };
  }, []);

  // Update layer visibility and opacity
  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const objects = canvas.getObjects();
    
    layers.forEach((layer) => {
      const layerObjects = objects.filter((obj: any) => obj.layerId === layer.id);
      layerObjects.forEach(obj => {
        obj.set({
          visible: layer.visible,
          opacity: layer.opacity,
          selectable: !layer.locked && currentTool.type === 'select'
        });
      });
    });

    canvas.renderAll();
  }, [layers, currentTool]);

  const saveToHistory = (canvas: Canvas) => {
    const json = JSON.stringify((canvas as any).toJSON(['layerId']));
    const newHistory = history.slice(0, historyStep + 1);
    newHistory.push(json);
    setHistory(newHistory);
    setHistoryStep(newHistory.length - 1);
    onHistoryChange(historyStep + 1 > 0, false);
  };

  // Add keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z' && !e.shiftKey) {
          e.preventDefault();
          // Undo
          if (historyStep > 0) {
            const canvas = fabricCanvasRef.current;
            if (!canvas) return;
            
            const previousState = history[historyStep - 1];
            canvas.loadFromJSON(previousState, () => {
              canvas.renderAll();
              setHistoryStep(historyStep - 1);
              onHistoryChange(historyStep - 1 > 0, true);
            });
          }
        } else if (e.key === 'z' && e.shiftKey) {
          e.preventDefault();
          // Redo
          if (historyStep < history.length - 1) {
            const canvas = fabricCanvasRef.current;
            if (!canvas) return;
            
            const nextState = history[historyStep + 1];
            canvas.loadFromJSON(nextState, () => {
              canvas.renderAll();
              setHistoryStep(historyStep + 1);
              onHistoryChange(true, historyStep + 1 < history.length - 1);
            });
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [historyStep, history, onHistoryChange]);

  // Expose undo/redo functions
  useEffect(() => {
    console.log('DrawingCanvas: Exposing functions, canvas:', fabricCanvasRef.current);
    (window as any).drawingCanvas = {
      canvas: fabricCanvasRef.current,
      undo: () => {
        if (historyStep > 0) {
          const canvas = fabricCanvasRef.current;
          if (!canvas) return;
          
          const previousState = history[historyStep - 1];
          canvas.loadFromJSON(previousState, () => {
            canvas.renderAll();
            setHistoryStep(historyStep - 1);
            onHistoryChange(historyStep - 1 > 0, true);
          });
        }
      },
      redo: () => {
        if (historyStep < history.length - 1) {
          const canvas = fabricCanvasRef.current;
          if (!canvas) return;
          
          const nextState = history[historyStep + 1];
          canvas.loadFromJSON(nextState, () => {
            canvas.renderAll();
            setHistoryStep(historyStep + 1);
            onHistoryChange(true, historyStep + 1 < history.length - 1);
          });
        }
      },
      clear: () => {
        const canvas = fabricCanvasRef.current;
        if (!canvas) return;
        canvas.clear();
        canvas.backgroundColor = '#ffffff';
        saveToHistory(canvas);
      },
      export: () => {
        const canvas = fabricCanvasRef.current;
        if (!canvas) return null;
        return canvas.toDataURL({
          format: 'png',
          quality: 1,
          multiplier: 1
        });
      },
      addText: (text: string, fontFamily: string = 'Arial', fontSize: number = 20, color: string = '#000000') => {
        const canvas = fabricCanvasRef.current;
        if (!canvas) return;

        const textObj = new IText(text, {
          left: 100,
          top: 100,
          fill: color,
          fontFamily: fontFamily,
          fontSize: fontSize,
          layerId: currentLayer,
          editable: true,
          selectable: true
        } as any);

        // Enable double-click editing
        textObj.on('mousedown', (e) => {
          console.log('Text mousedown, isEditing:', textObj.isEditing);
          if (textObj.isEditing) return;
          if (e.e.detail === 2) { // Double click
            console.log('Double click detected on text');
            textObj.enterEditing();
          }
        });

        canvas.add(textObj);
        canvas.setActiveObject(textObj);
        textObj.enterEditing();
        
        // Add double-click handler for text editing
        textObj.on('mousedown', () => {
          if (textObj.isEditing) return;
          textObj.enterEditing();
        });
        
        saveToHistory(canvas);
      },
      addSticker: (emoji: string) => {
        const canvas = fabricCanvasRef.current;
        if (!canvas) return;

        // Create sticker as a non-editable text object with special styling
        const stickerObj = new IText(emoji, {
          left: 100,
          top: 100,
          fontSize: 80,
          layerId: currentLayer,
          editable: false,
          selectable: true,
          hasControls: true,
          hasBorders: true,
          lockScalingFlip: true
        } as any);

        canvas.add(stickerObj);
        canvas.setActiveObject(stickerObj);
        saveToHistory(canvas);
      },
      fillBackground: (color: string) => {
        const canvas = fabricCanvasRef.current;
        if (!canvas) return;
        canvas.backgroundColor = color;
        canvas.renderAll();
        saveToHistory(canvas);
      },
      deleteLayerObjects: (layerId: string) => {
        const canvas = fabricCanvasRef.current;
        if (!canvas) return;
        
        const objects = canvas.getObjects();
        const objectsToRemove = objects.filter((obj: any) => obj.layerId === layerId);
        
        objectsToRemove.forEach(obj => {
          canvas.remove(obj);
        });
        
        canvas.renderAll();
        saveToHistory(canvas);
      },
      captureLayerSnapshot: (layerId: string) => {
        const canvas = fabricCanvasRef.current;
        if (!canvas) return null;
        
        // Create a temporary canvas for this layer only
        const tempCanvas = new Canvas(document.createElement('canvas'), {
          width: canvas.width,
          height: canvas.height,
          backgroundColor: 'transparent'
        });
        
        // Copy only objects from this layer
        const layerObjects = canvas.getObjects().filter((obj: any) => obj.layerId === layerId);
        layerObjects.forEach(obj => {
          const clonedObj = obj.clone();
          tempCanvas.add(clonedObj);
        });
        
        const snapshot = tempCanvas.toDataURL({
          format: 'png',
          quality: 1,
          multiplier: 0.5
        });
        
        tempCanvas.dispose();
        return snapshot;
      },
      duplicateLayer: (layerId: string) => {
        const canvas = fabricCanvasRef.current;
        if (!canvas) return;
        
        const objects = canvas.getObjects();
        const layerObjects = objects.filter((obj: any) => obj.layerId === layerId);
        
        layerObjects.forEach(obj => {
          const clonedObj = obj.clone();
          clonedObj.set({
            left: (obj.left || 0) + 20,
            top: (obj.top || 0) + 20
          });
          canvas.add(clonedObj);
        });
        
        canvas.renderAll();
        saveToHistory(canvas);
      }
    };
  }, [history, historyStep, currentTool, currentLayer]);

  // Tag new objects with current layer
  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const handleObjectAdded = (e: any) => {
      if (e.target && !e.target.layerId) {
        e.target.layerId = currentLayer;
      }
    };

    canvas.on('object:added', handleObjectAdded);

    return () => {
      canvas.off('object:added', handleObjectAdded);
    };
  }, [currentLayer]);

  return (
    <div className="relative w-full h-full bg-gray-100 flex items-center justify-center">
      <canvas ref={canvasRef} className="border border-gray-300 shadow-lg" />
    </div>
  );
};
