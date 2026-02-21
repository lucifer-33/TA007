import React, { useEffect, useRef } from 'react'

// CSS-based 3D animated background with floating particles
export function ThreeDBackground() {
    const containerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!containerRef.current) return

        // Create floating particle elements
        const particleCount = 50
        const container = containerRef.current

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div')
            particle.className = 'particle'

            // Random position
            const x = Math.random() * 100
            const y = Math.random() * 100
            const size = Math.random() * 8 + 4
            const delay = Math.random() * 10
            const duration = Math.random() * 20 + 15

            // Random color (orange to blue gradient)
            const mixRatio = Math.random()
            const r = Math.floor(251 * (1 - mixRatio) + 59 * mixRatio)
            const g = Math.floor(146 * (1 - mixRatio) + 130 * mixRatio)
            const b = Math.floor(60 * (1 - mixRatio) + 246 * mixRatio)

            particle.style.cssText = `
        position: absolute;
        left: ${x}%;
        top: ${y}%;
        width: ${size}px;
        height: ${size}px;
        background: radial-gradient(circle, rgba(${r}, ${g}, ${b}, 0.8), rgba(${r}, ${g}, ${b}, 0));
        border-radius: 50%;
        pointer-events: none;
        animation: float ${duration}s ease-in-out ${delay}s infinite;
        filter: blur(1px);
      `

            container.appendChild(particle)
        }

        return () => {
            // Cleanup
            while (container.firstChild) {
                container.removeChild(container.firstChild)
            }
        }
    }, [])

    return (
        <>
            <style>{`
        @keyframes float {
          0%, 100% {
            transform: translate3d(0, 0, 0) scale(1);
            opacity: 0.6;
          }
          25% {
            transform: translate3d(20px, -30px, 50px) scale(1.1);
            opacity: 0.8;
          }
          50% {
            transform: translate3d(-20px, -60px, 100px) scale(1.2);
            opacity: 1;
          }
          75% {
            transform: translate3d(30px, -30px, 50px) scale(1.1);
            opacity: 0.8;
          }
        }

        @keyframes sphere-float {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          50% {
            transform: translate3d(20px, -40px, 50px) rotate(180deg);
          }
        }

        @keyframes sphere-pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 0.2;
          }
          50% {
            transform: scale(1.2);
            opacity: 0.4;
          }
        }

        .particle {
          will-change: transform, opacity;
        }

        .floating-sphere {
          position: absolute;
          border-radius: 50%;
          filter: blur(40px);
          will-change: transform, opacity;
        }

        /* Disable animations for users who prefer reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .particle,
          .floating-sphere {
            animation: none !important;
          }
        }
      `}</style>

            <div
                ref={containerRef}
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    zIndex: 0,
                    pointerEvents: 'none',
                    overflow: 'hidden',
                    perspective: '1000px',
                    transformStyle: 'preserve-3d'
                }}
            >
                {/* Large floating spheres */}
                <div
                    className="floating-sphere"
                    style={{
                        width: '400px',
                        height: '400px',
                        background: 'radial-gradient(circle, rgba(251, 146, 60, 0.3), transparent)',
                        top: '10%',
                        left: '10%',
                        animation: 'sphere-float 25s ease-in-out infinite, sphere-pulse 8s ease-in-out infinite'
                    }}
                />
                <div
                    className="floating-sphere"
                    style={{
                        width: '350px',
                        height: '350px',
                        background: 'radial-gradient(circle, rgba(59, 130, 246, 0.3), transparent)',
                        bottom: '15%',
                        right: '15%',
                        animation: 'sphere-float 20s ease-in-out 2s infinite, sphere-pulse 10s ease-in-out 1s infinite'
                    }}
                />
                <div
                    className="floating-sphere"
                    style={{
                        width: '300px',
                        height: '300px',
                        background: 'radial-gradient(circle, rgba(245, 158, 11, 0.25), transparent)',
                        top: '40%',
                        right: '20%',
                        animation: 'sphere-float 30s ease-in-out 5s infinite, sphere-pulse 12s ease-in-out 3s infinite'
                    }}
                />
            </div>
        </>
    )
}

export default ThreeDBackground
