import React, { useState } from 'react';

const Sidebar = ({ 
  databases, 
  activeDb, 
  tables, 
  onSwitchDatabase, 
  onDeleteDatabase, 
  onCreateDatabase, 
  onCreateTable 
}) => {
  const [expandedDbs, setExpandedDbs] = useState({});

  const toggleDatabase = (dbName) => {
    setExpandedDbs(prev => ({
      ...prev,
      [dbName]: !prev[dbName]
    }));
  };

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <img 
          src="https://lotusaibilisim.com/wp-content/uploads/2024/01/PNG-FORMAT.png" 
          alt="Lotus AI" 
          className="sidebar-logo-img"
          onClick={() => window.open('https://lotusaibilisim.com/', '_blank')}
        />
      </div>
      
      <h2>
        <i className="fas fa-database"></i>
        Veritabanları
      </h2>
      
      <div className="active-db">
        <i className="fas fa-toggle-on"></i>
        Aktif DB: <span>{activeDb}</span>
      </div>

      <div className="databases-container">
        {databases.map(db => (
          <div key={db} className="db-item">
            <div 
              className={`db-header ${db === activeDb ? 'active' : ''}`}
              onClick={() => toggleDatabase(db)}
            >
              <div className="db-info">
                <i className="fas fa-database"></i>
                <span>{db}</span>
              </div>
              <div className="db-controls">
                <button
                  className={`db-activate-btn ${db === activeDb ? 'active' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSwitchDatabase(db);
                  }}
                  title="Bu veritabanını aktif yap"
                >
                  <i className="fas fa-circle"></i>
                </button>
                <button
                  className="db-delete-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteDatabase(db);
                  }}
                  title="Bu veritabanını sil"
                >
                  <i className="fas fa-trash"></i>
                </button>
                <i className={`fas fa-chevron-down ${expandedDbs[db] ? 'fa-rotate-180' : ''}`}></i>
              </div>
            </div>
            
            {expandedDbs[db] && db === activeDb && (
              <div className="db-tables expanded">
                {tables.length > 0 ? (
                  tables.map(table => (
                    <div key={table} className="table-item">
                      <span>
                        <i className="fas fa-table"></i>
                        {table}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="placeholder" style={{ padding: '10px', textAlign: 'center' }}>
                    Tablo bulunamadı
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <button className="create-btn" onClick={onCreateDatabase}>
        <i className="fas fa-plus-circle"></i>
        Yeni Veritabanı Oluştur
      </button>
      
      <button className="create-btn" onClick={onCreateTable}>
        <i className="fas fa-plus-circle"></i>
        Yeni Tablo Oluştur
      </button>
    </div>
  );
};

export default Sidebar;
