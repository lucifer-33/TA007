import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox, Float, Text3D, MeshTransmissionMaterial } from '@react-three/drei'
import * as THREE from 'three'

interface ThreeDCardProps {
    position?: [number, number, number]
    children?: React.ReactNode
}

// 3D Card with glassmorphic effect
export function ThreeDCard({ position = [0, 0, 0] }: ThreeDCardProps) {
    const cardRef = useRef<THREE.Mesh>(null)

    // Subtle hover animation
    useFrame((state) => {
        if (cardRef.current) {
            cardRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.05
            cardRef.current.rotation.y = Math.cos(state.clock.elapsedTime * 0.2) * 0.05
        }
    })

    return (
        <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
            <RoundedBox
                ref={cardRef}
                args={[4, 5, 0.3]}
                position={position}
                radius={0.2}
                smoothness={4}
            >
                <MeshTransmissionMaterial
                    backside
                    samples={16}
                    resolution={512}
                    transmission={0.9}
                    roughness={0.3}
                    thickness={0.5}
                    ior={1.5}
                    chromaticAberration={0.06}
                    anisotropy={0.3}
                    distortion={0.1}
                    distortionScale={0.2}
                    temporalDistortion={0.1}
                    color="#ffffff"
                    transparent
                    opacity={0.3}
                />
            </RoundedBox>
        </Float>
    )
}

// 3D Role Selector Card
export function ThreeDRoleCard({
    position = [0, 0, 0],
    color = '#fb923c',
    isSelected = false
}: {
    position?: [number, number, number]
    color?: string
    isSelected?: boolean
}) {
    const cardRef = useRef<THREE.Mesh>(null)

    useFrame((state) => {
        if (cardRef.current && isSelected) {
            // Pulse effect when selected
            const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.05
            cardRef.current.scale.set(scale, scale, scale)
        }
    })

    return (
        <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
            <RoundedBox
                ref={cardRef}
                args={[1.5, 1.5, 0.2]}
                position={position}
                radius={0.15}
                smoothness={4}
            >
                <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={isSelected ? 0.5 : 0.2}
                    roughness={0.3}
                    metalness={0.7}
                    transparent
                    opacity={isSelected ? 0.8 : 0.4}
                />
            </RoundedBox>
        </Float>
    )
}

// Floating 3D Logo
export function ThreeDLogo({ position = [0, 3, 0] }: { position?: [number, number, number] }) {
    const logoRef = useRef<THREE.Mesh>(null)

    useFrame((state) => {
        if (logoRef.current) {
            logoRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.3
            logoRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime) * 0.2
        }
    })

    return (
        <Float speed={2} rotationIntensity={1} floatIntensity={2}>
            <RoundedBox
                ref={logoRef}
                args={[1.2, 1.2, 0.3]}
                position={position}
                radius={0.25}
                smoothness={4}
            >
                <meshStandardMaterial
                    color="#fb923c"
                    emissive="#f59e0b"
                    emissiveIntensity={0.5}
                    roughness={0.2}
                    metalness={0.9}
                />
            </RoundedBox>
        </Float>
    )
}
