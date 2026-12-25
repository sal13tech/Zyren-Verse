"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export function ThreeHeroScene() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglDestekli, setWebglDestekli] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglDestekli(false);
      return;
    }

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 520;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 6.2);

    // Studio three-point lighting for monochrome luxury metal
    const ambient = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(4, 5, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xeae6dc, 1.5);
    rimLight.position.set(-5, 2, -4);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xffffff, 0.9, 12);
    fillLight.position.set(0, -3, 3);
    scene.add(fillLight);

    // Sculpture group
    const sculpture = new THREE.Group();
    scene.add(sculpture);

    // Outer platinum halo ring
    const platinumMat = new THREE.MeshStandardMaterial({
      color: 0xe6e4de,
      metalness: 0.95,
      roughness: 0.16,
    });
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.045, 40, 140), platinumMat);
    outerRing.rotation.x = 0.55;
    outerRing.rotation.y = 0.35;
    sculpture.add(outerRing);

    // Interlocking obsidian band
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x161616,
      metalness: 0.88,
      roughness: 0.22,
    });
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.075, 40, 128), obsidianMat);
    innerRing.rotation.x = -0.62;
    innerRing.rotation.z = 0.45;
    sculpture.add(innerRing);

    // Brushed silver diagonal arc
    const brushedMat = new THREE.MeshStandardMaterial({
      color: 0xc9c5ba,
      metalness: 0.92,
      roughness: 0.28,
    });
    const fineRing = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.012, 16, 120), brushedMat);
    fineRing.rotation.x = 1.15;
    fineRing.rotation.y = -0.4;
    sculpture.add(fineRing);

    // Central faceted crystal octahedron
    const crystalGeo = new THREE.OctahedronGeometry(0.56, 0);
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.05,
      roughness: 0.04,
      transmission: 0.82,
      thickness: 1.2,
      ior: 2.15,
      reflectivity: 1,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
    });
    const crystal = new THREE.Mesh(crystalGeo, crystalMat);
    sculpture.add(crystal);

    // Subtle wireframe facet overlay on crystal
    const edges = new THREE.EdgesGeometry(crystalGeo);
    const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.32 });
    const wire = new THREE.LineSegments(edges, lineMat);
    crystal.add(wire);

    // Orbiting miniature pearls
    const pearlGeo = new THREE.SphereGeometry(0.065, 24, 24);
    const pearlMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5f3ee,
      roughness: 0.14,
      metalness: 0.15,
      clearcoat: 0.8,
    });
    const pearl1 = new THREE.Mesh(pearlGeo, pearlMat);
    pearl1.position.set(1.52, 0, 0);
    outerRing.add(pearl1);

    const pearl2 = new THREE.Mesh(new THREE.SphereGeometry(0.048, 24, 24), obsidianMat);
    pearl2.position.set(-1.12, 0, 0);
    innerRing.add(pearl2);

    // Subtle floating studio dust particles
    const particleCount = 64;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 2.1 + Math.random() * 1.9;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xe6e4de,
      size: 0.022,
      transparent: true,
      opacity: 0.55,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Mouse parallax target
    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.55;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.4;
    };
    container.addEventListener("pointermove", onPointerMove);

    // Responsive sizing
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    // Animation loop
    const clock = new THREE.Clock();
    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      outerRing.rotation.z = t * 0.16;
      outerRing.rotation.y = 0.35 + Math.sin(t * 0.25) * 0.12;
      innerRing.rotation.y = -t * 0.22;
      innerRing.rotation.x = -0.62 + Math.cos(t * 0.3) * 0.1;
      fineRing.rotation.z = -t * 0.09;

      crystal.rotation.y = t * 0.34;
      crystal.rotation.x = Math.sin(t * 0.4) * 0.18;
      crystal.position.y = Math.sin(t * 0.9) * 0.06;

      particles.rotation.y = t * 0.04;

      sculpture.rotation.y += (targetX - sculpture.rotation.y) * 0.05;
      sculpture.rotation.x += (targetY - sculpture.rotation.x) * 0.05;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments || obj instanceof THREE.Points) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!webglDestekli) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#0A0A0A] text-white/60 text-xs tracking-[0.22em] uppercase">
        Zyren Versé Atelier
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full cursor-grab active:cursor-grabbing relative"
      aria-label="Zyren Versé etkileşimli 3D mücevher heykeli"
    />
  );
}
