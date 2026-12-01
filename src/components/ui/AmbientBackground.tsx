export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#09090b]"
    >
      <div className="ambient-grid absolute inset-0" />
      <div className="ambient-orb ambient-orb-emerald absolute -left-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-emerald-500/15 blur-[130px]" />
      <div className="ambient-orb ambient-orb-cyan absolute -right-40 top-[28%] h-[30rem] w-[30rem] rounded-full bg-cyan-500/10 blur-[130px]" />
      <div className="ambient-orb ambient-orb-teal absolute bottom-[-14rem] left-[32%] h-[34rem] w-[34rem] rounded-full bg-teal-400/10 blur-[130px]" />
    </div>
  );
}
