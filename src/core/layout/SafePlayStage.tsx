import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type DeviceClass = 'compact' | 'medium' | 'expanded';

export function classifyDevice(width: number, height: number): DeviceClass {
  const shortestSide = Math.min(width, height);
  if (shortestSide < 600) return 'compact';
  if (shortestSide < 840) return 'medium';
  return 'expanded';
}

interface StageMetrics {
  deviceClass: DeviceClass;
  isPortrait: boolean;
  width: number;
  height: number;
}

const StageContext = createContext<StageMetrics>({
  deviceClass: 'compact',
  isPortrait: false,
  width: 844,
  height: 390,
});

export function useDeviceClass(): DeviceClass {
  return useContext(StageContext).deviceClass;
}

export function SafePlayStage({
  backdrop,
  children,
}: {
  backdrop?: ReactNode;
  children: ReactNode;
}) {
  const [size, setSize] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 844,
    height: typeof window !== 'undefined' ? window.innerHeight : 390,
  }));

  useEffect(() => {
    const onResize = () => {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const deviceClass = classifyDevice(size.width, size.height);
  const isPortrait = size.height > size.width;

  return (
    <StageContext.Provider value={{ deviceClass, isPortrait, ...size }}>
      <div
        data-device-class={deviceClass}
        className="relative w-screen h-screen overflow-hidden select-none"
      >
        {/* Bleeding scenic backdrop */}
        <div className="absolute inset-0 pointer-events-none">
          {backdrop ?? (
            <div className="w-full h-full bg-gradient-to-b from-[#BDE6F9] via-[#E6F7FF] to-[#C8F0C4]" />
          )}
        </div>

        {/* Safe interactive stage */}
        <div
          className="relative z-10 w-full h-full flex flex-col items-center justify-center"
          style={{
            paddingTop: 'max(env(safe-area-inset-top, 0px), 10px)',
            paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 10px)',
            paddingLeft: 'max(env(safe-area-inset-left, 0px), 14px)',
            paddingRight: 'max(env(safe-area-inset-right, 0px), 14px)',
          }}
        >
          <div className="w-full h-full max-w-[1200px] flex flex-col">{children}</div>
        </div>

        {/* Icon-only portrait rotation overlay (zero text) */}
        {isPortrait && (
          <div
            data-testid="portrait-rotate-hint"
            className="absolute inset-0 z-50 flex items-center justify-center bg-[#FFF9EC]/95"
          >
            <svg width="140" height="140" viewBox="0 0 140 140" aria-label="Rotate device to landscape">
              <rect x="44" y="20" width="52" height="90" rx="10" fill="#FFE082" stroke="#382C4E" strokeWidth="4" />
              <circle cx="70" cy="98" r="4" fill="#382C4E" />
              <path
                d="M 108 55 A 38 38 0 0 1 85 112"
                fill="none"
                stroke="#FF8A7A"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <polygon points="82,118 92,102 98,116" fill="#FF8A7A" />
            </svg>
          </div>
        )}
      </div>
    </StageContext.Provider>
  );
}
