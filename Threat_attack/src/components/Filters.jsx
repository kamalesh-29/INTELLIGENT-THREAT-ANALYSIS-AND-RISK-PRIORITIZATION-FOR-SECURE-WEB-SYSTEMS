import { useState } from "react";

function Filters() {
  const [searchValue, setSearchValue] = useState("");
  const [selectedType, setSelectedType] = useState("All Types");

  const handleSearchChange = (e) => {
    setSearchValue(e.target.value);
  };

  const handleTypeChange = (e) => {
    setSelectedType(e.target.value);
  };

  const styles = {
    container: {
      display: 'flex',
      gap: '16px',
      marginBottom: '24px',
      flexWrap: 'wrap',
      alignItems: 'center',
      padding: '8px 0'
    },
    searchWrapper: {
      position: 'relative',
      flex: '1',
      minWidth: '250px'
    },
    searchIcon: {
      position: 'absolute',
      left: '14px',
      top: '50%',
      transform: 'translateY(-50%)',
      fontSize: '16px',
      color: '#9ca3af',
      pointerEvents: 'none'
    },
    searchInput: {
      width: '100%',
      padding: '12px 16px 12px 42px',
      background: 'rgba(31, 41, 55, 0.8)',
      border: '1px solid rgba(75, 85, 99, 0.5)',
      borderRadius: '12px',
      fontSize: '14px',
      color: '#ffffff',
      outline: 'none',
      transition: 'all 0.3s ease',
      fontFamily: 'inherit',
      boxSizing: 'border-box'
    },
    clearButton: {
      position: 'absolute',
      right: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      background: 'none',
      border: 'none',
      color: '#9ca3af',
      cursor: 'pointer',
      fontSize: '14px',
      padding: '4px',
      display: searchValue ? 'flex' : 'none',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: '50%',
      width: '24px',
      height: '24px'
    },
    selectWrapper: {
      position: 'relative',
      minWidth: '160px'
    },
    selectIcon: {
      position: 'absolute',
      left: '14px',
      top: '50%',
      transform: 'translateY(-50%)',
      fontSize: '14px',
      color: '#9ca3af',
      pointerEvents: 'none'
    },
    select: {
      width: '100%',
      padding: '12px 16px 12px 38px',
      background: 'rgba(31, 41, 55, 0.8)',
      border: '1px solid rgba(75, 85, 99, 0.5)',
      borderRadius: '12px',
      fontSize: '14px',
      color: '#ffffff',
      outline: 'none',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      fontFamily: 'inherit',
      appearance: 'none',
      boxSizing: 'border-box'
    },
    dropdownArrow: {
      position: 'absolute',
      right: '14px',
      top: '50%',
      transform: 'translateY(-50%)',
      fontSize: '12px',
      color: '#9ca3af',
      pointerEvents: 'none'
    },
    filterBadge: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '8px 16px',
      background: 'rgba(34, 197, 94, 0.1)',
      borderRadius: '12px',
      border: '1px solid rgba(34, 197, 94, 0.2)'
    },
    activeFilters: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      flexWrap: 'wrap'
    },
    filterTag: {
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      padding: '4px 12px',
      background: 'rgba(34, 197, 94, 0.15)',
      borderRadius: '20px',
      fontSize: '12px',
      color: '#22c55e',
      border: '1px solid rgba(34, 197, 94, 0.3)'
    },
    clearAll: {
      background: 'none',
      border: 'none',
      color: '#9ca3af',
      fontSize: '12px',
      cursor: 'pointer',
      padding: '4px 8px',
      borderRadius: '6px',
      transition: 'all 0.2s ease'
    },
    resultsCount: {
      fontSize: '12px',
      color: '#9ca3af',
      marginLeft: 'auto'
    }
  };

  const clearSearch = () => {
    setSearchValue("");
  };

  const clearAllFilters = () => {
    setSearchValue("");
    setSelectedType("All Types");
  };

  const hasActiveFilters = searchValue !== "" || selectedType !== "All Types";

  return (
    <div>
      <div style={styles.container}>
        <div style={styles.searchWrapper}>
          <span style={styles.searchIcon}>🔍</span>
          <input
            placeholder="Search IP address..."
            className="search-input"
            value={searchValue}
            onChange={handleSearchChange}
            style={styles.searchInput}
            onFocus={(e) => e.target.style.borderColor = '#22c55e'}
            onBlur={(e) => e.target.style.borderColor = 'rgba(75, 85, 99, 0.5)'}
          />
          {searchValue && (
            <button
              onClick={clearSearch}
              style={styles.clearButton}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#ff6b6b';
                e.currentTarget.style.background = 'rgba(255, 107, 107, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#9ca3af';
                e.currentTarget.style.background = 'none';
              }}
            >
              ✕
            </button>
          )}
        </div>

        <div style={styles.selectWrapper}>
          <span style={styles.selectIcon}>📋</span>
          <select
            value={selectedType}
            onChange={handleTypeChange}
            style={styles.select}
            onFocus={(e) => e.target.style.borderColor = '#22c55e'}
            onBlur={(e) => e.target.style.borderColor = 'rgba(75, 85, 99, 0.5)'}
          >
            <option value="All Types">All Types</option>
            <option value="DDoS">DDoS Attack</option>
            <option value="Brute Force">Brute Force</option>
            <option value="SQL Injection">SQL Injection</option>
            <option value="XSS">XSS Attack</option>
            <option value="Command Injection">Command Injection</option>
            <option value="DoS">DoS Attack</option>
            <option value="Normal">Normal Traffic</option>
          </select>
          <span style={styles.dropdownArrow}>▼</span>
        </div>

        {hasActiveFilters && (
          <div style={styles.filterBadge}>
            <span>🔍</span>
            <span style={{ fontSize: '12px', color: '#22c55e' }}>Active Filters</span>
          </div>
        )}
      </div>

      {hasActiveFilters && (
        <div style={styles.activeFilters}>
          {searchValue && (
            <div style={styles.filterTag}>
              <span>🔍</span>
              <span>IP: {searchValue}</span>
              <button
                onClick={clearSearch}
                style={{ background: 'none', border: 'none', color: '#22c55e', cursor: 'pointer', fontSize: '12px' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#ff6b6b'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#22c55e'}
              >
                ✕
              </button>
            </div>
          )}
          {selectedType !== "All Types" && (
            <div style={styles.filterTag}>
              <span>📋</span>
              <span>Type: {selectedType}</span>
              <button
                onClick={() => setSelectedType("All Types")}
                style={{ background: 'none', border: 'none', color: '#22c55e', cursor: 'pointer', fontSize: '12px' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#ff6b6b'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#22c55e'}
              >
                ✕
              </button>
            </div>
          )}
          <button
            onClick={clearAllFilters}
            style={styles.clearAll}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#ff6b6b';
              e.currentTarget.style.background = 'rgba(255, 107, 107, 0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#9ca3af';
              e.currentTarget.style.background = 'none';
            }}
          >
            Clear All
          </button>
        </div>
      )}

      <style>{`
        .search-input::placeholder {
          color: #6b7280;
        }
        
        .search-input:-webkit-autofill,
        .search-input:-webkit-autofill:hover,
        .search-input:-webkit-autofill:focus {
          -webkit-box-shadow: 0 0 0 30px rgba(31, 41, 55, 0.8) inset !important;
          -webkit-text-fill-color: #ffffff !important;
        }
        
        select option {
          background: #1f2937;
          color: #ffffff;
          padding: 8px;
        }
        
        select option:hover {
          background: #22c55e;
        }
      `}</style>
    </div>
  );
}

export default Filters;