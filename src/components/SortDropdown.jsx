import { useState, useRef, useEffect } from 'react';

const OPTIONS = [
  { value: 'popularityRank', label: 'Más populares' },
  { value: '-startDate', label: 'Más recientes (año ↓)' },
  { value: 'startDate', label: 'Más antiguos (año ↑)' },
  { value: '-averageRating', label: 'Mejor valorados' },
];

export function SortDropdown({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const boxRef = useRef(null);

  const selected = OPTIONS.find((opt) => opt.value === value) || OPTIONS[0];

  // Cierra el menú si haces clic fuera de él
  useEffect(() => {
    function handleClickOutside(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="sort-dropdown" ref={boxRef}>
      <button
        type="button"
        className="sort-dropdown__trigger"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span>{selected.label}</span>
        <span>{isOpen ? '▴' : '▾'}</span>
      </button>

      {isOpen && (
        <div className="sort-dropdown__menu">
          {OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`sort-dropdown__option ${
                opt.value === value ? 'sort-dropdown__option--active' : ''
              }`}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}