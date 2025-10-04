import React, { useState } from 'react';
import {
  Pencil,
  Paintbrush,
  Eraser,
  Square,
  Circle,
  Triangle,
  Minus,
  Type,
  MousePointer2,
  Sparkles,
  Droplet,
  Plus,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Download,
  Upload,
  Undo,
  Redo,
  ChevronDown,
  ChevronUp,
  Brush,
  Zap,
  Droplets,
  Palette,
  Target,
  Star,
  Pen,
  Square as SquareIcon,
  Circle as CircleIcon,
  Triangle as TriangleIcon,
  Minus as MinusIcon,
  Type as TypeIcon,
  MousePointer2 as MousePointer2Icon,
  Sparkles as SparklesIcon,
  Droplet as DropletIcon,
  Plus as PlusIcon,
  Eye as EyeIcon,
  EyeOff as EyeOffIcon,
  Lock as LockIcon,
  Unlock as UnlockIcon,
  Trash2 as Trash2Icon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  Undo as UndoIcon,
  Redo as RedoIcon,
  ChevronDown as ChevronDownIcon,
  ChevronUp as ChevronUpIcon
} from 'lucide-react';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import { Input } from './ui/input';
import { Layer, DrawingTool } from './DrawingCanvas';

interface DrawingSidebarProps {
  currentTool: DrawingTool;
  onToolChange: (tool: DrawingTool) => void;
  layers: Layer[];
  currentLayer: string;
  onLayersChange: (layers: Layer[]) => void;
  onLayerChange: (layerId: string) => void;
  canUndo: boolean;
  canRedo: boolean;
}

// Basic Drawing Tools
const BASIC_TOOLS = [
  { id: 'select', name: 'Select', icon: MousePointer2, description: 'Select and move objects' },
  { id: 'pencil', name: 'Pencil', icon: Pencil, description: 'Draw smooth lines' },
  { id: 'brush', name: 'Brush', icon: Paintbrush, description: 'Paint with round brush' },
  { id: 'eraser', name: 'Eraser', icon: Eraser, description: 'Erase drawings' },
  { id: 'fill', name: 'Fill', icon: Droplet, description: 'Fill with color' },
];

// Advanced Brush Tools
const BRUSH_TOOLS = [
  { id: 'brush-pencil', name: 'Pencil', icon: Pen, description: 'Smooth pencil brush' },
  { id: 'brush-marker', name: 'Marker', icon: Brush, description: 'Bold marker brush' },
  { id: 'brush-texture', name: 'Texture', icon: Sparkles, description: 'Textured brush' },
  { id: 'brush-smudge', name: 'Smudge', icon: Zap, description: 'Blend colors' },
  { id: 'brush-airbrush', name: 'Airbrush', icon: Droplets, description: 'Soft airbrush' },
  { id: 'brush-watercolor', name: 'Watercolor', icon: Droplets, description: 'Watercolor effect' },
  { id: 'brush-oil', name: 'Oil Paint', icon: Palette, description: 'Oil painting brush' },
  { id: 'brush-charcoal', name: 'Charcoal', icon: Minus, description: 'Charcoal drawing' },
  { id: 'brush-crayon', name: 'Crayon', icon: Square, description: 'Waxy crayon effect' },
];

// Gradient Brushes
const GRADIENT_TOOLS = [
  { id: 'gradient-red-yellow', name: 'Red→Yellow', icon: Palette, description: 'Linear gradient brush' },
  { id: 'gradient-green-blue', name: 'Green→Blue', icon: Palette, description: 'Linear gradient brush' },
  { id: 'gradient-pink-cyan', name: 'Pink→Cyan', icon: Palette, description: 'Linear gradient brush' },
];

// Particle Brushes
const PARTICLE_TOOLS = [
  { id: 'sparkle', name: 'Sparkle', icon: Sparkles, description: 'Sparkle particle brush' },
  { id: 'star', name: 'Star', icon: Star, description: 'Star particle brush' },
  { id: 'confetti', name: 'Confetti', icon: Sparkles, description: 'Confetti particle brush' },
];

