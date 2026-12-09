// frontend/src/components/common/Monogram.jsx
// Clean line-art AG monogram (navbar, hero bag, footer)
const Monogram = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 64 64"
    fill="none"
    stroke="currentColor"
    strokeWidth="3.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {/* bag-handle arc */}
    <path d="M22 18a10 10 0 0 1 20 0" />
    {/* letter A */}
    <path d="M12 52 24 22l12 30" />
    <path d="M17 42h14" />
    {/* letter G */}
    <path d="M53.5 27.5A14 14 0 1 0 56 42H46" />
  </svg>
);

export default Monogram;