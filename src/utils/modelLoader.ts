// 3D Model Loader for Anatomical Structures
// Handles GLB/gltf loading with fallback to illustrations

import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { ModelAsset } from '../types/anatomy'

interface LoadedModel {
  scene: THREE.Group
  meshes: Map<string, THREE.Mesh>
  animations: THREE.AnimationClip[]
  asset: ModelAsset
}

interface ModelLoadResult {
  success: boolean
  model?: LoadedModel
  error?: string
  fallbackUsed?: boolean
}

class AnatomicalModelLoader {
  private loader: GLTFLoader
  private cache: Map<string, LoadedModel> = new Map()
  private loadingPromises: Map<string, Promise<ModelLoadResult>> = new Map()
  private basePath: string

  constructor(basePath: string = '/models') {
    this.loader = new GLTFLoader()
    this.basePath = basePath
  }

  async loadModel(asset: ModelAsset): Promise<ModelLoadResult> {
    const cacheKey = asset.path

    // Return cached model if available
    if (this.cache.has(cacheKey)) {
      return { success: true, model: this.cache.get(cacheKey)! }
    }

    // Return existing loading promise if already loading
    if (this.loadingPromises.has(cacheKey)) {
      return this.loadingPromises.get(cacheKey)!
    }

    // Start loading
    const loadPromise = this.loadModelInternal(asset)
    this.loadingPromises.set(cacheKey, loadPromise)

    try {
      const result = await loadPromise
      this.loadingPromises.delete(cacheKey)
      return result
    } catch (error) {
      this.loadingPromises.delete(cacheKey)
      throw error
    }
  }

  private async loadModelInternal(asset: ModelAsset): Promise<ModelLoadResult> {
    const fullPath = `${this.basePath}${asset.path}`

    try {
      const gltf = await this.loadGLTF(fullPath)

      // Process the model
      const model = this.processModel(gltf, asset)

      // Cache the model
      this.cache.set(asset.path, model)

      return { success: true, model }
    } catch (error) {
      console.warn(`Failed to load 3D model ${fullPath}:`, error)

      // Try fallback illustration
      if (asset.fallbackIllustration) {
        try {
          const fallbackModel = await this.createFallbackModel(asset)
          this.cache.set(asset.path, fallbackModel)
          return { success: true, model: fallbackModel, fallbackUsed: true }
        } catch (fallbackError) {
          console.error(`Fallback also failed for ${asset.path}:`, fallbackError)
        }
      }

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        fallbackUsed: false
      }
    }
  }

  private loadGLTF(url: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.loader.load(
        url,
        resolve,
        (progress) => {
          // Progress callback
          if (progress.lengthComputable) {
            const percent = (progress.loaded / progress.total) * 100
            console.log(`Loading ${url}: ${percent.toFixed(1)}%`)
          }
        },
        reject
      )
    })
  }

  private processModel(gltf: any, asset: ModelAsset): LoadedModel {
    const scene = gltf.scene
    const meshes = new Map<string, THREE.Mesh>()

    // Traverse and collect meshes
    scene.traverse((child: THREE.Object3D) => {
      if (child instanceof THREE.Mesh) {
        // Apply scale
        child.scale.setScalar(asset.scale)

        // Ensure proper material
        if (child.material instanceof THREE.MeshStandardMaterial) {
          child.material.metalness = 0.1
          child.material.roughness = 0.7
        }

        // Store by name
        const name = child.name || `mesh_${meshes.size}`
        meshes.set(name, child)

        // Enable shadows
        child.castShadow = true
        child.receiveShadow = true
      }
    })

    // Center the model
    const box = new THREE.Box3().setFromObject(scene)
    const center = box.getCenter(new THREE.Vector3())
    scene.position.sub(center)

    return {
      scene,
      meshes,
      animations: gltf.animations || [],
      asset
    }
  }

  private async createFallbackModel(asset: ModelAsset): Promise<LoadedModel> {
    // Create a simple geometric representation based on structure type
    const group = new THREE.Group()
    const meshes = new Map<string, THREE.Mesh>()

    // Determine color from asset or use default
    const color = this.getDefaultColor(asset.path)

    // Create a simple placeholder geometry
    const geometry = new THREE.BoxGeometry(1, 1, 1)
    const material = new THREE.MeshStandardMaterial({
      color,
      metalness: 0.1,
      roughness: 0.7,
      transparent: true,
      opacity: 0.8
    })

    const mesh = new THREE.Mesh(geometry, material)
    mesh.name = 'fallback_placeholder'
    meshes.set('fallback_placeholder', mesh)
    group.add(mesh)

    // Add label
    const labelGeometry = new THREE.PlaneGeometry(2, 0.5)
    const labelMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide
    })
    const label = new THREE.Mesh(labelGeometry, labelMaterial)
    label.name = 'label'
    label.position.y = 1.5
    group.add(label)

    return {
      scene: group,
      meshes,
      animations: [],
      asset
    }
  }

  private getDefaultColor(path: string): number {
    if (path.includes('bone') || path.includes('scapula') || path.includes('humerus') ||
        path.includes('radius') || path.includes('ulna') || path.includes('carpal') ||
        path.includes('metacarpal') || path.includes('phalanx')) {
      return 0xf5f0e8 // Bone color
    }
    if (path.includes('muscle')) {
      return 0xc0392b // Muscle color
    }
    if (path.includes('joint') || path.includes('ligament')) {
      return 0xf39c12 // Joint/ligament color
    }
    return 0x888888
  }

  // Get individual mesh by name
  getMesh(modelPath: string, meshName: string): THREE.Mesh | undefined {
    const model = this.cache.get(modelPath)
    return model?.meshes.get(meshName)
  }

  // Clone a model for instancing
  cloneModel(modelPath: string): THREE.Group | null {
    const model = this.cache.get(modelPath)
    if (!model) return null

    return model.scene.clone(true)
  }

  // Get all mesh names for a model
  getMeshNames(modelPath: string): string[] {
    const model = this.cache.get(modelPath)
    return model ? Array.from(model.meshes.keys()) : []
  }

  // Clear cache
  clearCache(): void {
    this.cache.clear()
    this.loadingPromises.clear()
  }

  // Preload models
  async preloadModels(assets: ModelAsset[]): Promise<void> {
    await Promise.all(
      assets.map(asset => this.loadModel(asset).catch(err => {
        console.warn(`Preload failed for ${asset.path}:`, err)
      }))
    )
  }
}

