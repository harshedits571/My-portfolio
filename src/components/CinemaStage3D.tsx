"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function CinemaStage3D() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 420;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 6.2);

    // Subtle studio lighting: cool key, warm tungsten rim
    const ambientLight = new THREE.AmbientLight(0xf2f0ec, 0.55);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xf2f0ec, 1.4);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const tungstenLight = new THREE.PointLight(0xe09f3e, 3.2, 16);
    tungstenLight.position.set(-3.2, -1.6, 3.5);
    scene.add(tungstenLight);

    const rig = new THREE.Group();
    scene.add(rig);

    // Materials
    const darkMetal = new THREE.MeshStandardMaterial({
      color: 0x1c1e22,
      metalness: 0.78,
      roughness: 0.28,
    });

    const brushedSteel = new THREE.MeshStandardMaterial({
      color: 0x3b3e45,
      metalness: 0.85,
      roughness: 0.22,
    });

    const amberAccent = new THREE.MeshStandardMaterial({
      color: 0xe09f3e,
      metalness: 0.55,
      roughness: 0.3,
    });

    const lensGlass = new THREE.MeshPhysicalMaterial({
      color: 0x111317,
      metalness: 0.1,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 0.9,
    });

    // Outer cinema lens barrel
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.11, 24, 96),
      darkMetal
    );
    rig.add(outerRing);

    // Knurled focus ring
    const focusRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.18, 0.055, 20, 72),
      brushedSteel
    );
    focusRing.position.z = 0.12;
    rig.add(focusRing);

    // Tungsten calibration ring
    const amberRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.02, 0.022, 16, 72),
      amberAccent
    );
    amberRing.position.z = 0.2;
    rig.add(amberRing);

    // Inner optical glass disc
    const glassDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.96, 0.96, 0.08, 64),
      lensGlass
    );
    glassDisc.rotation.x = Math.PI / 2;
    glassDisc.position.z = 0.04;
    rig.add(glassDisc);

    // Aperture blades (6 architectural segments)
    const bladeGroup = new THREE.Group();
    bladeGroup.position.z = 0.14;
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.58, 0.14, 0.02),
        darkMetal
      );
      blade.position.set(Math.cos(angle) * 0.55, Math.sin(angle) * 0.55, 0);
      blade.rotation.z = angle + 0.52;
      bladeGroup.add(blade);
    }
    rig.add(bladeGroup);

    // Floating 16:9 Landscape & 9:16 Vertical aspect-ratio wireframes
    const createAspectFrame = (
      w: number,
      h: number,
      color: number,
      opacity: number
    ) => {
      const planeGeo = new THREE.PlaneGeometry(w, h);
      const edges = new THREE.EdgesGeometry(planeGeo);
      const lineMat = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity,
      });
      const frame = new THREE.LineSegments(edges, lineMat);

      const fillMat = new THREE.MeshBasicMaterial({
        color: 0x16181c,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
      });
      const fill = new THREE.Mesh(planeGeo, fillMat);
      const group = new THREE.Group();
      group.add(fill);
      group.add(frame);
      return group;
    };

    const landscapeFrame = createAspectFrame(1.6, 0.9, 0xf2f0ec, 0.5);
    landscapeFrame.position.set(1.85, 0.95, -0.55);
    landscapeFrame.rotation.set(0.12, -0.35, 0.04);
    rig.add(landscapeFrame);

    const verticalFrame = createAspectFrame(0.76, 1.35, 0xe09f3e, 0.65);
    verticalFrame.position.set(-1.95, -0.75, -0.35);
    verticalFrame.rotation.set(-0.08, 0.38, -0.05);
    rig.add(verticalFrame);

    // Subtle film-grain / dust motes in 3D space
    const particleCount = 48;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xf2f0ec,
      size: 0.025,
      transparent: true,
      opacity: 0.35,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Pointer tracking
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      target.x = Math.max(-1, Math.min(1, nx));
      target.y = Math.max(-1, Math.min(1, ny));
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let animId = 0;
    const clock = new THREE.Clock();

    const renderLoop = () => {
      const elapsed = clock.getElapsedTime();

      current.x += (target.x - current.x) * 0.055;
      current.y += (target.y - current.y) * 0.055;

      if (!prefersReducedMotion) {
        rig.rotation.y = current.x * 0.32 + Math.sin(elapsed * 0.35) * 0.08;
        rig.rotation.x = -current.y * 0.22 + Math.cos(elapsed * 0.28) * 0.05;

        bladeGroup.rotation.z = elapsed * 0.08;
        landscapeFrame.position.y = 0.95 + Math.sin(elapsed * 0.7) * 0.08;
        verticalFrame.position.y = -0.75 + Math.cos(elapsed * 0.65) * 0.08;
        particles.rotation.y = elapsed * 0.02;
      }

      renderer.render(scene, camera);
      animId = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[300px] sm:min-h-[400px] lg:min-h-[480px]"
      aria-hidden="true"
    />
  );
}
