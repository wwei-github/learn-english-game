import type { ReactNode } from 'react';
import { useDeviceClass } from '../../core/layout/SafePlayStage';
import { sfxEngine } from '../../core/audio/sfxEngine';

/** Tactile storybook button with device-aware minimum touch target sizing and tap SFX. */
export function StorybookButton({
  children,
  onClick,
  color = '#FFD166',
  className = '',
  disabled = false,
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  color?: string;
  className?: string;
  disabled?: boolean;
  ariaLabel?: string;
}) {
  const device = useDeviceClass();
  const minSizeClass =
    device === 'expanded' ? 'min-h-[72px] min-w-[72px]' : 'min-h-[56px] min-w-[56px]';

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={() => {
        sfxEngine.play('tap');
        onClick?.();
      }}
      style={{ backgroundColor: color }}
      className={`${minSizeClass} px-5 py-2.5 rounded-3xl border-[3px] border-[#382C4E] shadow-[0_5px_0_#382C4E] active:translate-y-1 active:shadow-[0_2px_0_#382C4E] font-extrabold text-[#382C4E] transition-transform flex items-center justify-center gap-2 disabled:opacity-50 ${className}`.trim()}
    >
      {children}
    </button>
  );
}
