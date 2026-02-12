import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import * as THREE from "three";
import { useLayoutEffect, useRef, useState, Suspense, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, Center, Environment, Lightformer } from "@react-three/drei";

// ✅ IMPORTS
import FloatBubble from "../../../components/FloatBubble/FloatBubble";
import CameraFocusController from "../../../components/CameraFocusController/CameraFocusController";

gsap.registerPlugin(useGSAP);

// --- 0. DATA WITH 2 IMAGES PER ROOM ---
const roomContent: Record<
  number,
  {
    title: string;
    subtitle: string;
    desc: string;
    img1: string;
    img2: string;
    price: string;
  }
> = {
  1: {
    title: "LUXURY SUITE",
    subtitle: "Oceanfront View",
    desc: "Indulge in the epitome of elegance. Our Luxury Suites offer breathtaking ocean views and bespoke furnishings.",
    price: "$450",
    img1: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=600&auto=format&fit=crop",
    img2: "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?q=80&w=600&auto=format&fit=crop",
  },
  2: {
    title: "DELUXE ROOM",
    subtitle: "Cityscape Retreat",
    desc: "Modern aesthetics meet classic comfort. Ideal for the discerning traveler seeking a quiet sanctuary.",
    price: "$280",
    img1: "https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=600&auto=format&fit=crop",
    img2: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?q=80&w=600&auto=format&fit=crop",
  },
  3: {
    title: "PRESIDENTIAL VILLA",
    subtitle: "Private Infinity Pool",
    desc: "Experience unparalleled privacy with your own infinity pool, 24-hour butler service, and expansive living areas.",
    price: "$1,200",
    img1: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=600&auto=format&fit=crop",
    img2: "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=600&auto=format&fit=crop",
  },
  4: {
    title: "GARDEN VIEW",
    subtitle: "Tropical Sanctuary",
    desc: "Immerse yourself in nature. These rooms open directly onto our award-winning tropical gardens.",
    price: "$320",
    img1: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?q=80&w=600&auto=format&fit=crop",
    img2: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?q=80&w=600&auto=format&fit=crop",
  },
  5: {
    title: "SKYLINE LOFT",
    subtitle: "Urban Luxury",
    desc: "Floor-to-ceiling windows offering breathtaking views of the city skyline. Urban luxury defined.",
    price: "$550",
    img1: "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?q=80&w=600&auto=format&fit=crop",
    img2: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=600&auto=format&fit=crop",
  },
  6: {
    title: "EXECUTIVE STUDIO",
    subtitle: "Business & Leisure",
    desc: "Designed for productivity and rest. Includes high-speed lounge access and premium amenities.",
    price: "$380",
    img1: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?q=80&w=600&auto=format&fit=crop",
    img2: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?q=80&w=600&auto=format&fit=crop",
  },
};

