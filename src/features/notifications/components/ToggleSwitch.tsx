interface ToggleSwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
}

/** 켜짐/꺼짐 스위치 (Figma: 알림 설정 토글) */
export function ToggleSwitch({ checked, onChange, label }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-8 w-[56px] shrink-0 rounded-full transition-colors ${checked ? 'bg-gray-800' : 'bg-gray-200'}`}
    >
      <span
        className={`absolute top-1 size-6 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.15)] transition-transform ${
          checked ? 'translate-x-[28px]' : 'translate-x-1'
        } left-0`}
      />
    </button>
  )
}
