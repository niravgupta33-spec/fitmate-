// SearchBar Component with Debounce & useRef (Lectures 31-36, 61-66, 67-72)
import { useRef } from 'react';
import { FiSearch, FiX } from 'react-icons/fi';
import './Common.css';

const SearchBar = ({ value, onChange, placeholder = 'Search...' }) => {
  const inputRef = useRef(null);

  const handleClear = () => {
    onChange('');
    inputRef.current?.focus();
  };

  return (
    <div className="search-bar">
      <FiSearch className="search-icon" />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        id="search-input"
        aria-label="Search"
      />
      {value && (
        <button
          type="button"
          className="search-clear-btn"
          onClick={handleClear}
          aria-label="Clear search"
          style={{
            background: 'transparent',
            border: 'none',
            color: 'inherit',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            padding: '0 4px',
          }}
        >
          <FiX size={16} />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
