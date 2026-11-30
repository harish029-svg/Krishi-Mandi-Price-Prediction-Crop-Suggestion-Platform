/* eslint-disable react/prop-types */

function MapButton({ children, fn }) {
  return (
    <button
      onClick={fn}
      //   className="absolute cursor-pointer bottom-4 left-1/2 z-[1000] -translate-x-1/2 text-dark-1 text-[1.4rem] font-bold shadow-[0_0.4rem_1.2rem_rgba(36,42,46,0.16)]"

      className="absolute bottom-4 left-1/2 z-[1000] -translate-x-1/2 cursor-pointer
        rounded-full px-6 py-3
        bg-[var(--color-brand--2)]/50 backdrop-blur-sm
        border border-white/20
        text-dark-1 text-[1.1rem] font-semibold
        shadow-[0_4px_16px_rgba(36,42,46,0.2)]
        transition-all duration-200 ease-in-out
        hover:bg-[var(--color-brand--2)] hover:shadow-[0_6px_20px_rgba(36,42,46,0.3)]
        hover:-translate-x-1/2 hover:-translate-y-0.5
        active:scale-95"
    >
      {children}
    </button>
  );
}

export default MapButton;
