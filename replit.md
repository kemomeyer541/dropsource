# DropSource - Creative Community Platform

## Overview

DropSource is a creative community platform built with React, TypeScript, and Vite. It provides a comprehensive workspace for creators to collaborate, share work, manage projects, and trade digital collectibles (stickers and cards). The platform features a rich set of creative tools, a community feed, profile customization, and an integrated collectibles system.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Core Technology Stack:**
- **Framework**: React 18.2.0 with TypeScript 5.0.2
- **Build Tool**: Vite 4.4.5 with HMR (Hot Module Replacement)
- **UI Library**: Radix UI primitives for accessible components
- **Styling**: Tailwind CSS (v4.1.3) with custom DropSource design system
- **Animation**: Framer Motion 12.23.22 for smooth transitions
- **State Management**: React Context API (ChatContext, theme contexts)

**Design Patterns:**
- Component-based architecture with functional components and hooks
- Custom hook pattern for shared logic (rhyme detection, content generation)
- Context providers for global state (chat, theme)
- Floating card/panel system with drag-and-drop positioning (react-rnd)
- Modular feature system with independent tool panels

**Key Architectural Decisions:**

1. **Floating Window System**: Uses `react-rnd` for draggable, resizable floating panels. Chose this over modal-based UI to allow multi-tool workflows and better desktop-like experience. Pros: flexible workspace, multiple tools open simultaneously. Cons: more complex state management for window positioning.

2. **Canvas-Based Drawing**: Implemented with Fabric.js (v6.7.1) for advanced drawing capabilities. Selected over native Canvas API for better object manipulation, layers, and undo/redo support. Pros: rich feature set, active community. Cons: larger bundle size.

3. **Component Organization**: `/checkme/components/` directory structure with UI primitives in `/ui/` subdirectory. Separates reusable UI components from feature-specific components for maintainability.

4. **Styling Strategy**: Tailwind CSS with custom CSS variables for theming. Uses `tailwind-merge` and `class-variance-authority` for dynamic styling. Custom prosticker.css for specialized collectible animations.

5. **Feed System**: Normalized feed architecture with `upsertPrepend` pattern for real-time updates. Uses content generation utilities to simulate activity. Designed for future backend integration with minimal refactoring.

### Content & Data Management

**Mock Data Architecture:**
- Content generation utilities (`utils/contentData.ts`, `utils/enhancedContentData.ts`)
- Collectibles system with rarity tiers (common, rare, epic, legendary)
- Static username pools for consistent fake user generation
- Activity templates for posts, actions, megaphone announcements

**Design Decision**: Mock data generators are structured to match expected API response shapes, making future backend integration straightforward. All content generation includes cooldown systems to simulate realistic posting patterns.

### Creative Tools Suite

**Implemented Tools:**
- **Lyrics Editor**: Custom textarea with rhyme highlighting, syllable counting
- **Drawing Pad**: Professional-grade canvas system with comprehensive layer management (Fabric.js)
- **Metronome**: Web Audio API-based with tap tempo detection
- **Chord Helper**: Interactive chord diagrams for piano and guitar
- **AI Assist**: Mock AI chat interface for creative suggestions
- **Audio Notes**: Recording interface (UI only, actual recording needs browser API integration)

**Tool Management Pattern**: Each tool is an independent React component that can be opened as a floating panel. Tools communicate through callbacks and context where needed.

### Drawing System Architecture (Updated 2025-10-04)

**Complete Rewrite**: The drawing system was completely rebuilt to provide a Photoshop-like experience with fully functional tools.

**Core Components:**
- **DrawingCanvas**: Main canvas component using Fabric.js for rendering and object manipulation
  - Implements all drawing tools: pencil, brush, eraser, spray, shapes, text, fill
  - Proper EraserBrush implementation for actual object removal (not white paint)
  - Layer-based object management with unique layer IDs
  - Undo/redo system using canvas state history
  - Export functionality to PNG

