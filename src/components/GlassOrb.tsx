import { useEffect, useRef } from 'react'

export default function GlassOrb() {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let disposed = false
    let frame = 0
    let observer: IntersectionObserver | undefined
    let resizeObserver: ResizeObserver | undefined
    let renderer: import('three').WebGLRenderer | undefined
    let cleanup: (() => void) | undefined

    void import('three').then((THREE) => {
      if (disposed || !host) return

      try {
        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100)
        camera.position.z = 6.2

        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: window.devicePixelRatio <= 1.5,
          powerPreference: 'low-power',
        })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
        renderer.setSize(host.clientWidth, host.clientHeight, false)
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.setClearColor(0x000000, 0)
        renderer.domElement.setAttribute('aria-hidden', 'true')
        host.prepend(renderer.domElement)

        scene.add(new THREE.AmbientLight(0xffe6ad, 2.1))
        const keyLight = new THREE.PointLight(0xffd36b, 44, 20)
        keyLight.position.set(3.2, 3.8, 4)
        scene.add(keyLight)
        const rimLight = new THREE.PointLight(0xff9f3f, 27, 18)
        rimLight.position.set(-3.2, -1.5, 2)
        scene.add(rimLight)

        const orb = new THREE.Group()
        scene.add(orb)

        const glass = new THREE.MeshPhysicalMaterial({
          color: 0xf1d27a,
          metalness: 0.24,
          roughness: 0.07,
          transmission: 0.42,
          thickness: 1.35,
          clearcoat: 1,
          clearcoatRoughness: 0.12,
          transparent: true,
          opacity: 0.88,
        })
        const core = new THREE.Mesh(
          new THREE.IcosahedronGeometry(1.28, 2),
          glass,
        )
        orb.add(core)

        const inner = new THREE.Mesh(
          new THREE.SphereGeometry(0.7, 40, 40),
          new THREE.MeshPhysicalMaterial({
            color: 0xffe6a1,
            emissive: 0xb78222,
            emissiveIntensity: 0.42,
            roughness: 0.22,
            metalness: 0.16,
          }),
        )
        inner.position.set(0.11, -0.02, 0.08)
        orb.add(inner)

        const ringMaterial = new THREE.MeshStandardMaterial({
          color: 0xffedb5,
          metalness: 0.72,
          roughness: 0.2,
          transparent: true,
          opacity: 0.8,
        })
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.68, 0.018, 12, 120),
          ringMaterial,
        )
        ring.rotation.set(0.87, 0.26, -0.44)
        orb.add(ring)

        const secondRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.93, 0.009, 8, 120),
          new THREE.MeshBasicMaterial({
            color: 0xffd977,
            transparent: true,
            opacity: 0.6,
          }),
        )
        secondRing.rotation.set(1.13, -0.46, 0.35)
        orb.add(secondRing)

        const halo = new THREE.Mesh(
          new THREE.SphereGeometry(2.05, 32, 32),
          new THREE.MeshBasicMaterial({
            color: 0xe9bd58,
            transparent: true,
            opacity: 0.055,
          }),
        )
        orb.add(halo)

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
        let visible = true
        let pointerX = 0
        let pointerY = 0
        const onPointerMove = (event: PointerEvent) => {
          const bounds = host.getBoundingClientRect()
          pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.18
          pointerY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.14
        }
        host.addEventListener('pointermove', onPointerMove, { passive: true })

        const render = (time = 0) => {
          if (!visible || disposed) return
          const seconds = time * 0.00028
          if (!reducedMotion.matches) {
            orb.rotation.y = Math.sin(seconds) * 0.19 + pointerX
            orb.rotation.x = Math.cos(seconds * 0.8) * 0.08 + pointerY
            core.rotation.y = seconds * 0.45
            ring.rotation.z = -0.44 + Math.sin(seconds * 0.7) * 0.035
          }
          renderer?.render(scene, camera)
          if (!reducedMotion.matches) frame = requestAnimationFrame(render)
        }
        const onMotionChange = () => render()

        const resize = () => {
          if (!host.clientWidth || !host.clientHeight) return
          camera.aspect = host.clientWidth / host.clientHeight
          camera.updateProjectionMatrix()
          renderer?.setSize(host.clientWidth, host.clientHeight, false)
          render()
        }

        resizeObserver = new ResizeObserver(resize)
        resizeObserver.observe(host)
        observer = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting
          if (visible) render()
          else cancelAnimationFrame(frame)
        })
        observer.observe(host)
        reducedMotion.addEventListener('change', onMotionChange)
        render()

        cleanup = () => {
          host.removeEventListener('pointermove', onPointerMove)
          reducedMotion.removeEventListener('change', onMotionChange)
          scene.traverse((object) => {
            if (object instanceof THREE.Mesh) {
              object.geometry.dispose()
              const materials = Array.isArray(object.material)
                ? object.material
                : [object.material]
              materials.forEach((material) => material.dispose())
            }
          })
          renderer?.dispose()
          renderer?.domElement.remove()
        }
      } catch (error) {
        console.warn('The 3D illustration could not start; the CSS artwork remains visible.', error)
      }
    }).catch((error: unknown) => {
      console.warn('The 3D illustration module failed to load.', error)
    })

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer?.disconnect()
      resizeObserver?.disconnect()
      cleanup?.()
    }
  }, [])

  return (
    <div className="orb-stage" ref={hostRef} aria-hidden="true">
      <div className="orb-fallback" />
      <span className="orb-star orb-star--one">✳</span>
      <span className="orb-star orb-star--two">✦</span>
    </div>
  )
}
