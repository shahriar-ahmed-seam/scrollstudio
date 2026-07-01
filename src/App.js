/**
 * App — Main application controller.
 *
 * Wires together the ScrollInterpolationEngine, StickyContainerManager,
 * and all UI panels (Timeline, Layers, Properties, Preview).
 *
 * Handles scene loading, editor state management, and real-time preview updates.
 */

import { ScrollInterpolationEngine } from './engine/ScrollInterpolationEngine.js';
import { StickyContainerManager } from './engine/StickyContainerManager.js';
import { EasingPresets } from './engine/CubicBezierEasing.js';
import { TimelineUI } from './ui/TimelineUI.js';
import { LayerPanel } from './ui/LayerPanel.js';
import { PropertiesPanel } from './ui/PropertiesPanel.js';
import { PreviewViewport } from './ui/PreviewViewport.js';
import { allScenes, getSceneById, getDefaultScene } from './data/mockScenes.js';

class App {
  constructor() {
    this.engine = new ScrollInterpolationEngine();
    this.stickyManager = new StickyContainerManager();
    this.currentScene = null;
    this.selectedLayerId = null;
    this.selectedKeyframe = null;
    this._scrollPercent = 0;
    this._animating = false;
    this._rafId = null;
  }

  init() {
    // Get DOM containers
    const layerPanelEl = document.getElementById('layer-panel');
    const previewEl = document.getElementById('preview-viewport');
    const propsPanelEl = document.getElementById('properties-panel');
    const timelineEl = document.getElementById('timeline-panel');

    // ─── Initialize UI Components ────────────────────────────────────
    this.layerPanel = new LayerPanel(layerPanelEl, {
      onLayerSelect: (layerId) => this._onLayerSelect(layerId),
      onLayerToggle: ({ layerId, visible }) => this._onLayerToggle(layerId, visible),
      onLayerDelete: (layerId) => this._onLayerDelete(layerId),
      onLayerAdd: () => this._onLayerAdd(),
      onSceneChange: (sceneId) => this._loadScene(sceneId),
    });

    this.preview = new PreviewViewport(previewEl, {
      onElementClick: (layerId) => this._onLayerSelect(layerId),
    });

    this.propsPanel = new PropertiesPanel(propsPanelEl, {
      onPropertyChange: (data) => this._onPropertyChange(data),
      onEasingChange: (data) => this._onEasingChange(data),
    });

    this.timeline = new TimelineUI(timelineEl, {
      onScrub: (percent) => this._onScrub(percent),
      onKeyframeSelect: (data) => this._onKeyframeSelect(data),
      onKeyframeMove: (data) => this._onKeyframeMove(data),
      onKeyframeAdd: (data) => this._onKeyframeAdd(data),
      onKeyframeDelete: (data) => this._onKeyframeDelete(data),
      onLayerSelect: (layerId) => this._onLayerSelect(layerId),
    });

    // ─── Load default scene ──────────────────────────────────────────
    this.layerPanel.setScenes(allScenes, allScenes[0].id);
    this._loadScene(allScenes[0].id);

    // ─── Start animation loop ────────────────────────────────────────
    this._startAnimationLoop();

    // ─── Keyboard shortcuts ──────────────────────────────────────────
    this._attachKeyboardShortcuts();

    // ─── Scroll input on preview ─────────────────────────────────────
    const previewFrame = previewEl.querySelector('.pv-frame') || previewEl;
    previewFrame.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.5 : -0.5;
      this._onScrub(Math.max(0, Math.min(100, this._scrollPercent + delta)));
    }, { passive: false });

    console.log('🎬 Scrollytelling Animation Studio initialized');
    console.log(`📐 Loaded ${allScenes.length} scenes`);
    console.log(`🎯 Active scene: "${this.currentScene?.name}"`);
  }

  // ─── Scene Management ──────────────────────────────────────────────────
  _loadScene(sceneId) {
    const scene = getSceneById(sceneId);
    if (!scene) return;

    this.currentScene = scene;
    this.selectedLayerId = null;
    this.selectedKeyframe = null;

    // Clear engine
    this.engine.destroy();
    this.engine = new ScrollInterpolationEngine();
    this.stickyManager = new StickyContainerManager();

    // Setup sections
    for (const sectionDef of scene.sections) {
      this.stickyManager.addSection(sectionDef);
    }

    // Register layers with engine — map layer keyframes to global scroll %
    for (const layer of scene.layers) {
      const section = this.stickyManager.getSection(layer.sectionId);
      if (!section) continue;

      // Convert local keyframes to global scroll percentages
      const globalKeyframes = layer.keyframes.map(kf => ({
        ...kf,
        scrollPercent: section.startPercent + (kf.scrollPercent / 100) * (section.endPercent - section.startPercent),
      }));

      this.engine.addLayer(layer.id, globalKeyframes);
    }

    // Update UI
    this.preview.setScene(scene);

    // Link engine to DOM elements
    for (const layer of scene.layers) {
      const el = this.preview.getLayerElement(layer.id);
      if (el) this.engine.setLayerElement(layer.id, el);
    }

    this.layerPanel.setLayers(scene.layers);
    this.layerPanel.setSections(scene.sections);

    this.timeline.setLayers(scene.layers);
    this.timeline.setSectionMarkers(
      this.stickyManager.sections.map(s => ({
        title: s.title,
        startPercent: s.startPercent,
        endPercent: s.endPercent,
      }))
    );

    this.propsPanel.clear();

    // Apply initial state at 0%
    this._onScrub(0);
  }

  // ─── Animation Loop ────────────────────────────────────────────────────
  _startAnimationLoop() {
    const tick = () => {
      this._rafId = requestAnimationFrame(tick);

      // Compute and apply CSS at current scroll position
      const css = this.engine.computeAt(this._scrollPercent);
      this.preview.applyCSS(css, this._scrollPercent);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _stopAnimationLoop() {
    if (this._rafId) cancelAnimationFrame(this._rafId);
  }

  // ─── Event Handlers ────────────────────────────────────────────────────
  _onScrub(percent) {
    this._scrollPercent = Math.max(0, Math.min(100, percent));
    this.timeline.setScrollPercent(this._scrollPercent);
  }

  _onLayerSelect(layerId) {
    this.selectedLayerId = layerId;
    this.layerPanel.setSelectedLayer(layerId);
    this.timeline.setSelectedLayer(layerId);
    this.preview.highlightLayer(layerId);

    // If a keyframe is currently selected for this layer, show its properties
    if (this.selectedKeyframe && this.selectedKeyframe.layerId === layerId) {
      this._showKeyframeProperties(layerId, this.selectedKeyframe.keyframeIndex);
    } else {
      // Auto-select nearest keyframe
      const layer = this.currentScene?.layers.find(l => l.id === layerId);
      if (layer && layer.keyframes.length > 0) {
        // Find nearest keyframe to current scroll position
        const section = this.stickyManager.getSection(layer.sectionId);
        if (section) {
          const localPercent = section.globalToLocal(this._scrollPercent);
          let nearest = 0;
          let nearestDist = Infinity;
          layer.keyframes.forEach((kf, i) => {
            const dist = Math.abs(kf.scrollPercent - localPercent);
            if (dist < nearestDist) {
              nearestDist = dist;
              nearest = i;
            }
          });
          this.selectedKeyframe = { layerId, keyframeIndex: nearest };
          this._showKeyframeProperties(layerId, nearest);
        }
      }
    }
  }

  _onLayerToggle(layerId, visible) {
    const el = this.preview.getLayerElement(layerId);
    if (el) {
      el.style.display = visible ? '' : 'none';
    }
  }

  _onLayerDelete(layerId) {
    if (!this.currentScene) return;
    this.currentScene.layers = this.currentScene.layers.filter(l => l.id !== layerId);
    this.engine.removeLayer(layerId);
    this._loadScene(this.currentScene.id); // Reload
  }

  _onLayerAdd() {
    if (!this.currentScene || this.currentScene.sections.length === 0) return;

    const sectionId = this.currentScene.sections[0].id;
    const newLayer = {
      id: `layer-${Date.now()}`,
      name: 'New Layer',
      sectionId,
      type: 'shape',
      initialCSS: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '100px',
        height: '100px',
        borderRadius: '8px',
        background: '#667eea',
        zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'ease', properties: { opacity: 0, transform: 'translate(-50%, -50%) scale(0.5)' } },
        { scrollPercent: 50, easing: 'smooth', properties: { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, transform: 'translate(-50%, -50%) scale(0.5)' } },
      ],
    };

    this.currentScene.layers.push(newLayer);
    this._loadScene(this.currentScene.id);
    this._onLayerSelect(newLayer.id);
  }

  _onKeyframeSelect({ layerId, keyframeIndex }) {
    this.selectedKeyframe = { layerId, keyframeIndex };
    this.selectedLayerId = layerId;
    this._showKeyframeProperties(layerId, keyframeIndex);
    this.layerPanel.setSelectedLayer(layerId);
    this.preview.highlightLayer(layerId);
  }

  _showKeyframeProperties(layerId, kfIndex) {
    const layer = this.currentScene?.layers.find(l => l.id === layerId);
    if (!layer || !layer.keyframes[kfIndex]) {
      this.propsPanel.clear();
      return;
    }
    this.propsPanel.setKeyframe(layer, kfIndex, layer.keyframes[kfIndex]);
  }

  _onKeyframeMove({ layerId, keyframeIndex, newPercent }) {
    const layer = this.currentScene?.layers.find(l => l.id === layerId);
    if (!layer || !layer.keyframes[keyframeIndex]) return;

    layer.keyframes[keyframeIndex].scrollPercent = newPercent;

    // Sort keyframes
    layer.keyframes.sort((a, b) => a.scrollPercent - b.scrollPercent);

    // Recompile engine
    const section = this.stickyManager.getSection(layer.sectionId);
    if (section) {
      const globalKeyframes = layer.keyframes.map(kf => ({
        ...kf,
        scrollPercent: section.startPercent + (kf.scrollPercent / 100) * (section.endPercent - section.startPercent),
      }));
      this.engine.updateLayerKeyframes(layerId, globalKeyframes);
    }

    this.timeline.setLayers(this.currentScene.layers);
  }

  _onKeyframeAdd({ layerId, scrollPercent }) {
    const layer = this.currentScene?.layers.find(l => l.id === layerId);
    if (!layer) return;

    // Convert global scroll% to local section%
    const section = this.stickyManager.getSection(layer.sectionId);
    const localPercent = section ? section.globalToLocal(scrollPercent) : scrollPercent;

    // Create keyframe with interpolated properties at this position
    const newKf = {
      scrollPercent: Math.round(localPercent * 10) / 10,
      easing: 'ease',
      properties: { opacity: 1 },
    };

    // Try to interpolate from existing keyframes
    if (layer.keyframes.length >= 2) {
      const computed = this.engine.computeLayerAt(layerId, scrollPercent);
      if (computed.opacity !== undefined) newKf.properties.opacity = computed.opacity;
      if (computed.transform) newKf.properties.transform = computed.transform;
    }

    layer.keyframes.push(newKf);
    layer.keyframes.sort((a, b) => a.scrollPercent - b.scrollPercent);

    this._recompileLayer(layer);
    this.timeline.setLayers(this.currentScene.layers);
  }

  _onKeyframeDelete({ layerId, keyframeIndex }) {
    const layer = this.currentScene?.layers.find(l => l.id === layerId);
    if (!layer || layer.keyframes.length <= 1) return; // Keep at least 1

    layer.keyframes.splice(keyframeIndex, 1);
    this._recompileLayer(layer);
    this.timeline.setLayers(this.currentScene.layers);
    this.propsPanel.clear();
  }

  _onPropertyChange({ layerId, kfIndex, property, value }) {
    const layer = this.currentScene?.layers.find(l => l.id === layerId);
    if (!layer || !layer.keyframes[kfIndex]) return;

    if (property === 'scrollPercent') {
      layer.keyframes[kfIndex].scrollPercent = value;
      layer.keyframes.sort((a, b) => a.scrollPercent - b.scrollPercent);
    } else if (property.startsWith('properties.')) {
      const propName = property.slice(11);
      if (value === undefined) {
        delete layer.keyframes[kfIndex].properties[propName];
      } else {
        layer.keyframes[kfIndex].properties[propName] = value;
      }
    }

    this._recompileLayer(layer);
    this.timeline.setLayers(this.currentScene.layers);
  }

  _onEasingChange({ layerId, kfIndex, easing }) {
    const layer = this.currentScene?.layers.find(l => l.id === layerId);
    if (!layer || !layer.keyframes[kfIndex]) return;

    layer.keyframes[kfIndex].easing = easing;
    this._recompileLayer(layer);
  }

  _recompileLayer(layer) {
    const section = this.stickyManager.getSection(layer.sectionId);
    if (!section) return;
    const globalKeyframes = layer.keyframes.map(kf => ({
      ...kf,
      scrollPercent: section.startPercent + (kf.scrollPercent / 100) * (section.endPercent - section.startPercent),
    }));
    this.engine.updateLayerKeyframes(layer.id, globalKeyframes);
  }

  // ─── Keyboard Shortcuts ────────────────────────────────────────────────
  _attachKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Space = play/pause auto-scroll (not when in input)
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.code === 'Space') {
        e.preventDefault();
        this._toggleAutoScroll();
      }

      // Left/Right arrows = fine scrub
      if (e.code === 'ArrowRight') {
        e.preventDefault();
        this._onScrub(Math.min(100, this._scrollPercent + (e.shiftKey ? 5 : 0.5)));
      }
      if (e.code === 'ArrowLeft') {
        e.preventDefault();
        this._onScrub(Math.max(0, this._scrollPercent - (e.shiftKey ? 5 : 0.5)));
      }

      // Home/End
      if (e.code === 'Home') {
        e.preventDefault();
        this._onScrub(0);
      }
      if (e.code === 'End') {
        e.preventDefault();
        this._onScrub(100);
      }

      // Delete
      if (e.code === 'Delete' && this.selectedKeyframe) {
        this._onKeyframeDelete(this.selectedKeyframe);
      }

      // 1-3 = scene shortcuts
      if (e.code === 'Digit1' && e.altKey) { e.preventDefault(); this._loadScene(allScenes[0]?.id); }
      if (e.code === 'Digit2' && e.altKey) { e.preventDefault(); this._loadScene(allScenes[1]?.id); }
      if (e.code === 'Digit3' && e.altKey) { e.preventDefault(); this._loadScene(allScenes[2]?.id); }
    });
  }

  _toggleAutoScroll() {
    if (this._animating) {
      this._animating = false;
      return;
    }

    this._animating = true;
    const speed = 0.15; // percent per frame
    const animate = () => {
      if (!this._animating) return;
      this._scrollPercent += speed;
      if (this._scrollPercent >= 100) {
        this._scrollPercent = 0;
      }
      this.timeline.setScrollPercent(this._scrollPercent);
      requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }

  // ─── Cleanup ───────────────────────────────────────────────────────────
  destroy() {
    this._stopAnimationLoop();
    this._animating = false;
    this.engine.destroy();
    this.timeline.destroy();
    this.layerPanel.destroy();
    this.propsPanel.destroy();
    this.preview.destroy();
  }
}

// ─── Bootstrap ───────────────────────────────────────────────────────────
const app = new App();

document.addEventListener('DOMContentLoaded', () => {
  app.init();
});

export default app;
