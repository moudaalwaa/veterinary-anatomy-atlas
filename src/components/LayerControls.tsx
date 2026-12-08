import React from 'react'
import { Bone, Dumbbell, GitBranch, Layers, MousePointer2, EyeOff, Droplet, Scan, MapPin } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { LayerType } from '../types/anatomy'

const LAYER_CONFIG: Record<LayerType, { label: string; icon: React.ReactNode; color: string; description: string }> = {
  bones: { label: 'Bones', icon: <Bone size={14} />, color: '#f5f0e8', description: 'Skeletal structures' },
  muscles: { label: 'Muscles', icon: <Dumbbell size={14} />, color: '#c0392b', description: 'Muscular system' },
  joints: { label: 'Joints & Ligaments', icon: <GitBranch size={14} />, color: '#f39c12', description: 'Articulations and ligaments' },
  tendons: { label: 'Tendons', icon: <Layers size={14} />, color: '#e67e22', description: 'Tendinous structures' },
  neurovascular: { label: 'Nerves & Vessels', icon: <Layers size={14} />, color: '#e74c3c', description: 'Arteries, veins and nerves' },
}

const DISSECT_TOOLS: { id: 'select' | 'hide' | 'fade'; label: string; icon: React.ReactNode; hint: string }[] = [
  { id: 'select', label: 'Select', icon: <MousePointer2 size={14} />, hint: 'Click a structure to open it' },
  { id: 'hide', label: 'Hide', icon: <EyeOff size={14} />, hint: 'Click a structure to hide it' },
  { id: 'fade', label: 'Fade', icon: <Droplet size={14} />, hint: 'Click a structure to fade it to a ghost' },
]

export function LayerControls({ activeLayers }: { activeLayers: LayerType[] }) {
  const {
    toggleLayer,
    viewer,
    setDissectTool,
    toggleXray,
    toggleAttachments,
    setExplodeFactor,
  } = useAppStore()

  const layerOrder: LayerType[] = ['bones', 'muscles', 'joints', 'tendons', 'neurovascular']

  return (
    <div className="layer-controls" role="group" aria-label="Anatomical layer controls">
      {layerOrder.map((layer) => {
        const config = LAYER_CONFIG[layer]
        const isActive = activeLayers.includes(layer)

        return (
          <label key={layer} className="layer-control-item" title={config.description}>
            <input
              type="checkbox"
              className="layer-control-checkbox"
              checked={isActive}
              onChange={() => toggleLayer(layer)}
              aria-label={`Toggle ${config.label} layer`}
            />
            <span
              className="layer-control-color"
              style={{ backgroundColor: isActive ? config.color : 'transparent' }}
            />
            <span className="layer-control-label">
              {config.icon}
              {config.label}
            </span>
          </label>
        )
      })}

      <div className="layer-control-divider" />

      {/* Dissect mode: what a click in the 3D view does. */}
      <div className="dissect-tools" role="group" aria-label="Dissect tool">
        {DISSECT_TOOLS.map((tool) => (
          <button
            key={tool.id}
            className={`tool-btn ${viewer.dissectTool === tool.id ? 'active' : ''}`}
            onClick={() => setDissectTool(tool.id)}
            title={tool.hint}
            aria-pressed={viewer.dissectTool === tool.id}
          >
            {tool.icon}
            <span>{tool.label}</span>
          </button>
        ))}
      </div>

      <label className="layer-control-item" title="Fade everything except the selected structure">
        <input
          type="checkbox"
          className="layer-control-checkbox"
          checked={viewer.xrayMode}
          onChange={toggleXray}
          aria-label="Toggle X-ray mode"
        />
        <span className="layer-control-label">
          <Scan size={14} />
          X-ray
        </span>
      </label>

      <label
        className="layer-control-item"
        title="Show muscle origin (amber) and insertion (teal) markers"
      >
        <input
          type="checkbox"
          className="layer-control-checkbox"
          checked={viewer.showAttachments}
          onChange={toggleAttachments}
          aria-label="Toggle muscle attachment markers"
        />
        <span className="layer-control-label">
          <MapPin size={14} />
          Attachments
        </span>
      </label>

      <div className="explode-row">
        <span className="layer-control-label">Explode</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.1}
          value={viewer.explodeFactor}
          onChange={(e) => setExplodeFactor(parseFloat(e.target.value))}
          aria-label="Explode view"
          className="explode-slider"
        />
        <span className="explode-value">{Math.round(viewer.explodeFactor * 100)}%</span>
      </div>
    </div>
  )
}