// Singleton instance
export const modelLoader = new AnatomicalModelLoader()

// React hook for using models
export function useAnatomicalModel(asset: ModelAsset | null) {
  // This would be a React hook using useState/useEffect
  // For now, return the loader interface
  return {
    load: () => asset ? modelLoader.loadModel(asset) : Promise.resolve({ success: false, error: 'No asset' }),
    getMesh: (name: string) => asset ? modelLoader.getMesh(asset.path, name) : undefined,
    clone: () => asset ? modelLoader.cloneModel(asset.path) : null,
  }
}

// Utility to create anatomical coordinate axes helper
export function createAnatomicalAxes(size: number = 2): THREE.Group {
  const group = new THREE.Group()

  // Cranial-Caudal (Red - X)
  const ccGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(size, 0, 0)
  ])
  const ccMaterial = new THREE.LineBasicMaterial({ color: 0xff0000 })
  const ccLine = new THREE.Line(ccGeometry, ccMaterial)
  group.add(ccLine)

  // Dorsal-Ventral/Palmar (Green - Y)
  const dvGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, size, 0)
  ])
  const dvMaterial = new THREE.LineBasicMaterial({ color: 0x00ff00 })
  const dvLine = new THREE.Line(dvGeometry, dvMaterial)
  group.add(dvLine)

  // Medial-Lateral (Blue - Z)
  const mlGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0, size)
  ])
  const mlMaterial = new THREE.LineBasicMaterial({ color: 0x0000ff })
  const mlLine = new THREE.Line(mlGeometry, mlMaterial)
  group.add(mlLine)

  return group
}

// Anatomical direction vectors
export const ANATOMICAL_DIRECTIONS = {
  cranial: new THREE.Vector3(1, 0, 0),
  caudal: new THREE.Vector3(-1, 0, 0),
  dorsal: new THREE.Vector3(0, 1, 0),
  palmar: new THREE.Vector3(0, -1, 0),
  proximal: new THREE.Vector3(0, 0, 1),
  distal: new THREE.Vector3(0, 0, -1),
  medial: new THREE.Vector3(0, 0, 1),  // Depends on side
  lateral: new THREE.Vector3(0, 0, -1) // Depends on side
} as const

export function getAnatomicalDirection(direction: string, side: 'left' | 'right'): THREE.Vector3 {
  switch (direction) {
    case 'cranial': return ANATOMICAL_DIRECTIONS.cranial
    case 'caudal': return ANATOMICAL_DIRECTIONS.caudal
    case 'dorsal': return ANATOMICAL_DIRECTIONS.dorsal
    case 'palmar': return ANATOMICAL_DIRECTIONS.palmar
    case 'proximal': return ANATOMICAL_DIRECTIONS.proximal
    case 'distal': return ANATOMICAL_DIRECTIONS.distal
    case 'medial': return side === 'left' ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 0, 1)
    case 'lateral': return side === 'left' ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 0, -1)
    default: return new THREE.Vector3(0, 0, 0)
  }
}