// Shape Tools
const SHAPE_TOOLS = [
  { id: 'rect', name: 'Rectangle', icon: Square, description: 'Draw rectangles' },
  { id: 'circle', name: 'Circle', icon: Circle, description: 'Draw circles' },
  { id: 'triangle', name: 'Triangle', icon: Triangle, description: 'Draw triangles' },
  { id: 'polygon', name: 'Polygon', icon: Target, description: 'Draw polygons' },
  { id: 'line', name: 'Line', icon: Minus, description: 'Draw straight lines' },
  { id: 'text', name: 'Text', icon: Type, description: 'Add text' },
];

const STICKER_PRESETS = [
  // Basic Shapes & Symbols
  { id: 'star', emoji: '⭐', name: 'Star' },
  { id: 'heart', emoji: '❤️', name: 'Heart' },
  { id: 'smile', emoji: '😊', name: 'Smile' },
  { id: 'fire', emoji: '🔥', name: 'Fire' },
  { id: 'sparkle', emoji: '✨', name: 'Sparkle' },
  { id: 'rainbow', emoji: '🌈', name: 'Rainbow' },
  { id: 'music', emoji: '🎵', name: 'Music' },
  { id: 'paint', emoji: '🎨', name: 'Paint' },
  { id: 'rocket', emoji: '🚀', name: 'Rocket' },
  { id: 'diamond', emoji: '💎', name: 'Diamond' },
  { id: 'crown', emoji: '👑', name: 'Crown' },
  { id: 'flower', emoji: '🌸', name: 'Flower' },
  // Additional Creative Stickers
  { id: 'lightning', emoji: '⚡', name: 'Lightning' },
  { id: 'sun', emoji: '☀️', name: 'Sun' },
  { id: 'moon', emoji: '🌙', name: 'Moon' },
  { id: 'cloud', emoji: '☁️', name: 'Cloud' },
  { id: 'tree', emoji: '🌳', name: 'Tree' },
  { id: 'butterfly', emoji: '🦋', name: 'Butterfly' },
  { id: 'cat', emoji: '🐱', name: 'Cat' },
  { id: 'dog', emoji: '🐶', name: 'Dog' },
  { id: 'unicorn', emoji: '🦄', name: 'Unicorn' },
  { id: 'dragon', emoji: '🐉', name: 'Dragon' },
  { id: 'crystal', emoji: '🔮', name: 'Crystal' },
  { id: 'gem', emoji: '💎', name: 'Gem' },
];

const COLOR_PALETTE = [
  '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF',
  '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080',
  '#FFC0CB', '#A52A2A', '#808080', '#FFD700', '#00CED1',
  '#FF69B4', '#32CD32', '#FF4500', '#8A2BE2', '#00BFFF',
];

const FONT_OPTIONS = [
  'Arial', 'Helvetica', 'Times New Roman', 'Georgia', 'Verdana',
  'Courier New', 'Comic Sans MS', 'Impact', 'Trebuchet MS', 'Palatino',
  'Garamond', 'Bookman', 'Avant Garde', 'Century Gothic', 'Futura'
];

