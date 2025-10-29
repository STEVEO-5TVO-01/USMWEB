import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import * as THREE from 'three';

interface CrownProps {
  position: [number, number, number];
  mousePosition: { x: number; y: number };
  id: number;
}

function Crown({ position, mousePosition, id }: CrownProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { size, camera } = useThree();
  const originalPosition = useRef(new Vector3(...position));
  const currentPosition = useRef(new Vector3(...position));
  const velocity = useRef(new Vector3(0, 0, 0));

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const time = state.clock.elapsedTime;
    
    // Convert mouse coordinates to world coordinates
    const mouseX = (mousePosition.x / size.width) * 2 - 1;
    const mouseY = -(mousePosition.y / size.height) * 2 + 1;
    
    // Create a vector from the camera through the mouse position
    const mouseVector = new Vector3(mouseX, mouseY, 0.5).unproject(camera);
    mouseVector.sub(camera.position).normalize();
    
    // Calculate the intersection with the crown's z-plane
    const distance = (currentPosition.current.z - camera.position.z) / mouseVector.z;
    const mouseWorldPosition = new Vector3().copy(camera.position).add(mouseVector.multiplyScalar(distance));
    
    // Calculate distance from mouse to crown
    const distanceToMouse = currentPosition.current.distanceTo(mouseWorldPosition);
    const pushRadius = 8;
    
    if (distanceToMouse < pushRadius) {
      // Push away from mouse
      const pushDirection = new Vector3()
        .subVectors(currentPosition.current, mouseWorldPosition)
        .normalize();
      
      const pushStrength = (pushRadius - distanceToMouse) / pushRadius;
      const pushForce = pushDirection.multiplyScalar(pushStrength * 15);
      
      velocity.current.add(pushForce.multiplyScalar(delta));
    }
    
    // Apply gravity back to original position
    const returnForce = new Vector3()
      .subVectors(originalPosition.current, currentPosition.current)
      .multiplyScalar(2);
    
    velocity.current.add(returnForce.multiplyScalar(delta));
    velocity.current.multiplyScalar(0.9); // Damping
    
    // Update position
    currentPosition.current.add(velocity.current.clone().multiplyScalar(delta));
    
    // Apply gentle floating animation
    const floatOffset = new Vector3(
      Math.sin(time * 0.5 + id * 0.1) * 0.5,
      Math.cos(time * 0.3 + id * 0.15) * 0.3,
      Math.sin(time * 0.4 + id * 0.2) * 0.2
    );
    
    meshRef.current.position.copy(currentPosition.current).add(floatOffset);
    
    // Gentle rotation
    meshRef.current.rotation.y = time * 0.2 + id * 0.1;
    meshRef.current.rotation.x = Math.sin(time * 0.3 + id * 0.05) * 0.2;
  });

  const geometry = useMemo(() => {
    // Create a simple crown shape using a cylinder with points
    const crownGeometry = new THREE.CylinderGeometry(0.3, 0.4, 0.6, 8);
    return crownGeometry;
  }, []);

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial
        color="#d4a222"
        emissive="#d4a222"
        emissiveIntensity={0.2}
        metalness={0.8}
        roughness={0.2}
      />
    </mesh>
  );
}

function Particles() {
  const particlesRef = useRef<THREE.Points>(null);
  
  const particlesGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(200 * 3);
    
    for (let i = 0; i < 200 * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 100;
      positions[i + 1] = (Math.random() - 0.5) * 60;
      positions[i + 2] = (Math.random() - 0.5) * 60;
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geometry;
  }, []);

  useFrame((state) => {
    if (!particlesRef.current) return;
    const time = state.clock.elapsedTime;
    particlesRef.current.rotation.y = time * 0.05;
  });

  return (
    <points ref={particlesRef} geometry={particlesGeometry}>
      <pointsMaterial
        color="#d4a222"
        size={0.1}
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  );
}

function CrownScene() {
  const [mousePosition, setMousePosition] = React.useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      setMousePosition({ x: event.clientX, y: event.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const crowns = useMemo(() => {
    const crownPositions: Array<[number, number, number]> = [];
    
    for (let i = 0; i < 150; i++) {
      crownPositions.push([
        (Math.random() - 0.5) * 80,
        (Math.random() - 0.5) * 50,
        (Math.random() - 0.5) * 40
      ]);
    }
    
    return crownPositions;
  }, []);

  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#d4a222" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#d4a222" />
      
      <Particles />
      
      {crowns.map((position, index) => (
        <Crown
          key={index}
          id={index}
          position={position}
          mousePosition={mousePosition}
        />
      ))}
    </>
  );
}

export default function CrownBackground() {
  return (
    <div className="fixed inset-0 -z-10">
      <Canvas
        camera={{ position: [0, 0, 30], fov: 75 }}
        style={{ background: 'transparent' }}
      >
        <CrownScene />
      </Canvas>
    </div>
  );
}