// --- 1. THE FEATHER COMPONENT ---
const NaturalFeather = ({
  id,
  startPos,
  targetPos,
  started,
  variant,
  delay = 0,
  activeId,
  onBubbleClick,
  allBubblesReady, // Trigger bubbles from parent
}: any) => {
  const groupRef = useRef<THREE.Group>(null!);
  const rotateRef = useRef<THREE.Group>(null!);
  const [bubbleScale, setBubbleScale] = useState(0);

  const isBurst = activeId === id;
  const { nodes, materials } = useGLTF("/models/feather_2.glb") as any;

  const getBubbleRadius = () => {
    switch (variant) {
      case "small-drag":
        return 1.8;
      case "high-drag-zig":
        return 1.8;
      case "mid-drift":
        return 1.4;
      case "upper-pendulum":
        return 1.9;
      case "side-roll-upper":
        return 2;
      default:
        return 2.2;
    }
  };

  const getFeatherScale = () => {
    switch (variant) {
      case "small-drag":
        return 0.35;
      case "high-drag-zig":
        return 0.32;
      case "side-roll-upper":
        return 0.28;
      case "mid-drift":
        return 0.4;
      default:
        return 0.55;
    }
  };

  useLayoutEffect(() => {
    Object.values(materials).forEach((mat: any) => {
      if (mat) {
        mat.color = new THREE.Color("#ffffff");
        mat.toneMapped = false;
        mat.transparent = true;
      }
    });
    [nodes.Mesh002, nodes.Mesh003].forEach((mesh) => {
      if (mesh?.material) {
        mesh.material.emissive = new THREE.Color("#ffffff");
        mesh.material.emissiveIntensity = 4.5;
      }
    });
    if (nodes.Cylinder021?.material) {
      nodes.Cylinder021.material.emissive = new THREE.Color("#ffffff");
      nodes.Cylinder021.material.emissiveIntensity = 0.7;
    }
  }, [materials, nodes]);

  // BUBBLE LOGIC: Opens when 'allBubblesReady' is true
  useFrame(() => {
    if (!started || isBurst) return;

    if (allBubblesReady) {
      // Fast pop open
      setBubbleScale(THREE.MathUtils.lerp(bubbleScale, 1, 0.1));
    } else {
      setBubbleScale(0);
    }
  });

  // ANIMATION LOGIC
  useGSAP(() => {
    if (!started || !groupRef.current) return;
    const posTl = gsap.timeline({ delay });
    const rotTl = gsap.timeline({ delay });
    const speed =
      variant === "side-roll-upper"
        ? 0.85
        : variant === "high-drag-zig"
          ? 1.2
          : 0.75;
    posTl.timeScale(speed);
    rotTl.timeScale(speed);

    const swayWidth = variant === "small-drag" ? 6.0 : 4.5;
    const totalFallTime = 11.0;

    // Falling Paths
    if (variant === "high-drag-zig") {
      posTl
        .to(groupRef.current.position, {
          x: startPos[0] + 1.5,
          y: startPos[1] + 1,
          duration: 0.8,
          ease: "power2.out",
        })
        .to(groupRef.current.position, {
          x: "-=2.5",
          y: THREE.MathUtils.lerp(startPos[1], targetPos[1], 0.35),
          duration: 1.8,
          ease: "sine.inOut",
        })
        .to(groupRef.current.position, {
          x: "+=2.0",
          y: THREE.MathUtils.lerp(startPos[1], targetPos[1], 0.7),
          duration: 1.8,
          ease: "sine.inOut",
        })
        .to(groupRef.current.position, {
          x: targetPos[0],
          y: targetPos[1],
          duration: 1.5,
          ease: "power2.inOut",
        });
      rotTl.to(rotateRef.current.rotation, {
        x: Math.PI * 0.2,
        y: Math.PI * 6,
        z: Math.PI / 1.6,
        duration: totalFallTime,
        ease: "power1.out",
      });
    } else if (variant === "mid-drift") {
      posTl
        .to(groupRef.current.position, {
          x: startPos[0] - 0.5,
          y: startPos[1] + 1.5,
          duration: 1.2,
          ease: "power2.out",
        })
        .to(groupRef.current.position, {
          x: targetPos[0] + 2,
          y: THREE.MathUtils.lerp(startPos[1] + 1.5, targetPos[1], 0.45),
          duration: 3.0,
          ease: "sine.inOut",
        })
        .to(groupRef.current.position, {
          y: targetPos[1],
          x: targetPos[0],
          duration: 2.5,
          ease: "power1.inOut",
        });
      rotTl
        .to(rotateRef.current.rotation, {
          x: "+=" + Math.PI * 2,
          y: Math.PI * 4,
          duration: 3.0,
          ease: "power1.inOut",
        })
        .to(
          rotateRef.current.rotation,
          {
            x: Math.PI / -6,
            z: -Math.PI / 8,
            duration: 2.0,
            ease: "power2.out",
          },
          ">",
        );
    } else if (variant === "side-roll-upper") {
      posTl
        .to(groupRef.current.position, {
          x: startPos[0] + 1,
          y: startPos[1] + 2,
          z: startPos[2],
          duration: 1.5,
          ease: "power2.out",
        })
        .to(groupRef.current.position, {
          x: targetPos[0] + 1.5,
          y: THREE.MathUtils.lerp(startPos[1] + 2, targetPos[1], 0.5),
          duration: 3.5,
          ease: "sine.inOut",
        })
        .to(groupRef.current.position, {
          y: targetPos[1],
          x: targetPos[0],
          duration: 2.8,
          ease: "power1.inOut",
        });
      rotTl.to(rotateRef.current.rotation, {
        x: Math.PI / 3,
        y: Math.PI * 0.5,
        z: Math.PI * 0.4,
        duration: totalFallTime,
        ease: "power2.out",
      });
    } else if (variant === "upper-pendulum") {
      posTl
        .to(groupRef.current.position, {
          x: startPos[0] + 1,
          y: startPos[1] + 3,
          z: startPos[2] - 1.5,
          duration: 1.2,
          ease: "power2.out",
        })
        .to(groupRef.current.position, {
          x: "-=2",
          y: THREE.MathUtils.lerp(startPos[1] + 3, targetPos[1], 0.5),
          duration: 2.5,
          ease: "sine.inOut",
        })
        .to(groupRef.current.position, {
          x: "+=1.5",
          y: THREE.MathUtils.lerp(startPos[1] + 3, targetPos[1], 0.8),
          duration: 2.5,
          ease: "sine.inOut",
        })
        .to(groupRef.current.position, {
          y: targetPos[1],
          x: targetPos[0],
          duration: 2.5,
          ease: "slow(0.5, 0.8, false)",
        });
      rotTl.to(rotateRef.current.rotation, {
        x: Math.PI * 0.15,
        y: Math.PI * 5,
        z: Math.PI * 0.08,
        duration: totalFallTime,
        ease: "power2.out",
      });
    } else if (variant === "small-drag") {
      posTl
        .to(groupRef.current.position, {
          x: startPos[0] - 2.5,
          y: startPos[1] + 4,
          z: startPos[2] + 1,
          duration: 1.0,
          ease: "power1.out",
        })
        .to(groupRef.current.position, {
          x: swayWidth,
          y: THREE.MathUtils.lerp(startPos[1] + 4, targetPos[1], 0.3),
          duration: totalFallTime / 3,
          ease: "sine.inOut",
        })
        .to(groupRef.current.position, {
          x: -swayWidth,
          y: THREE.MathUtils.lerp(startPos[1] + 4, targetPos[1], 0.6),
          duration: totalFallTime / 3,
          ease: "sine.inOut",
        })
        .to(groupRef.current.position, {
          x: targetPos[0],
          y: targetPos[1],
          duration: totalFallTime / 3,
          ease: "power1.inOut",
        });
      rotTl.to(rotateRef.current.rotation, {
        x: Math.PI * 0.15,
        z: Math.PI / 2,
        y: Math.PI * 4,
        duration: totalFallTime,
        ease: "sine.inOut",
      });
    } else {
      posTl
        .to(groupRef.current.position, {
          x: startPos[0] + 3,
          y: startPos[1] + 5,
          z: startPos[2] - 2,
          duration: 0.8,
          ease: "power2.out",
        })
        .to(groupRef.current.position, {
          x: -4.5,
          y: THREE.MathUtils.lerp(startPos[1] + 5, targetPos[1], 0.25),
          duration: 2.2,
          ease: "sine.inOut",
        })
        .to(groupRef.current.position, {
          x: 4.5,
          y: THREE.MathUtils.lerp(startPos[1] + 5, targetPos[1], 0.5),
          duration: 2.2,
          ease: "sine.inOut",
        })
        .to(groupRef.current.position, {
          x: targetPos[0] - 0.8,
          duration: 2.0,
          ease: "sine.out",
        })
        .to(
          groupRef.current.position,
          { y: targetPos[1], duration: 2.5, ease: "power1.inOut" },
          "-=1.8",
        )
        .to(groupRef.current.position, {
          x: targetPos[0],
          duration: 1.5,
          ease: "sine.inOut",
        });
      rotTl
        .to(rotateRef.current.rotation, {
          x: Math.PI * 0.3,
          z: Math.PI * 0.1,
          y: Math.PI * 1,
          duration: 1.5,
          ease: "power1.inOut",
        })
        .to(
          rotateRef.current.rotation,
          {
            x: "+=" + Math.PI * 2,
            z: "+=" + Math.PI * 1.2,
            duration: 2.0,
            ease: "sine.inOut",
          },
          2.0,
        )
        .to(
          rotateRef.current.rotation,
          {
            x: 0,
            z: Math.PI / 2,
            y: "+=" + Math.PI * 1.0,
            duration: totalFallTime - 3.0,
            ease: "power2.out",
          },
          ">",
        );
    }
  }, [started]);

  return (
    <group
      ref={groupRef}
      position={startPos}
      onClick={(e) => {
        e.stopPropagation();
        if (bubbleScale > 0.5) {
          onBubbleClick(id, new THREE.Vector3(...targetPos));
        }
      }}
    >
      <Center>
        <group ref={rotateRef} scale={getFeatherScale()}>
          <group position={[0, -0.6, 0]}>
            <mesh
              geometry={nodes.Cylinder021.geometry}
              material={materials["Material.006"]}
              rotation={[-0.566, 0.458, 0.274]}
            />
            <mesh
              geometry={nodes.Mesh002.geometry}
              material={nodes.Mesh002.material}
              rotation={[0, 0.529, 0]}
            />
            <mesh
              geometry={nodes.Mesh003.geometry}
              material={nodes.Mesh003.material}
              rotation={[0, 0.529, 0]}
            />
          </group>
        </group>
      </Center>
      <Suspense fallback={null}>
        <FloatBubble
          scale={bubbleScale}
          radius={getBubbleRadius()}
          isBurst={isBurst}
        />
      </Suspense>
    </group>
  );
};