export const DrawingSidebar: React.FC<DrawingSidebarProps> = ({
  currentTool,
  onToolChange,
  layers,
  currentLayer,
  onLayersChange,
  onLayerChange,
  canUndo,
  canRedo
}) => {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [customColor, setCustomColor] = useState(currentTool.color);
  const [expandedLayer, setExpandedLayer] = useState<string | null>(null);
  const [recentColors, setRecentColors] = useState<string[]>([]);
  const [selectedFont, setSelectedFont] = useState('Arial');
  const [draggedLayer, setDraggedLayer] = useState<string | null>(null);
  const [showLayerContextMenu, setShowLayerContextMenu] = useState<string | null>(null);

  // Close context menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setShowLayerContextMenu(null);
    };
    
    if (showLayerContextMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showLayerContextMenu]);

  const handleToolSelect = (type: string) => {
    onToolChange({
      ...currentTool,
      type: type as any
    });
  };

  const handleSizeChange = (value: number[]) => {
    onToolChange({
      ...currentTool,
      size: value[0]
    });
  };

  const handleOpacityChange = (value: number[]) => {
    onToolChange({
      ...currentTool,
      opacity: value[0] / 100
    });
  };

  const handleColorChange = (color: string) => {
    onToolChange({
      ...currentTool,
      color
    });
    
    // Add to recent colors if not already present
    setRecentColors(prev => {
      const newRecent = [color, ...prev.filter(c => c !== color)].slice(0, 10);
      return newRecent;
    });
  };

  const handleAddLayer = () => {
    const newLayer: Layer = {
      id: `layer-${Date.now()}`,
      name: `Layer ${layers.length + 1}`,
      visible: true,
      locked: false,
      opacity: 1,
      objects: []
    };
    onLayersChange([...layers, newLayer]);
    onLayerChange(newLayer.id);
  };

  const handleDeleteLayer = (layerId: string) => {
    if (layers.length <= 1) return; // Keep at least one layer
    
    // Remove Fabric objects associated with this layer
    if ((window as any).drawingCanvas?.deleteLayerObjects) {
      (window as any).drawingCanvas.deleteLayerObjects(layerId);
    }
    
    const newLayers = layers.filter(l => l.id !== layerId);
    onLayersChange(newLayers);
    if (currentLayer === layerId) {
      onLayerChange(newLayers[0].id);
    }
  };

  const handleToggleVisibility = (layerId: string) => {
    onLayersChange(
      layers.map(l =>
        l.id === layerId ? { ...l, visible: !l.visible } : l
      )
    );
  };

  const handleToggleLock = (layerId: string) => {
    onLayersChange(
      layers.map(l =>
        l.id === layerId ? { ...l, locked: !l.locked } : l
      )
    );
  };

  const handleLayerOpacityChange = (layerId: string, value: number[]) => {
    onLayersChange(
      layers.map(l =>
        l.id === layerId ? { ...l, opacity: value[0] / 100 } : l
      )
    );
  };

  const handleRenameLayer = (layerId: string, newName: string) => {
    onLayersChange(
      layers.map(l =>
        l.id === layerId ? { ...l, name: newName } : l
      )
    );
  };

  const handleDuplicateLayer = (layerId: string) => {
    if ((window as any).drawingCanvas?.duplicateLayer) {
      (window as any).drawingCanvas.duplicateLayer(layerId);
    }
    setShowLayerContextMenu(null);
  };

  const handleCaptureLayerSnapshot = (layerId: string) => {
    if ((window as any).drawingCanvas?.captureLayerSnapshot) {
      const snapshot = (window as any).drawingCanvas.captureLayerSnapshot(layerId);
      if (snapshot) {
        onLayersChange(
          layers.map(l =>
            l.id === layerId ? { ...l, snapshot } : l
          )
        );
      }
    }
    setShowLayerContextMenu(null);
  };

  const handleLayerDragStart = (e: React.DragEvent, layerId: string) => {
    setDraggedLayer(layerId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleLayerDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleLayerDrop = (e: React.DragEvent, targetLayerId: string) => {
    e.preventDefault();
    if (!draggedLayer || draggedLayer === targetLayerId) return;

    const draggedIndex = layers.findIndex(l => l.id === draggedLayer);
    const targetIndex = layers.findIndex(l => l.id === targetLayerId);
    
    if (draggedIndex === -1 || targetIndex === -1) return;

    const newLayers = [...layers];
    const [draggedLayerObj] = newLayers.splice(draggedIndex, 1);
    newLayers.splice(targetIndex, 0, draggedLayerObj);
    
    onLayersChange(newLayers);
    setDraggedLayer(null);
  };

  const handleUndo = () => {
    if ((window as any).drawingCanvas?.undo) {
      (window as any).drawingCanvas.undo();
    }
  };

  const handleRedo = () => {
    if ((window as any).drawingCanvas?.redo) {
      (window as any).drawingCanvas.redo();
    }
  };

  const handleClear = () => {
    if ((window as any).drawingCanvas?.clear) {
      (window as any).drawingCanvas.clear();
    }
  };

  const handleExport = () => {
    if ((window as any).drawingCanvas?.export) {
      const dataUrl = (window as any).drawingCanvas.export();
      const link = document.createElement('a');
      link.download = 'drawing.png';
      link.href = dataUrl;
      link.click();
    }
  };

  const handleAddText = () => {
    if ((window as any).drawingCanvas?.addText) {
      (window as any).drawingCanvas.addText('Double click to edit', selectedFont, 20, currentTool.color);
    }
  };

  const handleAddSticker = (emoji: string) => {
    if ((window as any).drawingCanvas?.addSticker) {
      (window as any).drawingCanvas.addSticker(emoji);
    }
  };

  const handleFillBackground = () => {
    if ((window as any).drawingCanvas?.fillBackground) {
      (window as any).drawingCanvas.fillBackground(currentTool.color);
    }
  };

  return (
    <div className="w-80 h-full bg-gray-900 text-white border-l border-gray-800 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-800">
        <h2 className="text-xl font-bold mb-4">Drawing Tools</h2>
        
        {/* Action Buttons */}
        <div className="flex gap-2 mb-4">
          <Button
            size="sm"
            variant="ghost"
            onClick={handleUndo}
            disabled={!canUndo}
            className="flex-1"
          >
            <Undo className="w-4 h-4 mr-1" />
            Undo
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleRedo}
            disabled={!canRedo}
            className="flex-1"
          >
            <Redo className="w-4 h-4 mr-1" />
            Redo
          </Button>
        </div>

        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={handleClear} className="flex-1">
            <Trash2 className="w-4 h-4 mr-1" />
            Clear
          </Button>
          <Button size="sm" variant="ghost" onClick={handleExport} className="flex-1">
            <Download className="w-4 h-4 mr-1" />
            Export
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="drawing" className="flex-1 flex flex-col">
        <TabsList className="w-full grid grid-cols-2 bg-gray-800">
          <TabsTrigger value="drawing">Drawing</TabsTrigger>
          <TabsTrigger value="sticker">Stickers</TabsTrigger>
        </TabsList>

        {/* Drawing Tab */}
        <TabsContent value="drawing" className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="p-4 space-y-6">
              {/* Basic Tools */}
              <div>
                <h3 className="text-sm font-semibold mb-3 text-gray-400">Basic Tools</h3>
                <div className="grid grid-cols-3 gap-2">
                  {BASIC_TOOLS.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <Button
                        key={tool.id}
                        size="sm"
                        variant={currentTool.type === tool.id ? 'default' : 'ghost'}
                        onClick={() => handleToolSelect(tool.id)}
                        className="flex flex-col items-center gap-1 h-auto py-2"
                        title={tool.description}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="text-xs">{tool.name}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>

              {/* Advanced Brushes */}
              <div>
                <h3 className="text-sm font-semibold mb-3 text-gray-400">Advanced Brushes</h3>
                <div className="grid grid-cols-3 gap-2">
                  {BRUSH_TOOLS.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <Button
                        key={tool.id}
                        size="sm"
                        variant={currentTool.type === tool.id ? 'default' : 'ghost'}
                        onClick={() => handleToolSelect(tool.id)}
                        className="flex flex-col items-center gap-1 h-auto py-2"
                        title={tool.description}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="text-xs">{tool.name}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>

              {/* Gradient Brushes */}
              <div>
                <h3 className="text-sm font-semibold mb-3 text-gray-400">Gradient Brushes</h3>
                <div className="grid grid-cols-3 gap-2">
                  {GRADIENT_TOOLS.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <Button
                        key={tool.id}
                        size="sm"
                        variant={currentTool.type === tool.id ? 'default' : 'ghost'}
                        onClick={() => handleToolSelect(tool.id)}
                        className="flex flex-col items-center gap-1 h-auto py-2"
                        title={tool.description}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="text-xs">{tool.name}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>

              {/* Particle Brushes */}
              <div>
                <h3 className="text-sm font-semibold mb-3 text-gray-400">Particle Brushes</h3>
                <div className="grid grid-cols-3 gap-2">
                  {PARTICLE_TOOLS.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <Button
                        key={tool.id}
                        size="sm"
                        variant={currentTool.type === tool.id ? 'default' : 'ghost'}
                        onClick={() => handleToolSelect(tool.id)}
                        className="flex flex-col items-center gap-1 h-auto py-2"
                        title={tool.description}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="text-xs">{tool.name}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>

              {/* Shape Tools */}
              <div>
                <h3 className="text-sm font-semibold mb-3 text-gray-400">Shapes</h3>
                <div className="grid grid-cols-3 gap-2">
                  {SHAPE_TOOLS.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <Button
                        key={tool.id}
                        size="sm"
                        variant={currentTool.type === tool.id ? 'default' : 'ghost'}
                        onClick={() => tool.id === 'text' ? handleAddText() : handleToolSelect(tool.id)}
                        className="flex flex-col items-center gap-1 h-auto py-2"
                        title={tool.description}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="text-xs">{tool.name}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>

              {/* Font Selection */}
              <div>
                <h3 className="text-sm font-semibold mb-3 text-gray-400">Font</h3>
                <select
                  value={selectedFont}
                  onChange={(e) => setSelectedFont(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 text-white text-sm"
                >
                  {FONT_OPTIONS.map((font) => (
                    <option key={font} value={font} style={{ fontFamily: font }}>
                      {font}
                    </option>
                  ))}
                </select>
              </div>

              {/* Color Picker */}
              <div>
                <h3 className="text-sm font-semibold mb-3 text-gray-400">Color</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-12 h-12 rounded border-2 border-gray-600 cursor-pointer"
                      style={{ backgroundColor: currentTool.color }}
                      onClick={() => setShowColorPicker(!showColorPicker)}
                    />
                    <Input
                      type="color"
                      value={customColor}
                      onChange={(e) => {
                        setCustomColor(e.target.value);
                        handleColorChange(e.target.value);
                      }}
                      className="flex-1"
                    />
                  </div>
                  
                  {/* Quick Colors - 5x2 grid */}
                  <div>
                    <h4 className="text-xs font-medium mb-2 text-gray-500">Quick Colors</h4>
                    <div className="grid grid-cols-5 gap-1">
                      {COLOR_PALETTE.slice(0, 10).map((color) => (
                        <button
                          key={color}
                          className={`w-full aspect-square rounded border-2 ${
                            currentTool.color === color ? 'border-white' : 'border-gray-600'
                          }`}
                          style={{ backgroundColor: color }}
                          onClick={() => handleColorChange(color)}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Recent Colors - 5x2 grid */}
                  {recentColors.length > 0 && (
                    <div>
                      <h4 className="text-xs font-medium mb-2 text-gray-500">Recent Colors</h4>
                      <div className="grid grid-cols-5 gap-1">
                        {recentColors.slice(0, 10).map((color, index) => (
                          <button
                            key={`recent-${index}`}
                            className={`w-full aspect-square rounded border-2 ${
                              currentTool.color === color ? 'border-white' : 'border-gray-600'
                            }`}
                            style={{ backgroundColor: color }}
                            onClick={() => handleColorChange(color)}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleFillBackground}
                    className="w-full"
                  >
                    <Droplet className="w-4 h-4 mr-2" />
                    Fill Background
                  </Button>
                </div>
              </div>

              {/* Brush Size */}
              <div>
                <h3 className="text-sm font-semibold mb-3 text-gray-400">
                  Brush Size: {currentTool.size}px
                </h3>
                <Slider
                  value={[currentTool.size]}
                  onValueChange={handleSizeChange}
                  min={1}
                  max={100}
                  step={1}
                  className="w-full"
                />
              </div>

              {/* Opacity */}
              <div>
                <h3 className="text-sm font-semibold mb-3 text-gray-400">
                  Opacity: {Math.round(currentTool.opacity * 100)}%
                </h3>
                <Slider
                  value={[currentTool.opacity * 100]}
                  onValueChange={handleOpacityChange}
                  min={0}
                  max={100}
                  step={1}
                  className="w-full"
                />
              </div>
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Sticker Tab */}
        <TabsContent value="sticker" className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="p-4 space-y-6">
              <div>
                <h3 className="text-sm font-semibold mb-3 text-gray-400">Emoji Stickers</h3>
                <div className="grid grid-cols-4 gap-2">
                  {STICKER_PRESETS.map((sticker) => (
                    <button
                      key={sticker.id}
                      className="aspect-square flex items-center justify-center text-2xl bg-gray-800 hover:bg-gray-700 rounded transition-colors"
                      onClick={() => handleAddSticker(sticker.emoji)}
                      title={sticker.name}
                    >
                      {sticker.emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-3 text-gray-400">Custom Image</h3>
                <Button size="sm" variant="outline" className="w-full">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Image
                </Button>
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-3 text-gray-400">Quick Actions</h3>
                <div className="space-y-2">
                  <Button size="sm" variant="outline" className="w-full" onClick={handleFillBackground}>
                    <Droplet className="w-4 h-4 mr-2" />
                    Fill Background
                  </Button>
                  <Button size="sm" variant="outline" className="w-full" onClick={handleAddText}>
                    <Type className="w-4 h-4 mr-2" />
                    Add Text
                  </Button>
                </div>
              </div>
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>

      {/* Layers Panel */}
      <div className="border-t border-gray-800 p-4 max-h-64 overflow-auto">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-400">Layers</h3>
          <Button size="sm" variant="ghost" onClick={handleAddLayer}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-2">
          {[...layers].reverse().map((layer) => (
            <div
              key={layer.id}
              className={`p-2 rounded relative ${
                currentLayer === layer.id ? 'bg-gray-700' : 'bg-gray-800'
              } ${draggedLayer === layer.id ? 'opacity-50' : ''}`}
              draggable
              onDragStart={(e) => handleLayerDragStart(e, layer.id)}
              onDragOver={handleLayerDragOver}
              onDrop={(e) => handleLayerDrop(e, layer.id)}
              onContextMenu={(e) => {
                e.preventDefault();
                setShowLayerContextMenu(layer.id);
              }}
            >
              <div className="flex items-center gap-2">
                {/* Layer Preview Icon */}
                <div className="w-8 h-8 bg-gray-600 rounded flex items-center justify-center">
                  {layer.snapshot ? (
                    <img 
                      src={layer.snapshot} 
                      alt={layer.name}
                      className="w-6 h-6 object-cover rounded"
                    />
                  ) : (
                    <div className="w-4 h-4 bg-gray-500 rounded"></div>
                  )}
                </div>

                <button
                  onClick={() => handleToggleVisibility(layer.id)}
                  className="text-gray-400 hover:text-white"
                >
                  {layer.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => handleToggleLock(layer.id)}
                  className="text-gray-400 hover:text-white"
                >
                  {layer.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                </button>

                <Input
                  value={layer.name}
                  onChange={(e) => handleRenameLayer(layer.id, e.target.value)}
                  onClick={() => onLayerChange(layer.id)}
                  className="flex-1 bg-transparent border-none text-sm h-auto py-1 px-2"
                />

                <button
                  onClick={() => setExpandedLayer(expandedLayer === layer.id ? null : layer.id)}
                  className="text-gray-400 hover:text-white"
                >
                  {expandedLayer === layer.id ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>

                {layers.length > 1 && (
                  <button
                    onClick={() => handleDeleteLayer(layer.id)}
                    className="text-gray-400 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {expandedLayer === layer.id && (
                <div className="mt-2 pt-2 border-t border-gray-700">
                  <div className="text-xs text-gray-400 mb-1">
                    Opacity: {Math.round(layer.opacity * 100)}%
                  </div>
                  <Slider
                    value={[layer.opacity * 100]}
                    onValueChange={(value) => handleLayerOpacityChange(layer.id, value)}
                    min={0}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                  
                  <div className="flex gap-2 mt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleCaptureLayerSnapshot(layer.id)}
                      className="flex-1 text-xs"
                    >
                      <Download className="w-3 h-3 mr-1" />
                      Snapshot
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDuplicateLayer(layer.id)}
                      className="flex-1 text-xs"
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Duplicate
                    </Button>
                  </div>
                </div>
              )}

              {/* Context Menu */}
              {showLayerContextMenu === layer.id && (
                <div className="absolute right-0 top-full mt-1 bg-gray-700 border border-gray-600 rounded shadow-lg z-10">
                  <button
                    onClick={() => handleCaptureLayerSnapshot(layer.id)}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-gray-600 flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Capture Snapshot
                  </button>
                  <button
                    onClick={() => handleDuplicateLayer(layer.id)}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-gray-600 flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Duplicate Layer
                  </button>
                  {layers.length > 1 && (
                    <button
                      onClick={() => {
                        handleDeleteLayer(layer.id);
                        setShowLayerContextMenu(null);
                      }}
                      className="w-full px-3 py-2 text-left text-sm hover:bg-gray-600 flex items-center gap-2 text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete Layer
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
