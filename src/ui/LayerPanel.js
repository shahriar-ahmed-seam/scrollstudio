/**
 * LayerPanel — Left sidebar showing all layers in the current scene,
 * with reorder, visibility toggle, lock, and grouping capabilities.
 */

export class LayerPanel {
  /**
   * @param {HTMLElement} container
   * @param {Object} options
   * @param {Function} options.onLayerSelect    Called with layerId
   * @param {Function} options.onLayerReorder   Called with {layerId, newIndex}
   * @param {Function} options.onLayerToggle    Called with {layerId, visible}
   * @param {Function} options.onLayerLock      Called with {layerId, locked}
   * @param {Function} options.onLayerDelete    Called with layerId
   * @param {Function} options.onLayerAdd       Called when add button clicked
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this._layers = [];
    this._sections = [];
    this._selectedLayerId = null;
    this._visibilityState = new Map();
    this._lockState = new Map();

    this._build();
  }

  _build() {
    this.container.innerHTML = '';
    this.container.classList.add('layer-panel');

    // Header
    const header = document.createElement('div');
    header.className = 'lp-header';
    header.innerHTML = `
      <div class="lp-title">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style="margin-right:6px">
          <path d="M8 1L14 4.5V11.5L8 15L2 11.5V4.5L8 1Z" stroke="currentColor" stroke-width="1.5" fill="none"/>
          <path d="M8 5L12 7.5V12L8 14.5L4 12V7.5L8 5Z" stroke="currentColor" stroke-width="1" fill="none" opacity="0.5"/>
        </svg>
        Layers
      </div>
      <div class="lp-actions">
        <button class="lp-btn lp-btn-add" title="Add Layer">+</button>
      </div>
    `;

    this.container.appendChild(header);

    // Search
    const search = document.createElement('div');
    search.className = 'lp-search';
    search.innerHTML = `<input type="text" placeholder="Filter layers..." class="lp-search-input" />`;
    this.container.appendChild(search);
    this._searchInput = search.querySelector('input');
    this._searchInput.addEventListener('input', () => this._renderLayers());

    // Layers list
    const list = document.createElement('div');
    list.className = 'lp-list';
    this._listEl = list;
    this.container.appendChild(list);

    // Scene selector at bottom
    const sceneSel = document.createElement('div');
    sceneSel.className = 'lp-scene-selector';
    this._sceneSelEl = sceneSel;
    this.container.appendChild(sceneSel);

    // Events
    header.querySelector('.lp-btn-add').addEventListener('click', () => {
      if (this.options.onLayerAdd) this.options.onLayerAdd();
    });
  }

  setLayers(layers) {
    this._layers = layers;
    // Initialize visibility and lock state
    for (const layer of layers) {
      if (!this._visibilityState.has(layer.id)) this._visibilityState.set(layer.id, true);
      if (!this._lockState.has(layer.id)) this._lockState.set(layer.id, false);
    }
    this._renderLayers();
  }

  setSections(sections) {
    this._sections = sections;
    this._renderLayers();
  }

  setSelectedLayer(layerId) {
    this._selectedLayerId = layerId;
    this._highlightSelected();
  }

  setScenes(scenes, currentSceneId) {
    this._sceneSelEl.innerHTML = '';
    const label = document.createElement('div');
    label.className = 'lp-scene-label';
    label.textContent = 'Scene:';

    const select = document.createElement('select');
    select.className = 'lp-scene-select';
    for (const scene of scenes) {
      const opt = document.createElement('option');
      opt.value = scene.id;
      opt.textContent = scene.name;
      if (scene.id === currentSceneId) opt.selected = true;
      select.appendChild(opt);
    }

    select.addEventListener('change', () => {
      if (this.options.onSceneChange) this.options.onSceneChange(select.value);
    });

    this._sceneSelEl.appendChild(label);
    this._sceneSelEl.appendChild(select);
  }

  _renderLayers() {
    this._listEl.innerHTML = '';
    const filter = this._searchInput?.value?.toLowerCase() || '';

    // Group layers by section
    const grouped = new Map();
    for (const section of this._sections) {
      grouped.set(section.id, { section, layers: [] });
    }

    for (const layer of this._layers) {
      const group = grouped.get(layer.sectionId);
      if (group) {
        if (!filter || layer.name.toLowerCase().includes(filter)) {
          group.layers.push(layer);
        }
      }
    }

    for (const [sectionId, { section, layers }] of grouped) {
      if (layers.length === 0 && filter) continue;

      // Section header
      const sectionHeader = document.createElement('div');
      sectionHeader.className = 'lp-section-header';
      sectionHeader.innerHTML = `
        <span class="lp-section-chevron">▼</span>
        <span class="lp-section-name">${section.title}</span>
        <span class="lp-section-count">${layers.length}</span>
      `;
      this._listEl.appendChild(sectionHeader);

      let collapsed = false;
      sectionHeader.addEventListener('click', () => {
        collapsed = !collapsed;
        sectionHeader.querySelector('.lp-section-chevron').textContent = collapsed ? '▶' : '▼';
        const items = this._listEl.querySelectorAll(`.lp-layer-item[data-section-id="${sectionId}"]`);
        items.forEach(el => el.style.display = collapsed ? 'none' : '');
      });

      // Layer items
      for (const layer of layers) {
        const item = document.createElement('div');
        item.className = 'lp-layer-item';
        item.dataset.layerId = layer.id;
        item.dataset.sectionId = sectionId;
        if (layer.id === this._selectedLayerId) item.classList.add('selected');

        const visible = this._visibilityState.get(layer.id) !== false;
        const locked = this._lockState.get(layer.id) === true;

        item.innerHTML = `
          <span class="lp-layer-icon">${this._getIcon(layer.type)}</span>
          <span class="lp-layer-name" title="${layer.name}">${layer.name}</span>
          <div class="lp-layer-actions">
            <button class="lp-layer-btn lp-vis-btn ${visible ? 'active' : ''}" title="Toggle visibility">
              ${visible ? '👁' : '👁‍🗨'}
            </button>
            <button class="lp-layer-btn lp-lock-btn ${locked ? 'active' : ''}" title="Toggle lock">
              ${locked ? '🔒' : '🔓'}
            </button>
          </div>
        `;

        // Select
        item.addEventListener('click', (e) => {
          if (e.target.closest('.lp-layer-btn')) return;
          this._selectedLayerId = layer.id;
          this._highlightSelected();
          if (this.options.onLayerSelect) this.options.onLayerSelect(layer.id);
        });

        // Visibility
        item.querySelector('.lp-vis-btn').addEventListener('click', () => {
          const newVis = !this._visibilityState.get(layer.id);
          this._visibilityState.set(layer.id, newVis);
          this._renderLayers();
          if (this.options.onLayerToggle) this.options.onLayerToggle({ layerId: layer.id, visible: newVis });
        });

        // Lock
        item.querySelector('.lp-lock-btn').addEventListener('click', () => {
          const newLock = !this._lockState.get(layer.id);
          this._lockState.set(layer.id, newLock);
          this._renderLayers();
          if (this.options.onLayerLock) this.options.onLayerLock({ layerId: layer.id, locked: newLock });
        });

        // Context menu (right-click)
        item.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          this._showContextMenu(e, layer);
        });

        this._listEl.appendChild(item);
      }
    }
  }

  _getIcon(type) {
    const map = { text: 'T', shape: '◆', image: '🖼', video: '▶' };
    return `<span class="layer-type-icon layer-type-${type}">${map[type] || '?'}</span>`;
  }

  _highlightSelected() {
    const items = this._listEl.querySelectorAll('.lp-layer-item');
    items.forEach(el => {
      el.classList.toggle('selected', el.dataset.layerId === this._selectedLayerId);
    });
  }

  _showContextMenu(e, layer) {
    // Remove existing
    const existing = document.querySelector('.lp-context-menu');
    if (existing) existing.remove();

    const menu = document.createElement('div');
    menu.className = 'lp-context-menu';
    menu.style.left = `${e.pageX}px`;
    menu.style.top = `${e.pageY}px`;
    menu.innerHTML = `
      <div class="lp-ctx-item" data-action="duplicate">Duplicate Layer</div>
      <div class="lp-ctx-item" data-action="rename">Rename</div>
      <div class="lp-ctx-separator"></div>
      <div class="lp-ctx-item lp-ctx-danger" data-action="delete">Delete Layer</div>
    `;

    menu.addEventListener('click', (ev) => {
      const action = ev.target.dataset.action;
      if (action === 'delete' && this.options.onLayerDelete) {
        this.options.onLayerDelete(layer.id);
      }
      menu.remove();
    });

    document.body.appendChild(menu);
    setTimeout(() => {
      document.addEventListener('click', () => menu.remove(), { once: true });
    }, 0);
  }

  refresh() { this._renderLayers(); }
  destroy() { this.container.innerHTML = ''; }
}

export default LayerPanel;
