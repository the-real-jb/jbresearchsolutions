"use client";

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
// Import Post-Processing modules
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass';

// --- TEXTURE GENERATORS ---
// (Kept outside component to prevent memory churn)

function createNoiseTexture() {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const imgData = ctx.createImageData(256, 256);
    const data = imgData.data;
    
    // Fiery colors for the sun
    const c1 = new THREE.Color(0xffaa00);
    const c2 = new THREE.Color(0xff0000);
    
    for(let i = 0; i < data.length; i += 4) {
        const ratio = Math.random();
        data[i] = (c1.r + (c2.r - c1.r)*ratio) * 255;
        data[i+1] = (c1.g + (c2.g - c1.g)*ratio) * 255;
        data[i+2] = (c1.b + (c2.b - c1.b)*ratio) * 255;
        data[i+3] = 255; 
    }
    ctx.putImageData(imgData, 0, 0);
    return new THREE.CanvasTexture(canvas);
}

function createEarthTexture() {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#001133';
    ctx.fillRect(0,0,512,512);
    ctx.fillStyle = '#1a6630';
    for(let i=0; i<40; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const r = Math.random() * 80 + 20;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI*2);
        ctx.fill();
    }
    return new THREE.CanvasTexture(canvas);
}

function createGridTexture() {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ff6600';
    ctx.fillRect(0,0,512,512);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0,200,512,112);
    ctx.fillStyle = '#ffdd00';
    ctx.fillRect(200,0,112,512);
    return new THREE.CanvasTexture(canvas);
}

