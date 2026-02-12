import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

// Fixed interface
interface LogoRevealProps {
  masterTl?: React.RefObject<gsap.core.Timeline | null>;
  onFinish: () => void;
}

// ✅ Prefixing with _ prevents the "declared but never read" error
const LogoReveal = ({ masterTl: _masterTl, onFinish }: LogoRevealProps) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);

  useLayoutEffect(() => {
    if (!sectionRef.current || !logoRef.current) return;

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.delayedCall(0.1, onFinish);
      }
    });

    gsap.set(sectionRef.current, { autoAlpha: 0 });
    gsap.set(logoRef.current, { scale: 0.8, autoAlpha: 0 });

    tl.to(sectionRef.current, {
      autoAlpha: 1,
      duration: 0.8,
    })
    .to(logoRef.current, {
      scale: 1,
      autoAlpha: 1,
      duration: 1.2,
      ease: "power4.out",
    })
    .to({}, { duration: 1.5 }) 
    .to(sectionRef.current, {
      autoAlpha: 0,
      duration: 0.8,
    });

    return () => {
      tl.kill();
    };
  }, [onFinish]);

  return (
    <div 
      ref={sectionRef} 
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black"
    >
      <img 
        ref={logoRef} 
        src="/assets/logo/aldovialogo.svg" 
        alt="Logo" 
        className="w-96" 
      />
    </div>
  );
};

export default LogoReveal;