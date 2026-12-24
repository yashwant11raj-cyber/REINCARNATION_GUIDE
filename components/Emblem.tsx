// Original line-art emblems. series.emblem_type picks one of these names.
const paths = {
  compass: (
    <>
      <circle cx="32" cy="32" r="24" />
      <path d="M41 23 36 36 23 41 28 28Z" />
      <path d="M32 4v6M32 54v6M4 32h6M54 32h6" />
    </>
  ),
  sword: (
    <>
      <path d="M32 4 38 14V42H26V14Z" />
      <path d="M32 14v22M18 42h28M32 42v12" />
      <circle cx="32" cy="58" r="4" />
    </>
  ),
  cauldron: (
    <>
      <path d="M14 26h36M18 26c-12 14-4 30 14 30s26-16 14-30" />
      <path d="M20 54l-4 6M44 54l4 6" />
      <circle cx="26" cy="16" r="4" />
      <circle cx="39" cy="9" r="3" />
    </>
  ),
  book: (
    <>
      <path d="M32 16C24 9 14 9 8 12v38c6-3 16-3 24 4 8-7 18-7 24-4V12c-6-3-16-3-24 4Z" />
      <path d="M32 16v38" />
    </>
  ),
  crown: (
    <>
      <path d="M10 46 8 18l14 12 10-18 10 18 14-12-2 28Z" />
      <path d="M10 54h44" />
    </>
  ),
};

export type EmblemType = keyof typeof paths;

export default function Emblem({ type, className }: { type: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {Object.hasOwn(paths, type) ? paths[type as EmblemType] : paths.compass}
    </svg>
  );
}
