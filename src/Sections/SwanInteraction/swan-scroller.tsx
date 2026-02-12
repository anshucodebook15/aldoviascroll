import { useEffect, useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  onComplete?: () => void; 
};

const TOTAL_FRAMES = 55; 
const MANUAL_END_FRAME = 53; 

const getFramePath = (index: number) => {
  if (index <= 20) {
    const paddedIndex = String(index).padStart(3, "0");
    return `/assets/swan-front/ezgif-frame-${paddedIndex}.png`;
  } else {
    const fileIndex = (index - 20) + 5; 
    const paddedIndex = String(fileIndex).padStart(3, "0");
    return `/assets/swanfly/ezgif-frame-${paddedIndex}.jpg`;
  }
};

const SwanInteraction = ({ onComplete }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const frameObj = useRef({ frame: 1 });
  const isAutoPlaying = useRef(false);

  useEffect(() => {
    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = getFramePath(i);
    }
  }, []);

  useLayoutEffect(() => {
    if (!containerRef.current || !imgRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top top",
        end: "+=300%", 
        scrub: 0.5,
        pin: true,
        onUpdate: (self) => {
          if (!isAutoPlaying.current) {
            const currentFrame = Math.max(1, Math.floor(self.progress * MANUAL_END_FRAME));
            frameObj.current.frame = currentFrame;
            if (imgRef.current) imgRef.current.src = getFramePath(currentFrame);
          }
        },
        onLeave: () => {
          if (isAutoPlaying.current) return;
          isAutoPlaying.current = true;

          // ✅ INSTANT FINISH: No fade out here, just finish frames and signal
          gsap.to(frameObj.current, {
            frame: TOTAL_FRAMES,
            duration: 0.3, 
            ease: "none",
            roundProps: "frame",
            onUpdate: () => {
              if (imgRef.current) imgRef.current.src = getFramePath(frameObj.current.frame);
            },
            onComplete: () => {
                // Tell parent to start feathers immediately
                if (onComplete) onComplete();
            }
          });
        }
      });
    }, containerRef);

    return () => ctx.revert();
  }, [onComplete]);

  return (
    <section ref={containerRef} className="relative w-full h-screen z-40 bg-black">
      <div className="relative w-full h-full overflow-hidden">
        <img ref={imgRef} src={getFramePath(1)} className="w-full h-full object-cover" />
      </div>
    </section>
  );
};

export default SwanInteraction;