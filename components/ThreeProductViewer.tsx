"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export function ThreeProductViewer({ kategoriId = "kolyeler" }: { kategoriId?: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 440;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 1.1, 4.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 7;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.2;

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const key = new THREE.DirectionalLight(0xffffff, 2.3);
    key.position.set(4, 6, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xd9d4c7, 1.6);
    rim.position.set(-5, 2, -4);
    scene.add(rim);

    const silverMat = new THREE.MeshStandardMaterial({
      color: 0xe3e1db,
      metalness: 0.96,
      roughness: 0.14,
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x181818,
      metalness: 0.85,
      roughness: 0.24,
    });
    const gemMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.05,
      roughness: 0.03,
      transmission: 0.86,
      ior: 2.2,
      thickness: 0.9,
      clearcoat: 1,
    });

    const group = new THREE.Group();
    scene.add(group);

    if (kategoriId === "yuzukler") {
      // Solitaire ring
      const band = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.11, 32, 100), silverMat);
      band.rotation.x = Math.PI / 2.2;
      group.add(band);
      const setting = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.1, 0.28, 6), silverMat);
      setting.position.set(0, 1.05, 0.05);
      group.add(setting);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), gemMat);
      gem.position.set(0, 1.32, 0.05);
      group.add(gem);
    } else if (kategoriId === "kupeler") {
      // Twin sculptural drop earrings
      [-0.7, 0.7].forEach((x) => {
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.045, 24, 72), silverMat);
        hoop.position.set(x, 0.45, 0);
        group.add(hoop);
        const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), gemMat);
        drop.position.set(x, -0.25, 0);
        group.add(drop);
      });
    } else if (kategoriId === "bileklikler") {
      // Minimalist double cuff bangle
      const cuff1 = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.08, 32, 100, Math.PI * 1.72), silverMat);
      cuff1.rotation.x = Math.PI / 2.5;
      group.add(cuff1);
      const cuff2 = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.055, 32, 100, Math.PI * 1.65), darkMat);
      cuff2.rotation.x = Math.PI / 2.5;
      cuff2.position.y = -0.24;
      group.add(cuff2);
    } else if (kategoriId === "saatler") {
      // Minimalist architectural watch bezel
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.12, 32, 100), silverMat);
      group.add(bezel);
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.14, 64), darkMat);
      dial.rotation.x = Math.PI / 2;
      group.add(dial);
      const hand1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.55, 0.03), silverMat);
      hand1.position.set(0, 0.2, 0.1);
      group.add(hand1);
      const hand2 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.03), silverMat);
      hand2.position.set(0.16, 0, 0.1);
      group.add(hand2);
    } else {
      // Pendant necklace (default: Kolyeler)
      const chain = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.022, 24, 120), silverMat);
      chain.rotation.x = 0.25;
      chain.position.y = 0.35;
      group.add(chain);
      const bail = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 16, 48), silverMat);
      bail.position.set(0, -0.82, 0.3);
      group.add(bail);
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 24, 72), darkMat);
      frame.position.set(0, -1.2, 0.3);
      group.add(frame);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), gemMat);
      gem.position.set(0, -1.2, 0.3);
      group.add(gem);
      group.position.y = 0.45;
    }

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

    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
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
  }, [kategoriId]);

  return (
    <div className="relative w-full h-full bg-[#111111]">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between text-[10px] tracking-[0.2em] uppercase text-white/55">
        <span>360° 3D Önizleme</span>
        <span>Sürükleyerek Döndür</span>
      </div>
    </div>
  );
}