// --- 2. MAIN INTERACTION COMPONENT ---
const BubbleFeather_Interaction = ({ masterTl }: any) => {
  const [started, setStarted] = useState(false);
  const [allBubblesReady, setAllBubblesReady] = useState(false); // ✅ Central State Trigger
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  const [activeId, setActiveId] = useState<number | null>(null);
  const [focusTarget, setFocusTarget] = useState<THREE.Vector3 | null>(null);

  // ✅ UPDATED EFFECT: Handles both standalone mounting AND timeline control
  useEffect(() => {
    // 1. Standalone Mount (No masterTl passed - e.g. after Swan Scroll)
    if (!masterTl?.current) {
      setStarted(true);
      gsap.to(canvasContainerRef.current, { autoAlpha: 1, duration: 0.8 });

      // ⏰ TIMER: Start bubble wrap after feathers finish falling (updated to 16s)
      const timer = setTimeout(() => {
        setAllBubblesReady(true);
      }, 16000);

      return () => clearTimeout(timer);
    }

    // 2. Timeline Controlled Mount (If part of an intro sequence)
    gsap.set(canvasContainerRef.current, { autoAlpha: 0 });
    const featherEntranceTl = gsap.timeline();

    featherEntranceTl.call(() => {
      setStarted(true);
      gsap.to(canvasContainerRef.current, {
        autoAlpha: 1,
        duration: 0.8,
        ease: "power2.out",
      });
    });

    // Add delay for bubbles in timeline mode
    featherEntranceTl.call(
      () => {
        setAllBubblesReady(true);
      },
      undefined,
      "+16.0",
    );

    masterTl.current.add(featherEntranceTl, ">");
  }, [masterTl]);

  const handleBubbleClick = (id: number, target: THREE.Vector3) => {
    setActiveId(id);
    setFocusTarget(new THREE.Vector3(target.x + 1.5, target.y, target.z));
  };

  const handleBackgroundClick = () => {
    setActiveId(null);
    setFocusTarget(null);
  };

  const activeContent = activeId ? roomContent[activeId] : null;

  return (
    <>
      {/* ✅ SPLIT SCREEN UI OVERLAY */}


      <div
        className={`fixed top-[90px] pt-5 right-0 h-[calc(100vh-90px)] w-full md:w-[50%] pad bg-black border-l border-white/5
  transform transition-transform duration-700 ease-[0.22,1,0.36,1]
  z-[9999] flex flex-col pointer-events-none
  ${activeId ? "translate-x-0 pointer-events-auto" : "translate-x-full"}`}
      >
        {activeContent && (
          <div className="font-sans text-white h-full relative flex flex-col justify-between px-8 md:px-12 pt-24 pb-10">
            {/* Close Button */}
            <button
              onClick={handleBackgroundClick}
              className="absolute top-6 left-6 text-xs text-gray-500 hover:text-white transition-colors tracking-widest uppercase"
            >
              [ CLOSE ]
            </button>

            {/* Header */}
            <div className="mb-10 text-right pt-12">
              <h2 className="text-4xl md:text-5xl font-light uppercase tracking-widest text-white mb-2 leading-tight">
                {activeContent.title}
              </h2>
              <p className="text-xs tracking-[0.3em] text-gray-400 uppercase border-b border-white/20 pb-4 inline-block">
                {activeContent.subtitle}
              </p>
            </div>

            {/* Content Section */}
            <div className="flex flex-col gap-10">
              {/* Row 1: Left Image | Right Text */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="w-full h-[220px] md:h-[200px] overflow-hidden rounded-xl shadow-2xl border border-white/10">
                  <img
                    src={activeContent.img1}
                    alt="Room View 1"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="text-gray-300 text-sm md:text-base leading-relaxed font-light">
                  {activeContent.desc}
                </div>
              </div>

              {/* Row 2: Left Text | Right Image */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="text-gray-300 text-sm md:text-base leading-relaxed font-light">
                  {activeContent.desc}
                </div>

                <div className="w-full h-[220px] md:h-[200px] overflow-hidden rounded-xl shadow-2xl border border-white/10">
                  <img
                    src={activeContent.img2}
                    alt="Room View 2"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-white/10 pt-8 mt-10 btnpad">
              <div>
                <span className="block text-xs text-gray-500 uppercase tracking-wider mb-1">
                  Nightly Rate
                </span>
                <span className="text-3xl font-light text-white">
                  {activeContent.price}
                </span>
              </div>

              <button className="border border-white/80 rounded-full btnpad  text-sm font-small tracking-[0.15em]  hover:bg-white hover:text-black transition-all duration-300">
                Book Now
              </button>
            </div>
          </div>
        )}
      </div>

      <div
        ref={canvasContainerRef}
        className="fixed inset-0 z-20 bg-black opacity-0"
      >
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 2, 18], fov: 45 }}
          onPointerMissed={handleBackgroundClick}
        >
          <CameraFocusController target={focusTarget} enabled={!!focusTarget} />
          <Environment resolution={1024}>
            <Lightformer
              intensity={2}
              rotation-x={Math.PI / 2}
              position={[0, 5, -9]}
              scale={[10, 10, 1]}
            />
            <Lightformer
              intensity={2}
              rotation-y={Math.PI / 2}
              position={[-5, 1, -1]}
              scale={[10, 2, 1]}
            />
            <Lightformer
              form="rect"
              intensity={80}
              position={[0, -36, -74]}
              scale={[100, 1, 1]}
              target={[0, 0, 0]}
            />
          </Environment>
          <ambientLight intensity={1.5} />
          <directionalLight position={[10, 10, 10]} intensity={4} />

          <group>
            {/* Pass 'allBubblesReady' to sync bubble wrapping */}
            <NaturalFeather
              id={1}
              variant="main"
              startPos={[0, 2, 0]}
              targetPos={[1.5, -4.5, 0]}
              started={started}
              activeId={activeId}
              onBubbleClick={handleBubbleClick}
              allBubblesReady={allBubblesReady}
            />
            <NaturalFeather
              id={2}
              variant="small-drag"
              startPos={[-2, 3, -2]}
              targetPos={[-3.5, -5.5, -1]}
              started={started}
              delay={0.6}
              activeId={activeId}
              onBubbleClick={handleBubbleClick}
              allBubblesReady={allBubblesReady}
            />
            <NaturalFeather
              id={3}
              variant="upper-pendulum"
              startPos={[4, 5, -3]}
              targetPos={[-1, 1.5, -2]}
              started={started}
              delay={0.3}
              activeId={activeId}
              onBubbleClick={handleBubbleClick}
              allBubblesReady={allBubblesReady}
            />
            <NaturalFeather
              id={4}
              variant="side-roll-upper"
              startPos={[1.5, 6, -1]}
              targetPos={[4.5, 2.2, -1.5]}
              started={started}
              delay={0.5}
              activeId={activeId}
              onBubbleClick={handleBubbleClick}
              allBubblesReady={allBubblesReady}
            />
            <NaturalFeather
              id={5}
              variant="mid-drift"
              startPos={[-1, 5, 2]}
              targetPos={[-6.5, 0.5, 1.0]}
              started={started}
              delay={0.8}
              activeId={activeId}
              onBubbleClick={handleBubbleClick}
              allBubblesReady={allBubblesReady}
            />
            <NaturalFeather
              id={6}
              variant="high-drag-zig"
              startPos={[4, 5, 0]}
              targetPos={[7.5, -4.5, -0.5]}
              started={started}
              delay={0.2}
              activeId={activeId}
              onBubbleClick={handleBubbleClick}
              allBubblesReady={allBubblesReady}
            />
          </group>
        </Canvas>
      </div>
    </>
  );
};

useGLTF.preload("/models/feather_2.glb");
export default BubbleFeather_Interaction;
