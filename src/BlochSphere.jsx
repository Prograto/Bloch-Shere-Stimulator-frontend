import React from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";

// Axis helper with label
function AxisArrow({ dir, color, label }) {
  const len = 1.3;
  const pos = dir.map((v) => v * len);
  return (
    <group>
      {/* Axis line */}
      <mesh position={pos.map((v) => v / 2)}>
        <cylinderGeometry args={[0.015, 0.015, len, 16]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* Label */}
      <Html position={pos}>
        <div
          style={{
            color,
            fontSize: "13px",
            fontWeight: "bold",
            backgroundColor: "rgba(0,0,0,0.5)",
            padding: "2px 5px",
            borderRadius: "3px",
          }}
        >
          {label}
        </div>
      </Html>
    </group>
  );
}

// Arrow representing Bloch vector
function BlochVector({ x, y, z, purity }) {
  const vec = new THREE.Vector3(x, y, z);
  const len = Math.min(1.0, vec.length());
  const dir = vec.clone().normalize();
  const axis = new THREE.Vector3(0, 1, 0);
  const quaternion = new THREE.Quaternion().setFromUnitVectors(axis, dir);

  // Color: green (pure) → yellow → red (mixed)
  const color = new THREE.Color().setHSL((purity * 0.3), 0.9, 0.5);

  return (
    <group>
      {/* Vector shaft */}
      <mesh
        position={[dir.x * len * 0.5, dir.y * len * 0.5, dir.z * len * 0.5]}
        quaternion={quaternion}
      >
        <cylinderGeometry args={[0.03, 0.03, len, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.4}
        />
      </mesh>

      {/* Vector head */}
      <mesh position={[dir.x * len, dir.y * len, dir.z * len]}>
        <coneGeometry args={[0.06, 0.12, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
        />
      </mesh>
    </group>
  );
}

export default function BlochSphere({ x = 0, y = 0, z = 1, purity = 1.0 }) {
  return (
    <Canvas style={{ height: 300 }}>
      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 3, 3]} intensity={0.8} />

      {/* Bloch sphere */}
      <mesh>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial
          color={"#1f3b82"}
          opacity={0.85} // more visible
          transparent
          metalness={0.3}
          roughness={0.3}
          emissive={"#0a1c3f"}
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Grid for better depth perception */}
      <gridHelper args={[2, 32, "#ffffff", "#555555"]} rotation={[Math.PI / 2, 0, 0]} />

      {/* Axes */}
      <AxisArrow dir={[1, 0, 0]} color="red" label="X" />
      <AxisArrow dir={[-1, 0, 0]} color="red" label="-X" />
      <AxisArrow dir={[0, 0, 1]} color="blue" label="Y" />
      <AxisArrow dir={[0, 0, -1]} color="blue" label="-Y" />
      <AxisArrow dir={[0, 1, 0]} color="green" label="|0⟩" />
      <AxisArrow dir={[0, -1, 0]} color="green" label="|1⟩" />

      {/* Bloch vector */}
      <BlochVector x={x} y={y} z={z} purity={purity} />

      {/* Camera controls */}
      <OrbitControls enableZoom={true} />
    </Canvas>
  );
}
