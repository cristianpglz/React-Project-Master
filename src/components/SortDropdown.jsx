import { useState, useRef, useEffect } from 'react';

// Valores compatibles directamente con el parámetro `sort=` de Kitsu API.
const SORT_OPTIONS = [
  { value: 'popularityRank', label: 'Más populares' },
  { value: '-startDate', label: 'Más recientes (año ↓)' },
  { value: 'startDate', label: 'Más antiguos (año ↑)' },
  { value: '-averageRating', label: 'Mejor valorados' },
];

/**
 * Selector de ordenación personalizado (reemplaza al `<select>` nativo para
 * mantener el estilo oscuro y el resaltado rosa del tema en todos los navegadores).
 */
export function SortDropdown({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedOption = SORT_OPTIONS.find((option) => option.value === value) || SORT_OPTIONS[0];

  // Cierra el menú desplegable cuando el usuario hace clic fuera del componente.
  useEffect(() => {
    function handleOutsideClick(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <div className="sort-dropdown" ref={dropdownRef}>
      <button
        type="button"
        className="sort-dropdown__trigger"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
      >
        <span>{selectedOption.label}</span>
        <span>{isOpen ? '▴' : '▾'}</span>
      </button>

      {isOpen && (
        <div className="sort-dropdown__menu">
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`sort-dropdown__option ${
                option.value === value ? 'sort-dropdown__option--active' : ''
              }`}
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
