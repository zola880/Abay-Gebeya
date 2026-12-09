// frontend/src/components/common/Monogram.jsx
// Line-art AG monogram used in navbar, hero bag and footer
const Monogram = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 48 48"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M17 13a7 7 0 0 1 14 0" />
    <path d="M8 40 17 16l9 24" />
    <path d="M11.5 32h11" />
    <path d="M39 21a9.5 9.5 0 1 0 1.5 14H33" />
  </svg>
);

export default Monogram;