// Galaxy Generator
function createGalaxyParticles() {
    const geometry = new THREE.BufferGeometry();
    const count = 4000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const colorInside = new THREE.Color(0xffaa55);
    const colorOutside = new THREE.Color(0x5555ff);

    for(let i=0; i<count; i++) {
        const i3 = i * 3;
        const radius = Math.random() * 5;
        const spinAngle = radius * 2.5; 
        const branchAngle = (i % 3) * ((Math.PI * 2) / 3);
        
        const x = Math.cos(spinAngle + branchAngle) * radius + (Math.random()-0.5)*0.5;
        const y = (Math.random()-0.5) * (0.5 - radius*0.1);
        const z = Math.sin(spinAngle + branchAngle) * radius + (Math.random()-0.5)*0.5;

        positions[i3] = x;
        positions[i3+1] = y;
        positions[i3+2] = z;

        const mixedColor = colorInside.clone().lerp(colorOutside, radius/5);
        colors[i3] = mixedColor.r;
        colors[i3+1] = mixedColor.g;
        colors[i3+2] = mixedColor.b;
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    // Increased size and opacity for bloom effect
    const material = new THREE.PointsMaterial({
        size: 0.08,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    return new THREE.Points(geometry, material);
}

const OBJECTS_DATA = [
    { name: "Proton", scaleExp: -15, type: 'proton' },
    { name: "Hydrogen Atom", scaleExp: -10, type: 'atom' },
    { name: "DNA Strand", scaleExp: -8.5, type: 'dna' },
    { name: "Beach Ball", scaleExp: -0.5, type: 'ball' },
    { name: "The Earth", scaleExp: 7, type: 'earth' },
    { name: "The Sun", scaleExp: 9, type: 'sun' },
    { name: "Solar System", scaleExp: 12.5, type: 'solar' },
    { name: "Milky Way Galaxy", scaleExp: 20.8, type: 'galaxy' },
    { name: "Observable Universe", scaleExp: 26.5, type: 'universe' }
];

export default function CosmicScaleWidget() {
    const mountRef = useRef(null);
    const sliderRef = useRef(null);
    const nameLabelRef = useRef(null);
    const scaleLabelRef = useRef(null);
    const [hasWebgl, setHasWebgl] = useState(true);
    
    // Refs for animation loop
    const currentZoom = useRef(-0.5);
    const targetZoom = useRef(-0.5);
    const sceneRef = useRef(null);
    const composerRef = useRef(null);

    useEffect(() => {
        if (!mountRef.current) return;

        let renderer;
        let composer;
        let frameId;

        try {
            // 1. Scene & Camera
            const width = mountRef.current.clientWidth;
            const height = mountRef.current.clientHeight;
            
            const scene = new THREE.Scene();
            scene.fog = new THREE.FogExp2(0x050508, 0.03); 
            scene.background = new THREE.Color(0x050508);
            sceneRef.current = scene;

            const camera = new THREE.PerspectiveCamera(60, width / height, 0.001, 1000);
            camera.position.z = 2.5;

            // 2. Renderer with try-catch for WebGL failures
            renderer = new THREE.WebGLRenderer({ 
                antialias: false, 
                powerPreference: "high-performance",
                failIfMajorPerformanceCaveat: false 
            });
            
            renderer.setSize(width, height);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            renderer.toneMapping = THREE.ReinhardToneMapping;
            mountRef.current.appendChild(renderer.domElement);

            // 3. Post-Processing: UNREAL BLOOM
            const renderScene = new RenderPass(scene, camera);
            const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 1.5, 0.4, 0.85);
            bloomPass.threshold = 0; 
            bloomPass.strength = 1.2; 
            bloomPass.radius = 0.5;   

            composer = new EffectComposer(renderer);
            composer.addPass(renderScene);
            composer.addPass(bloomPass);
            composerRef.current = composer;

            // 4. Lights
            const ambientLight = new THREE.AmbientLight(0x202020); 
            scene.add(ambientLight);
            
            const pointLight = new THREE.PointLight(0xffffff, 1.5, 50);
            camera.add(pointLight);
            scene.add(camera);

            // 5. Build Objects
            const sceneObjects = [];

            OBJECTS_DATA.forEach(objData => {
                const group = new THREE.Group();
                group.userData = { ...objData };

                if (objData.type === 'proton') {
                    const geom = new THREE.SphereGeometry(0.4, 16, 16);
                    const matRed = new THREE.MeshStandardMaterial({color: 0xff0000, emissive: 0xaa0000, emissiveIntensity: 2});
                    const matBlue = new THREE.MeshStandardMaterial({color: 0x0000ff, emissive: 0x0000aa, emissiveIntensity: 2});
                    const q1 = new THREE.Mesh(geom, matRed); q1.position.set(0.3, -0.2, 0);
                    const q2 = new THREE.Mesh(geom, matRed); q2.position.set(-0.3, -0.2, 0);
                    const q3 = new THREE.Mesh(geom, matBlue); q3.position.set(0, 0.4, 0.2);
                    group.add(q1, q2, q3);
                    group.add(new THREE.Mesh(new THREE.SphereGeometry(1.2, 32, 32), new THREE.MeshBasicMaterial({color: 0xffaa00, transparent: true, opacity: 0.1, wireframe: true})));
                } 
                else if (objData.type === 'atom') {
                    group.add(new THREE.Mesh(new THREE.SphereGeometry(0.15), new THREE.MeshBasicMaterial({color: 0xff00ff})));
                    const ringGeo = new THREE.TorusGeometry(1, 0.02, 16, 64);
                    const ringMat = new THREE.MeshBasicMaterial({color: 0x00ffff, transparent: true, opacity: 0.6});
                    const r1 = new THREE.Mesh(ringGeo, ringMat);
                    const r2 = new THREE.Mesh(ringGeo, ringMat); r2.rotation.x = Math.PI/2;
                    const r3 = new THREE.Mesh(ringGeo, ringMat); r3.rotation.y = Math.PI/2;
                    group.add(r1, r2, r3);
                }
                else if (objData.type === 'dna') {
                    const strandLen = 20; const radius = 0.5;
                    const matA = new THREE.MeshLambertMaterial({color: 0xff2222});
                    const matB = new THREE.MeshLambertMaterial({color: 0x2222ff});
                    const geo = new THREE.SphereGeometry(0.08, 8, 8);
                    for(let i=0; i<strandLen; i++) {
                        const t = i / strandLen;
                        const angle = t * Math.PI * 4;
                        const y = (t - 0.5) * 4;
                        const b1 = new THREE.Mesh(geo, matA); b1.position.set(Math.cos(angle)*radius, y, Math.sin(angle)*radius);
                        const b2 = new THREE.Mesh(geo, matB); b2.position.set(Math.cos(angle + Math.PI)*radius, y, Math.sin(angle + Math.PI)*radius);
                        group.add(b1, b2);
                    }
                    group.rotation.z = Math.PI / 4;
                }
                else if (objData.type === 'ball') {
                    group.add(new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 32), new THREE.MeshStandardMaterial({map: createGridTexture(), roughness: 0.2})));
                }
                else if (objData.type === 'earth') {
                    group.add(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 48), new THREE.MeshPhongMaterial({map: createEarthTexture(), specular: 0x111111, shininess: 10})));
                    group.add(new THREE.Mesh(new THREE.SphereGeometry(1.03, 32, 32), new THREE.MeshBasicMaterial({color: 0x4488ff, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending})));
                }
                else if (objData.type === 'sun') {
                    group.add(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 48), new THREE.MeshBasicMaterial({ map: createNoiseTexture() })));
                    group.add(new THREE.Mesh(new THREE.SphereGeometry(1.2, 32, 32), new THREE.MeshBasicMaterial({color: 0xffaa00, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending})));
                }
                else if (objData.type === 'solar') {
                    const orbitMat = new THREE.LineBasicMaterial({color: 0x888888, transparent: true, opacity: 0.3});
                    [1.5, 2.5, 3.5, 5.0].forEach(r => {
                        const torus = new THREE.TorusGeometry(r, 0.01, 16, 64);
                        torus.rotateX(Math.PI/2);
                        group.add(new THREE.Mesh(torus, orbitMat));
                    });
                    group.add(new THREE.Mesh(new THREE.SphereGeometry(0.1), new THREE.MeshBasicMaterial({color:0xffaa00})));
                }
                else if (objData.type === 'galaxy') {
                    const galaxy = createGalaxyParticles();
                    galaxy.rotation.x = Math.PI / 3;
                    group.add(galaxy);
                }
                else if (objData.type === 'universe') {
                    group.add(new THREE.Mesh(new THREE.SphereGeometry(1, 32, 32), new THREE.MeshBasicMaterial({color: 0x8800ff, wireframe: true, transparent: true, opacity: 0.15})));
                }

                scene.add(group);
                sceneObjects.push(group);
            });

            // 6. Starfield
            const starGeo = new THREE.BufferGeometry();
            const starPos = new Float32Array(3000 * 3);
            for(let i=0; i<9000; i++) starPos[i] = (Math.random() - 0.5) * 80;
            starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
            const starField = new THREE.Points(starGeo, new THREE.PointsMaterial({color:0xffffff, size: 0.04, transparent: true, opacity: 0.6}));
            scene.add(starField);

            // 7. Loop
            const animate = () => {
                frameId = requestAnimationFrame(animate);
                currentZoom.current += (targetZoom.current - currentZoom.current) * 0.08;
                
                if (scaleLabelRef.current) {
                    const power = Math.floor(currentZoom.current);
                    scaleLabelRef.current.innerText = `10^${power} meters`;
                }
                if (nameLabelRef.current) {
                    let closestObj = OBJECTS_DATA[0];
                    let minDiff = 1000;
                    sceneObjects.forEach(obj => {
                        const diff = Math.abs(obj.userData.scaleExp - currentZoom.current);
                        if(diff < minDiff) { minDiff = diff; closestObj = obj.userData; }
                    });
                    nameLabelRef.current.innerText = closestObj.name;
                }

                sceneObjects.forEach(group => {
                    const scaleDiff = group.userData.scaleExp - currentZoom.current;
                    const renderScale = Math.pow(10, scaleDiff);
                    group.scale.setScalar(renderScale);
                    if (renderScale > 500 || renderScale < 0.0001) {
                        group.visible = false;
                    } else {
                        group.visible = true;
                        if (group.userData.type !== 'ball') group.rotation.y += 0.002;
                        if(group.userData.type === 'galaxy') {
                            group.children[0].material.opacity = Math.min(1, renderScale * 5);
                        }
                    }
                });

                starField.rotation.y = currentZoom.current * 0.02;
                composer.render();
            };
            animate();

            // 8. Resize Handler
            const handleResize = () => {
                if (!mountRef.current) return;
                const w = mountRef.current.clientWidth;
                const h = mountRef.current.clientHeight;
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                renderer.setSize(w, h);
                composer.setSize(w, h);
            };
            window.addEventListener('resize', handleResize);

            return () => {
                window.removeEventListener('resize', handleResize);
                cancelAnimationFrame(frameId);
                if (mountRef.current && renderer.domElement) {
                    mountRef.current.removeChild(renderer.domElement);
                }
                renderer.dispose();
                composer.dispose();
            };
        } catch (e) {
            console.warn("WebGL initialization failed, falling back to static view:", e);
            setHasWebgl(false);
            return () => {
                if (frameId) cancelAnimationFrame(frameId);
            };
        }
    }, []);

    const handleSliderChange = (e) => {
        targetZoom.current = parseFloat(e.target.value);
    };

    if (!hasWebgl) {
        return (
            <div className="relative w-full h-full bg-slate-900 overflow-hidden rounded-xl shadow-2xl flex items-center justify-center p-8 text-center border border-blue-500/20">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 via-transparent to-cyan-900/40" />
                <div className="relative z-10 space-y-4">
                    <div className="w-20 h-20 mx-auto rounded-full bg-blue-500/10 flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full border-2 border-blue-400/30 border-t-blue-400 animate-spin" />
                    </div>
                    <h3 className="text-xl font-bold text-blue-300">Experience Initializing</h3>
                    <p className="text-gray-400 text-sm max-w-xs">
                        We're optimizing your viewing experience. 
                        Our interactive scale model requires hardware acceleration which appears to be limited on this system.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full h-full bg-black overflow-hidden rounded-xl shadow-2xl font-mono">
            {/* 3D Canvas */}
            <div ref={mountRef} className="w-full h-full block" />

            {/* HUD Overlay */}
            <div className="absolute inset-0 pointer-events-none border border-white/10 rounded-xl">
                {/* Vignette Corners */}
                <div className="absolute top-0 left-0 w-32 h-32 border-t-2 border-l-2 border-cyan-500/30 rounded-tl-xl" />
                <div className="absolute top-0 right-0 w-32 h-32 border-t-2 border-r-2 border-cyan-500/30 rounded-tr-xl" />
                <div className="absolute bottom-0 left-0 w-32 h-32 border-b-2 border-l-2 border-cyan-500/30 rounded-bl-xl" />
                <div className="absolute bottom-0 right-0 w-32 h-32 border-b-2 border-r-2 border-cyan-500/30 rounded-br-xl" />
            </div>

            {/* Controls */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-4/5 max-w-lg bg-black/80 backdrop-blur-md border border-cyan-500/30 rounded-xl p-6 text-center text-white select-none pointer-events-auto shadow-[0_0_30px_rgba(0,255,255,0.1)]">
                
                <h2 ref={nameLabelRef} className="text-3xl font-bold mb-1 text-cyan-400 drop-shadow-[0_0_10px_rgba(0,255,255,0.8)] tracking-widest uppercase">
                    INITIALIZING
                </h2>
                <div ref={scaleLabelRef} className="text-sm text-cyan-200/70 mb-6 tracking-widest">
                    ...
                </div>
                
                <div className="relative w-full flex items-center">
                    <span className="text-xs text-cyan-600 mr-2">MICRO</span>
                    <input 
                        ref={sliderRef}
                        type="range" 
                        min="-16" 
                        max="27" 
                        step="0.01" 
                        defaultValue="-0.5"
                        onChange={handleSliderChange}
                        className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 hover:accent-cyan-300"
                    />
                    <span className="text-xs text-cyan-600 ml-2">MACRO</span>
                </div>
            </div>
        </div>
    );
}