/**
 * TimelineUI — The keyframe timeline editor at the bottom of the screen.
 *
 * Users can:
 *   - See all layers and their keyframes on a horizontal scroll%→time axis
 *   - Drag keyframe diamonds to reposition them
 *   - Click to add keyframes
 *   - Scrub through the scroll position with a playhead
 *   - Select keyframes to edit in the Properties panel
 *   - View easing curves between keyframes
 */

export class TimelineUI {
  /**
   * @param {HTMLElement} container  The timeline container element
   * @param {Object} options
   * @param {Function} options.onScrub           Called with scroll% when playhead moves
   * @param {Function} options.onKeyframeSelect  Called with {layerId, keyframeIndex}
   * @param {Function} options.onKeyframeMove    Called with {layerId, keyframeIndex, newPercent}
   * @param {Function} options.onKeyframeAdd     Called with {layerId, scrollPercent}
   * @param {Function} options.onKeyframeDelete  Called with {layerId, keyframeIndex}
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this._layers = [];
    this._scrollPercent = 0;
    this._selectedKeyframe = null;
    this._isDragging = false;
    this._dragTarget = null;
    this._zoomLevel = 1;
    this._panOffset = 0;
    this._isPlayheadDragging = false;
    this._sectionMarkers = [];

    this._build();
    this._attachEvents();
  }

  _build() {
    this.container.innerHTML = '';
    this.container.classList.add('timeline-panel');

    // ── Header Bar ─────────────────────────────────────────────────────
    const header = document.createElement('div');
    header.className = 'timeline-header';

    const title = document.createElement('div');
    title.className = 'timeline-title';
    title.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style="margin-right:6px">
        <rect x="1" y="3" width="14" height="2" rx="1" fill="currentColor" opacity="0.4"/>
        <rect x="1" y="7" width="14" height="2" rx="1" fill="currentColor" opacity="0.4"/>
        <rect x="1" y="11" width="14" height="2" rx="1" fill="currentColor" opacity="0.4"/>
        <circle cx="4" cy="4" r="2" fill="#4fc3f7"/>
        <circle cx="10" cy="8" r="2" fill="#ff7043"/>
        <circle cx="7" cy="12" r="2" fill="#66bb6a"/>
      </svg>
      Timeline
    `;

    const controls = document.createElement('div');
    controls.className = 'timeline-controls';
    controls.innerHTML = `
      <button class="tl-btn tl-btn-zoom-out" title="Zoom Out">−</button>
      <span class="tl-zoom-label">100%</span>
      <button class="tl-btn tl-btn-zoom-in" title="Zoom In">+</button>
      <span class="tl-separator">|</span>
      <button class="tl-btn tl-btn-add-kf" title="Add Keyframe at Playhead">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <rect x="6" y="2" width="2" height="10" rx="1" fill="currentColor"/>
          <rect x="2" y="6" width="10" height="2" rx="1" fill="currentColor"/>
        </svg>
      </button>
      <button class="tl-btn tl-btn-delete-kf" title="Delete Selected Keyframe">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <rect x="2" y="6" width="10" height="2" rx="1" fill="currentColor"/>
        </svg>
      </button>
      <span class="tl-separator">|</span>
      <span class="tl-scroll-readout">0.0%</span>
    `;

    header.appendChild(title);
    header.appendChild(controls);
    this.container.appendChild(header);

    // ── Body (ruler + tracks) ──────────────────────────────────────────
    const body = document.createElement('div');
    body.className = 'timeline-body';

    // Layer labels sidebar
    const sidebar = document.createElement('div');
    sidebar.className = 'timeline-sidebar';
    this._sidebarEl = sidebar;

    // Track area
    const trackArea = document.createElement('div');
    trackArea.className = 'timeline-track-area';

    // Ruler
    const ruler = document.createElement('div');
    ruler.className = 'timeline-ruler';
    this._rulerEl = ruler;

    // Tracks container
    const tracks = document.createElement('div');
    tracks.className = 'timeline-tracks';
    this._tracksEl = tracks;

    // Playhead
    const playhead = document.createElement('div');
    playhead.className = 'timeline-playhead';
    playhead.innerHTML = '<div class="timeline-playhead-head"></div><div class="timeline-playhead-line"></div>';
    this._playheadEl = playhead;

    // Section markers
    const sectionMarkersEl = document.createElement('div');
    sectionMarkersEl.className = 'timeline-section-markers';
    this._sectionMarkersEl = sectionMarkersEl;

    trackArea.appendChild(ruler);
    trackArea.appendChild(sectionMarkersEl);
    trackArea.appendChild(tracks);
    trackArea.appendChild(playhead);
    this._trackAreaEl = trackArea;

    body.appendChild(sidebar);
    body.appendChild(trackArea);
    this.container.appendChild(body);

    // Store refs
    this._zoomLabel = controls.querySelector('.tl-zoom-label');
    this._scrollReadout = controls.querySelector('.tl-scroll-readout');
    this._zoomInBtn = controls.querySelector('.tl-btn-zoom-in');
    this._zoomOutBtn = controls.querySelector('.tl-btn-zoom-out');
    this._addKfBtn = controls.querySelector('.tl-btn-add-kf');
    this._deleteKfBtn = controls.querySelector('.tl-btn-delete-kf');
  }

  _attachEvents() {
    // Zoom
    this._zoomInBtn.addEventListener('click', () => this._setZoom(this._zoomLevel + 0.25));
    this._zoomOutBtn.addEventListener('click', () => this._setZoom(this._zoomLevel - 0.25));

    // Add / Delete keyframe
    this._addKfBtn.addEventListener('click', () => {
      if (this.options.onKeyframeAdd && this._selectedLayerId) {
        this.options.onKeyframeAdd({
          layerId: this._selectedLayerId,
          scrollPercent: this._scrollPercent,
        });
      }
    });
    this._deleteKfBtn.addEventListener('click', () => {
      if (this._selectedKeyframe && this.options.onKeyframeDelete) {
        this.options.onKeyframeDelete(this._selectedKeyframe);
        this._selectedKeyframe = null;
      }
    });

    // Playhead dragging on ruler
    this._rulerEl.addEventListener('mousedown', (e) => {
      this._isPlayheadDragging = true;
      this._updatePlayheadFromMouse(e);
    });

    // Track area click for playhead + keyframe selection
    this._trackAreaEl.addEventListener('mousedown', (e) => {
      if (e.target.closest('.timeline-ruler')) return;
      
      // Check if clicked a keyframe diamond
      const kfEl = e.target.closest('.timeline-keyframe');
      if (kfEl) {
        this._startKeyframeDrag(kfEl, e);
        return;
      }

      // Otherwise, scrub playhead
      this._isPlayheadDragging = true;
      this._updatePlayheadFromMouse(e);
    });

    document.addEventListener('mousemove', (e) => {
      if (this._isPlayheadDragging) {
        this._updatePlayheadFromMouse(e);
      }
      if (this._isDragging && this._dragTarget) {
        this._moveKeyframeDrag(e);
      }
    });

    document.addEventListener('mouseup', () => {
      if (this._isDragging && this._dragTarget) {
        this._endKeyframeDrag();
      }
      this._isPlayheadDragging = false;
    });

    // Wheel zoom
    this._trackAreaEl.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        this._setZoom(this._zoomLevel + delta);
      }
    }, { passive: false });
  }

  // ─── Playhead ──────────────────────────────────────────────────────────
  _updatePlayheadFromMouse(e) {
    const rect = this._trackAreaEl.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const totalWidth = rect.width * this._zoomLevel;
    let percent = (x / rect.width) * (100 / this._zoomLevel);
    percent = Math.max(0, Math.min(100, percent));
    this.setScrollPercent(percent);
    if (this.options.onScrub) this.options.onScrub(percent);
  }

  setScrollPercent(percent) {
    this._scrollPercent = percent;
    this._updatePlayheadPosition();
    if (this._scrollReadout) {
      this._scrollReadout.textContent = `${percent.toFixed(1)}%`;
    }
  }

  _updatePlayheadPosition() {
    const leftPct = this._scrollPercent * this._zoomLevel;
    this._playheadEl.style.left = `${leftPct}%`;
  }

  // ─── Zoom ──────────────────────────────────────────────────────────────
  _setZoom(level) {
    this._zoomLevel = Math.max(0.5, Math.min(4, level));
    this._zoomLabel.textContent = `${Math.round(this._zoomLevel * 100)}%`;
    this._renderRuler();
    this._renderTracks();
    this._updatePlayheadPosition();
    this._renderSectionMarkers();
  }

  // ─── Keyframe Drag ─────────────────────────────────────────────────────
  _startKeyframeDrag(el, e) {
    this._isDragging = true;
    this._dragTarget = {
      el,
      layerId: el.dataset.layerId,
      keyframeIndex: parseInt(el.dataset.kfIndex),
      startX: e.clientX,
      startPercent: parseFloat(el.dataset.scrollPercent),
    };

    // Select this keyframe
    this._selectKeyframe(this._dragTarget.layerId, this._dragTarget.keyframeIndex);
    el.classList.add('dragging');
  }

  _moveKeyframeDrag(e) {
    const rect = this._trackAreaEl.getBoundingClientRect();
    const dx = e.clientX - this._dragTarget.startX;
    const pctDelta = (dx / rect.width) * (100 / this._zoomLevel);
    let newPercent = this._dragTarget.startPercent + pctDelta;
    newPercent = Math.max(0, Math.min(100, newPercent));

    const leftPct = newPercent * this._zoomLevel;
    this._dragTarget.el.style.left = `${leftPct}%`;
    this._dragTarget.currentPercent = newPercent;
  }

  _endKeyframeDrag() {
    if (this._dragTarget && this._dragTarget.currentPercent !== undefined) {
      if (this.options.onKeyframeMove) {
        this.options.onKeyframeMove({
          layerId: this._dragTarget.layerId,
          keyframeIndex: this._dragTarget.keyframeIndex,
          newPercent: Math.round(this._dragTarget.currentPercent * 10) / 10,
        });
      }
    }
    if (this._dragTarget?.el) {
      this._dragTarget.el.classList.remove('dragging');
    }
    this._isDragging = false;
    this._dragTarget = null;
  }

  _selectKeyframe(layerId, kfIndex) {
    // Deselect previous
    const prev = this._tracksEl.querySelector('.timeline-keyframe.selected');
    if (prev) prev.classList.remove('selected');

    this._selectedKeyframe = { layerId, keyframeIndex: kfIndex };
    this._selectedLayerId = layerId;

    // Highlight new
    const el = this._tracksEl.querySelector(
      `.timeline-keyframe[data-layer-id="${layerId}"][data-kf-index="${kfIndex}"]`
    );
    if (el) el.classList.add('selected');

    if (this.options.onKeyframeSelect) {
      this.options.onKeyframeSelect(this._selectedKeyframe);
    }
  }

  // ─── Rendering ─────────────────────────────────────────────────────────
  setLayers(layers) {
    this._layers = layers;
    this._render();
  }

  setSectionMarkers(sections) {
    this._sectionMarkers = sections;
    this._renderSectionMarkers();
  }

  setSelectedLayer(layerId) {
    this._selectedLayerId = layerId;
    // Highlight in sidebar
    const items = this._sidebarEl.querySelectorAll('.tl-layer-label');
    items.forEach(el => {
      el.classList.toggle('active', el.dataset.layerId === layerId);
    });
  }

  _render() {
    this._renderRuler();
    this._renderSidebar();
    this._renderTracks();
    this._renderSectionMarkers();
    this._updatePlayheadPosition();
  }

  _renderRuler() {
    this._rulerEl.innerHTML = '';
    const step = this._zoomLevel <= 1 ? 10 : this._zoomLevel <= 2 ? 5 : 2;
    
    for (let i = 0; i <= 100; i += step) {
      const tick = document.createElement('div');
      tick.className = 'ruler-tick' + (i % 10 === 0 ? ' major' : '');
      tick.style.left = `${i * this._zoomLevel}%`;
      
      if (i % 10 === 0) {
        const label = document.createElement('span');
        label.className = 'ruler-label';
        label.textContent = `${i}%`;
        tick.appendChild(label);
      }
      
      this._rulerEl.appendChild(tick);
    }
  }

  _renderSidebar() {
    this._sidebarEl.innerHTML = '';

    for (const layer of this._layers) {
      const label = document.createElement('div');
      label.className = 'tl-layer-label';
      label.dataset.layerId = layer.id;
      if (layer.id === this._selectedLayerId) label.classList.add('active');

      const icon = this._getLayerIcon(layer.type);
      const nameSpan = document.createElement('span');
      nameSpan.className = 'tl-layer-name';
      nameSpan.textContent = layer.name;

      const visBtn = document.createElement('button');
      visBtn.className = 'tl-layer-vis';
      visBtn.innerHTML = '👁';
      visBtn.title = 'Toggle visibility';

      label.innerHTML = icon;
      label.appendChild(nameSpan);
      label.appendChild(visBtn);

      label.addEventListener('click', (e) => {
        if (e.target === visBtn) return;
        this._selectedLayerId = layer.id;
        this.setSelectedLayer(layer.id);
        if (this.options.onLayerSelect) this.options.onLayerSelect(layer.id);
      });

      this._sidebarEl.appendChild(label);
    }
  }

  _getLayerIcon(type) {
    const icons = {
      text: '<span class="tl-icon tl-icon-text">T</span>',
      shape: '<span class="tl-icon tl-icon-shape">◆</span>',
      image: '<span class="tl-icon tl-icon-image">🖼</span>',
      video: '<span class="tl-icon tl-icon-video">▶</span>',
    };
    return icons[type] || icons.shape;
  }

  _renderTracks() {
    this._tracksEl.innerHTML = '';

    for (const layer of this._layers) {
      const track = document.createElement('div');
      track.className = 'timeline-track';
      track.dataset.layerId = layer.id;

      // Spans between keyframes (colored bars showing active ranges)
      const keyframes = layer.keyframes || [];
      for (let i = 0; i < keyframes.length - 1; i++) {
        const kf = keyframes[i];
        const nextKf = keyframes[i + 1];
        const span = document.createElement('div');
        span.className = 'timeline-span';
        const left = kf.scrollPercent * this._zoomLevel;
        const width = (nextKf.scrollPercent - kf.scrollPercent) * this._zoomLevel;
        span.style.left = `${left}%`;
        span.style.width = `${width}%`;

        // Color-code by easing
        const easingName = typeof kf.easing === 'string' ? kf.easing : 'ease';
        span.dataset.easing = easingName;

        track.appendChild(span);
      }

      // Keyframe diamonds
      for (let i = 0; i < keyframes.length; i++) {
        const kf = keyframes[i];
        const diamond = document.createElement('div');
        diamond.className = 'timeline-keyframe';
        diamond.dataset.layerId = layer.id;
        diamond.dataset.kfIndex = i;
        diamond.dataset.scrollPercent = kf.scrollPercent;
        diamond.style.left = `${kf.scrollPercent * this._zoomLevel}%`;

        if (this._selectedKeyframe &&
            this._selectedKeyframe.layerId === layer.id &&
            this._selectedKeyframe.keyframeIndex === i) {
          diamond.classList.add('selected');
        }

        // Tooltip
        diamond.title = `${kf.scrollPercent}% — ${Object.keys(kf.properties || {}).join(', ')}`;

        diamond.addEventListener('dblclick', (e) => {
          e.stopPropagation();
          this._selectKeyframe(layer.id, i);
        });

        track.appendChild(diamond);
      }

      this._tracksEl.appendChild(track);
    }
  }

  _renderSectionMarkers() {
    this._sectionMarkersEl.innerHTML = '';

    for (const section of this._sectionMarkers) {
      const marker = document.createElement('div');
      marker.className = 'timeline-section-marker';
      marker.style.left = `${section.startPercent * this._zoomLevel}%`;
      marker.style.width = `${(section.endPercent - section.startPercent) * this._zoomLevel}%`;

      const label = document.createElement('span');
      label.className = 'section-marker-label';
      label.textContent = section.title;
      marker.appendChild(label);

      this._sectionMarkersEl.appendChild(marker);
    }
  }

  // ─── Public API ────────────────────────────────────────────────────────
  getSelectedKeyframe() {
    return this._selectedKeyframe;
  }

  refresh() {
    this._render();
  }

  destroy() {
    this.container.innerHTML = '';
  }
}

export default TimelineUI;
