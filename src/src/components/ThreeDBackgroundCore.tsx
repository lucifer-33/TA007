import React, { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Sphere, MeshDistortMaterial, Float } from '@react-three/drei'
import * as THREE from 'three'

// Animated particle field component
function ParticleField() {
    const particlesRef = useRef<THREE.Points>(null)
    const particleCount = 1000

    // Generate random particle positions
    const particles = useMemo(() => {
        const positions = new Float32Array(particleCount * 3)
        const colors = new Float32Array(particleCount * 3)

        for (let i = 0; i < particleCount; i++) {
            // Random positions in a sphere
            positions[i * 3] = (Math.random() - 0.5) * 20
            positions[i * 3 + 1] = (Math.random() - 0.5) * 20
            positions[i * 3 + 2] = (Math.random() - 0.5) * 20

            // Color gradient from orange to blue
            const mixRatio = Math.random()
            colors[i * 3] = 0.98 * (1 - mixRatio) + 0.23 * mixRatio // R
            colors[i * 3 + 1] = 0.57 * (1 - mixRatio) + 0.51 * mixRatio // G
            colors[i * 3 + 2] = 0.24 * (1 - mixRatio) + 0.96 * mixRatio // B
        }

        return { positions, colors }
    }, [])

    // Animate particles
    useFrame((state) => {
        if (particlesRef.current) {
            particlesRef.current.rotation.y = state.clock.elapsedTime * 0.05
            particlesRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.1
        }
    })

    return (
        <points ref={particlesRef}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={particleCount}
                    array={particles.positions}
                    itemSize={3}
                    args={[particles.positions, 3]}
                />
                <bufferAttribute
                    attach="attributes-color"
                    count={particleCount}
                    array={particles.colors}
                    itemSize={3}
                    args={[particles.colors, 3]}
                />
            </bufferGeometry>
            <pointsMaterial
                size={0.1}
                vertexColors
                transparent
                opacity={0.6}
                sizeAttenuation
                blending={THREE.AdditiveBlending}
            />
        </points>
    )
}

// Floating geometric shapes
function FloatingShapes() {
    return (
        <>
            {/* Orange sphere */}
            <Float speed={1.5} rotationIntensity={1} floatIntensity={2}>
                <Sphere args={[1, 32, 32]} position={[-4, 2, -5]}>
                    <MeshDistortMaterial
                        color="#fb923c"
                        attach="material"
                        distort={0.4}
                        speed={2}
                        roughness={0.2}
                        metalness={0.8}
                        transparent
                        opacity={0.3}
                    />
                </Sphere>
            </Float>

            {/* Blue sphere */}
            <Float speed={1.2} rotationIntensity={1} floatIntensity={1.5}>
                <Sphere args={[0.8, 32, 32]} position={[4, -2, -4]}>
                    <MeshDistortMaterial
                        color="#3b82f6"
                        attach="material"
                        distort={0.3}
                        speed={1.5}
                        roughness={0.2}
                        metalness={0.8}
                        transparent
                        opacity={0.3}
                    />
                </Sphere>
            </Float>

            {/* Amber sphere */}
            <Float speed={1.8} rotationIntensity={1.5} floatIntensity={2.5}>
                <Sphere args={[0.6, 32, 32]} position={[2, 3, -6]}>
                    <MeshDistortMaterial
                        color="#f59e0b"
                        attach="material"
                        distort={0.5}
                        speed={2.5}
                        roughness={0.2}
                        metalness={0.8}
                        transparent
                        opacity={0.3}
                    />
                </Sphere>
            </Float>
        </>
    )
}

// Ambient lighting setup
function Lights() {
    return (
        <>
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1} color="#fb923c" />
            <pointLight position={[-10, -10, -10]} intensity={0.8} color="#3b82f6" />
            <spotLight
                position={[0, 10, 0]}
                angle={0.3}
                penumbra={1}
                intensity={0.5}
                castShadow
            />
        </>
    )
}

// Main 3D Background component (Core implementation)
export default function ThreeDBackgroundCore() {
    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 0,
            pointerEvents: 'none'
        }}>
            <Canvas
                camera={{ position: [0, 0, 10], fov: 45 }}
                dpr={[1, 2]} // Device pixel ratio for performance
                gl={{
                    alpha: true,
                    antialias: true,
                    powerPreference: "high-performance"
                }}
            >
                <Lights />
                <ParticleField />
                <FloatingShapes />
                {/* Subtle camera movement */}
                <OrbitControls
                    enableZoom={false}
                    enablePan={false}
                    enableRotate={false}
                    autoRotate
                    autoRotateSpeed={0.5}
                />
            </Canvas>
        </div>
    )
}
