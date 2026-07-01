/**
 * PropertiesPanel — Right sidebar for editing the properties of a selected keyframe.
 *
 * Shows all animatable CSS properties at the current keyframe, lets the user
 * change values, pick colors, choose easing curves, and see live preview.
 */

import { EasingPresets, CubicBezierEasing } from '../engine/CubicBezierEasing.js';

export class PropertiesPanel {
  /**
   * @param {HTMLElement} container
   * @param {Object} options
   * @param {Function} options.onPropertyChange  Called with {layerId, kfIndex, property, value}
   * @param {Function} options.onEasingChange    Called with {layerId, kfIndex, easing}
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this._currentLayer = null;
    this._currentKfIndex = null;
    this._currentKeyframe = null;
    this._build();
  }

  _build() {
    this.container.innerHTML = '';
    this.container.classList.add('props-panel');

    // Header
    const header = document.createElement('div');
    header.className = 'pp-header';
    header.innerHTML = `
      <div class="pp-title">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style="margin-right:6px">
          <path d="M12 2L14 4L5 13H3V11L12 2Z" stroke="currentColor" stroke-width="1.5" fill="none"/>
          <path d="M10 4L12 6" stroke="currentColor" stroke-width="1.5"/>
        </svg>
        Properties
      </div>
    `;
    this.container.appendChild(header);

    // Content area
    const content = document.createElement('div');
    content.className = 'pp-content';
    this._contentEl = content;
    this.container.appendChild(content);

    this._renderEmpty();
  }

  _renderEmpty() {
    this._contentEl.innerHTML = `
      <div class="pp-empty">
        <div class="pp-empty-icon">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="20" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.3"/>
            <path d="M18 24H30M24 18V30" stroke="currentColor" stroke-width="1.5" opacity="0.3"/>
          </svg>
        </div>
        <p class="pp-empty-text">Select a keyframe on the timeline to edit its properties</p>
      </div>
    `;
  }

  /**
   * Show properties for a specific keyframe.
   * @param {Object} layer       The full layer data
   * @param {number} kfIndex     Index of the keyframe in the layer's keyframes array
   * @param {Object} keyframe    The keyframe data object
   */
  setKeyframe(layer, kfIndex, keyframe) {
    this._currentLayer = layer;
    this._currentKfIndex = kfIndex;
    this._currentKeyframe = keyframe;
    this._render();
  }

  clear() {
    this._currentLayer = null;
    this._currentKfIndex = null;
    this._currentKeyframe = null;
    this._renderEmpty();
  }