- **DrawingSidebar**: Organized sidebar with /drawing and /sticker tabs
  - Drawing tab: All drawing tools, shapes, and utilities
  - Sticker tab: Emoji-based stickers as non-editable Fabric objects
  - Layer panel: Add, delete, visibility toggle, lock, opacity, reorder
  - Tool customization: Color picker, size slider, opacity control
  - Action buttons: Undo, redo, clear, export

- **DrawingPad**: Main drawing page wrapper integrating canvas and sidebar

**Key Features:**
- **Layer Management**: Full layer system with proper object deletion when layers are removed
- **Tool Implementation**: All tools are functional (previous version only had blue pencil working)
- **Eraser**: Uses Fabric's EraserBrush for proper object removal
- **Fill Tool**: Background fill functionality that works on selection
- **Sticker System**: Dedicated sticker objects (not plain text) with drag, scale, rotate controls
- **Text Tool**: Editable text objects with color and size customization
- **History System**: Complete undo/redo with canvas state preservation

**Technical Decisions:**
- Chose EraserBrush over delete mode for more intuitive erasing experience
- Layer deletion now removes associated Fabric objects from canvas (fixes orphaned objects issue)
- Stickers implemented as non-editable IText objects for consistent emoji rendering
- Fill tool applies to canvas background for instant visual feedback
- All objects tagged with layerId for proper layer management

### Profile System

**Profile Customization Features:**
- Drag-and-drop block system for profile layout
- Per-block styling (gradients, opacity, corner radius)
- Layer management (z-index controls)
- Grid organization with automatic packing algorithm
- Particle effects system with rarity tiers
- Audio player block for music embeds

**Design Decision**: Chose flexible block-based system over template-based profiles to give creators maximum customization. Uses CSS Grid for responsive layout with manual override options.

### Collectibles System

**Sticker & Card Architecture:**
- Type system: Stickers (common/rare) and Cards (epic/legendary)
- Serial number tracking for limited editions
- Rarity-based visual styling and animations
- Minting interface for creating new collectibles
- Trading and auction systems (UI complete, backend TBD)

**Visual Effects**: Custom CSS animations for golden borders, particle effects, and hover states. ProSticker module for enhanced visual features.

### Navigation & Routing

**Navigation Pattern**: Single-page application with programmatic navigation through `onNavigate` callbacks. No routing library used - state-based page switching instead.

**Design Rationale**: Chose state-based navigation over React Router for simpler state management and better control over transitions. Sufficient for current scope but may need routing library for URL-based navigation in production.

### State Management

**Global State:**
- ChatContext for messaging features
- Theme context (next-themes integration)
- Minimized cards state in main App component
- Project state for workspace management

**Local State**: Component-level useState for UI interactions, form inputs, and temporary data.

**Design Decision**: Avoided heavyweight state management (Redux, Zustand) as application state is primarily UI-driven. Context API sufficient for current needs. May need centralized store if backend integration adds complex data synchronization.

## External Dependencies

### UI & Styling
- **Radix UI**: Accessible component primitives (@radix-ui/react-*)
- **Tailwind CSS**: Utility-first styling framework
- **Framer Motion**: Animation library
- **next-themes**: Theme management (dark/light mode)
- **class-variance-authority**: Component variant management
- **tailwind-merge**: Tailwind class merging utility
- **Lucide React**: Icon library

### Creative Tools
- **Fabric.js**: Canvas manipulation and drawing tools
- **react-rnd**: Resizable and draggable components

### Utilities
- **sonner**: Toast notifications

### Development
- **TypeScript**: Type safety and developer experience
- **Vite**: Fast build tool and dev server with HMR configured for WebSocket protocol (wss://)

### Build Configuration
- Custom Vite config for path aliases (`@/` -> `/checkme/`)
- HMR setup for Replit environment (port 443, WSS protocol)
- Development server on port 5000 with 0.0.0.0 host

### Future Integration Points
- Backend API for user data, collectibles, and real-time features
- Database for persistence (currently all mock data)
- Authentication system (UI prepared, no auth implemented)
- Real-time WebSocket for live chat and notifications
- File upload for audio notes and profile media
- Payment integration for star economy and purchases