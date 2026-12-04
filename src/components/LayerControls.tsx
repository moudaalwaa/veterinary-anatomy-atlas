import React from 'react'
import { Bone, Dumbbell, GitBranch, Layers } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { LayerType } from '../types/anatomy'

const LAYER_CONFIG: Record<LayerType, { label: string; icon: React.ReactNode; color: string; description: string }> = {
  bones: { label: 'Bones', icon: <Bone size={14} />, color: '#f5f0e8', description: 'Skeletal structures' },
  muscles: { label: 'Muscles', icon: <Dumbbell size={14} />, color: '#c0392b', description: 'Muscular system' },
  joints: { label: 'Joints & Ligaments', icon: <GitBranch size={14} />, color: '#f39c12', description: 'Articulations and ligaments' },
  tendons: { label: 'Tendons', icon: <Layers size={14} />, color: '#e67e22', description: 'Tendinous structures' },
  neurovascular: { label: 'Nerves & Vessels', icon: <Layers size={14} />, color: '#e74c3c', description: 'Neurovascular bundles (future)' },
}

export function LayerControls({ activeLayers }: { activeLayers: LayerType[] }) {
  const { toggleLayer } = useAppStore()

  const layerOrder: LayerType[] = ['bones', 'muscles', 'joints', 'tendons', 'neurovascular']

  return (
    <div className="layer-controls" role="group" aria-label="Anatomical layer controls">
      {layerOrder.map((layer) => {
        const config = LAYER_CONFIG[layer]
        const isActive = activeLayers.includes(layer)
        const isFuture = layer === 'neurovascular'

        return (
          <label key={layer} className="layer-control-item" title={config.description}>
            <input
              type="checkbox"
              className="layer-control-checkbox"
              checked={isActive}
              onChange={() => toggleLayer(layer)}
              disabled={isFuture}
              aria-label={`Toggle ${config.label} layer`}
            />
            <span
              className="layer-control-color"
              style={{ backgroundColor: isActive ? config.color : 'transparent' }}
            />
            <span className="layer-control-label" style={{ opacity: isFuture ? 0.5 : 1 }}>
              {config.icon}
              {config.label}
              {isFuture && <span style={{ marginLeft: 'var(--space-1)', fontSize: '10px', color: 'var(--color-warning)' }}>(soon)</span>}
            </span>
          </label>
        )
      })}
    </div>
  )
}