  _render() {
    if (!this._currentKeyframe) return this._renderEmpty();
    const kf = this._currentKeyframe;
    const layer = this._currentLayer;

    this._contentEl.innerHTML = '';

    // ── Keyframe Info ────────────────────────────────────────────────
    const infoSection = this._createSection('Keyframe', `
      <div class="pp-field">
        <label>Layer</label>
        <span class="pp-value-display">${layer.name}</span>
      </div>
      <div class="pp-field">
        <label>Scroll Position</label>
        <div class="pp-input-group">
          <input type="range" class="pp-range" min="0" max="100" step="0.5" 
                 value="${kf.scrollPercent}" data-prop="scrollPercent" />
          <input type="number" class="pp-number" min="0" max="100" step="0.5"
                 value="${kf.scrollPercent}" data-prop="scrollPercent" />
          <span class="pp-unit">%</span>
        </div>
      </div>
    `);
    this._contentEl.appendChild(infoSection);

    // Bind scroll position inputs
    const rangeInput = infoSection.querySelector('input[type="range"]');
    const numInput = infoSection.querySelector('input[type="number"]');
    rangeInput.addEventListener('input', () => {
      numInput.value = rangeInput.value;
      this._emitChange('scrollPercent', parseFloat(rangeInput.value));
    });
    numInput.addEventListener('change', () => {
      rangeInput.value = numInput.value;
      this._emitChange('scrollPercent', parseFloat(numInput.value));
    });

    // ── Easing ───────────────────────────────────────────────────────
    const easingSection = this._createSection('Easing', '');
    const easingContent = document.createElement('div');
    easingContent.className = 'pp-easing-picker';

    // Preset buttons
    const presetGrid = document.createElement('div');
    presetGrid.className = 'pp-easing-grid';
    
    const presets = [
      { name: 'linear', label: 'Linear' },
      { name: 'ease', label: 'Ease' },
      { name: 'easeIn', label: 'Ease In' },
      { name: 'easeOut', label: 'Ease Out' },
      { name: 'easeInOut', label: 'In-Out' },
      { name: 'smooth', label: 'Smooth' },
      { name: 'springy', label: 'Spring' },
      { name: 'snap', label: 'Snap' },
      { name: 'dramaticIn', label: 'Dramatic In' },
      { name: 'dramaticOut', label: 'Dramatic Out' },
      { name: 'scrollReveal', label: 'Scroll Reveal' },
      { name: 'scrollFade', label: 'Scroll Fade' },
    ];

    const currentEasing = typeof kf.easing === 'string' ? kf.easing : 'ease';

    for (const preset of presets) {
      const btn = document.createElement('button');
      btn.className = 'pp-easing-btn' + (currentEasing === preset.name ? ' active' : '');
      btn.textContent = preset.label;
      btn.dataset.easing = preset.name;

      // Draw mini curve
      const canvas = document.createElement('canvas');
      canvas.width = 48;
      canvas.height = 24;
      canvas.className = 'pp-easing-preview';
      this._drawEasingCurve(canvas, EasingPresets[preset.name]);

      btn.prepend(canvas);
      btn.addEventListener('click', () => {
        presetGrid.querySelectorAll('.pp-easing-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (this.options.onEasingChange) {
          this.options.onEasingChange({
            layerId: this._currentLayer.id,
            kfIndex: this._currentKfIndex,
            easing: preset.name,
          });
        }
      });

      presetGrid.appendChild(btn);
    }

    easingContent.appendChild(presetGrid);
    easingSection.querySelector('.pp-section-content').appendChild(easingContent);
    this._contentEl.appendChild(easingSection);

    // ── CSS Properties ───────────────────────────────────────────────
    const props = kf.properties || {};
    const propsSection = this._createSection('CSS Properties', '');
    const propsContent = propsSection.querySelector('.pp-section-content');

    for (const [prop, value] of Object.entries(props)) {
      const fieldEl = this._createPropertyField(prop, value);
      propsContent.appendChild(fieldEl);
    }

    // Add property button
    const addPropBtn = document.createElement('button');
    addPropBtn.className = 'pp-add-prop-btn';
    addPropBtn.innerHTML = '+ Add Property';
    addPropBtn.addEventListener('click', () => this._showAddPropertyDialog(propsContent));
    propsContent.appendChild(addPropBtn);

    this._contentEl.appendChild(propsSection);

    // ── Layer Metadata ───────────────────────────────────────────────
    const metaSection = this._createSection('Layer Info', `
      <div class="pp-field">
        <label>Type</label>
        <span class="pp-value-display pp-type-badge pp-type-${layer.type}">${layer.type}</span>
      </div>
      <div class="pp-field">
        <label>Section</label>
        <span class="pp-value-display">${layer.sectionId}</span>
      </div>
      ${layer.content ? `
      <div class="pp-field">
        <label>Content</label>
        <input type="text" class="pp-text-input" value="${this._escapeHtml(layer.content)}" data-prop="content" />
      </div>` : ''}
    `);
    this._contentEl.appendChild(metaSection);
  }

  _createSection(title, innerHTML) {
    const section = document.createElement('div');
    section.className = 'pp-section';

    const header = document.createElement('div');
    header.className = 'pp-section-header';
    header.innerHTML = `
      <span class="pp-section-chevron">▼</span>
      <span class="pp-section-title">${title}</span>
    `;

    const content = document.createElement('div');
    content.className = 'pp-section-content';
    content.innerHTML = innerHTML;

    header.addEventListener('click', () => {
      const collapsed = content.style.display === 'none';
      content.style.display = collapsed ? '' : 'none';
      header.querySelector('.pp-section-chevron').textContent = collapsed ? '▼' : '▶';
    });

    section.appendChild(header);
    section.appendChild(content);
    return section;
  }

  _createPropertyField(prop, value) {
    const field = document.createElement('div');
    field.className = 'pp-field pp-css-field';

    const label = document.createElement('label');
    label.textContent = this._formatPropName(prop);
    label.title = prop;
    field.appendChild(label);

    if (prop === 'opacity') {
      const input = document.createElement('input');
      input.type = 'range';
      input.className = 'pp-range pp-range-opacity';
      input.min = '0';
      input.max = '1';
      input.step = '0.01';
      input.value = typeof value === 'object' ? value.value : value;

      const numInput = document.createElement('input');
      numInput.type = 'number';
      numInput.className = 'pp-number';
      numInput.min = '0';
      numInput.max = '1';
      numInput.step = '0.01';
      numInput.value = typeof value === 'object' ? value.value : value;

      input.addEventListener('input', () => {
        numInput.value = input.value;
        this._emitPropertyChange(prop, parseFloat(input.value));
      });
      numInput.addEventListener('change', () => {
        input.value = numInput.value;
        this._emitPropertyChange(prop, parseFloat(numInput.value));
      });

      const wrapper = document.createElement('div');
      wrapper.className = 'pp-input-group';
      wrapper.appendChild(input);
      wrapper.appendChild(numInput);
      field.appendChild(wrapper);

    } else if (this._isColorProp(prop)) {
      const strVal = typeof value === 'string' ? value : 'rgba(0,0,0,1)';
      const colorInput = document.createElement('input');
      colorInput.type = 'color';
      colorInput.className = 'pp-color-input';
      colorInput.value = this._toHexColor(strVal);

      const textInput = document.createElement('input');
      textInput.type = 'text';
      textInput.className = 'pp-text-input';
      textInput.value = strVal;

      colorInput.addEventListener('input', () => {
        textInput.value = colorInput.value;
        this._emitPropertyChange(prop, colorInput.value);
      });
      textInput.addEventListener('change', () => {
        this._emitPropertyChange(prop, textInput.value);
      });

      const wrapper = document.createElement('div');
      wrapper.className = 'pp-input-group';
      wrapper.appendChild(colorInput);
      wrapper.appendChild(textInput);
      field.appendChild(wrapper);

    } else if (prop === 'transform' || prop === 'filter') {
      const textInput = document.createElement('textarea');
      textInput.className = 'pp-textarea';
      textInput.value = typeof value === 'string' ? value : JSON.stringify(value);
      textInput.rows = 2;
      textInput.addEventListener('change', () => {
        this._emitPropertyChange(prop, textInput.value);
      });
      field.appendChild(textInput);

    } else {
      const textInput = document.createElement('input');
      textInput.type = 'text';
      textInput.className = 'pp-text-input';
      textInput.value = typeof value === 'object' ? `${value.value}${value.unit || ''}` : String(value);
      textInput.addEventListener('change', () => {
        this._emitPropertyChange(prop, textInput.value);
      });
      field.appendChild(textInput);
    }

    // Remove button
    const removeBtn = document.createElement('button');
    removeBtn.className = 'pp-remove-prop';
    removeBtn.textContent = '×';
    removeBtn.title = `Remove ${prop}`;
    removeBtn.addEventListener('click', () => {
      this._emitPropertyChange(prop, undefined); // signal removal
      field.remove();
    });
    field.appendChild(removeBtn);

    return field;
  }

  _showAddPropertyDialog(container) {
    const commonProps = [
      'opacity', 'transform', 'backgroundColor', 'color',
      'filter', 'width', 'height', 'top', 'left',
      'fontSize', 'letterSpacing', 'borderRadius', 'borderColor',
      'boxShadow', 'padding', 'margin',
    ];

    const dialog = document.createElement('div');
    dialog.className = 'pp-add-dialog';
    dialog.innerHTML = `
      <input type="text" class="pp-text-input" placeholder="Property name..." list="prop-suggestions" />
      <datalist id="prop-suggestions">
        ${commonProps.map(p => `<option value="${p}">`).join('')}
      </datalist>
      <button class="pp-add-confirm">Add</button>
    `;

    const input = dialog.querySelector('input');
    const btn = dialog.querySelector('button');

    btn.addEventListener('click', () => {
      const propName = input.value.trim();
      if (propName) {
        this._emitPropertyChange(propName, propName === 'opacity' ? 1 : '0px');
        dialog.remove();
        this._render(); // re-render to show new field
      }
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') btn.click();
      if (e.key === 'Escape') dialog.remove();
    });

    container.appendChild(dialog);
    input.focus();
  }

  _drawEasingCurve(canvas, easingFn) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const padding = 2;

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(120, 180, 255, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();

    for (let x = 0; x <= w; x++) {
      const t = x / w;
      const y = easingFn.solve(t);
      const px = padding + t * (w - 2 * padding);
      const py = (h - padding) - y * (h - 2 * padding);
      if (x === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  _emitChange(prop, value) {
    if (this.options.onPropertyChange) {
      this.options.onPropertyChange({
        layerId: this._currentLayer?.id,
        kfIndex: this._currentKfIndex,
        property: prop,
        value,
      });
    }
  }

  _emitPropertyChange(prop, value) {
    if (this.options.onPropertyChange) {
      this.options.onPropertyChange({
        layerId: this._currentLayer?.id,
        kfIndex: this._currentKfIndex,
        property: `properties.${prop}`,
        value,
      });
    }
  }

  _isColorProp(prop) {
    return ['color', 'backgroundColor', 'borderColor', 'outlineColor',
            'textDecorationColor', 'fill', 'stroke'].includes(prop);
  }

  _toHexColor(str) {
    if (str.startsWith('#')) return str.slice(0, 7);
    const m = str.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
    if (m) {
      return '#' + [m[1], m[2], m[3]].map(n => parseInt(n).toString(16).padStart(2, '0')).join('');
    }
    return '#000000';
  }

  _formatPropName(prop) {
    return prop.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase()).trim();
  }

  _escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }

  refresh() { this._render(); }
  destroy() { this.container.innerHTML = ''; }
}

export default PropertiesPanel;
