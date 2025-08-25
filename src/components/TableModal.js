import React, { useState } from 'react';

const TableModal = ({ onClose, onCreateTable }) => {
  const [tableName, setTableName] = useState('');
  const [columns, setColumns] = useState([{ name: '', type: 'INTEGER' }]);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const dataTypes = [
    'INTEGER',
    'DOUBLE',
    'FLOAT',
    'CHAR(255)',
    'BOOLEAN',
    'TEXT',
    'VARCHAR(255)',
    'DATE',
    'TIMESTAMP'
  ];

  const addColumn = () => {
    setColumns([...columns, { name: '', type: 'INTEGER' }]);
  };

  const removeColumn = (index) => {
    if (columns.length > 1) {
      setColumns(columns.filter((_, i) => i !== index));
    }
  };

  const updateColumn = (index, field, value) => {
    const updatedColumns = columns.map((col, i) => 
      i === index ? { ...col, [field]: value } : col
    );
    setColumns(updatedColumns);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!tableName.trim()) {
      setMessage({ type: 'error', text: 'Tablo adı gerekli.' });
      return;
    }

    const validColumns = columns.filter(col => col.name.trim());
    if (validColumns.length === 0) {
      setMessage({ type: 'error', text: 'En az bir sütun gerekli.' });
      return;
    }

    setIsLoading(true);
    const result = await onCreateTable(tableName.trim(), validColumns);
    setIsLoading(false);

    if (result.success) {
      setMessage({ type: 'success', text: result.message });
      setTimeout(() => {
        onClose();
      }, 1500);
    } else {
      setMessage({ type: 'error', text: result.message });
    }
  };

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <i className="fas fa-table"></i>
            Yeni Tablo Oluştur
          </div>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Tablo Adı</label>
            <input
              type="text"
              className="form-input"
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              placeholder="Tablo adını girin"
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="form-label">Sütunlar</label>
            <div className="columns-container" style={{ maxHeight: '300px', overflowY: 'auto' }}>
              {columns.map((column, index) => (
                <div key={index} className="column-row" style={{ display: 'flex', gap: '10px', marginBottom: '10px', alignItems: 'center' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Sütun adı"
                    value={column.name}
                    onChange={(e) => updateColumn(index, 'name', e.target.value)}
                    style={{ flex: 2 }}
                  />
                  <select
                    className="form-select"
                    value={column.type}
                    onChange={(e) => updateColumn(index, 'type', e.target.value)}
                    style={{ flex: 1 }}
                  >
                    {dataTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => removeColumn(index)}
                    disabled={columns.length === 1}
                    style={{ padding: '8px 12px', fontSize: '12px' }}
                  >
                    Sil
                  </button>
                </div>
              ))}
            </div>
            <button type="button" className="btn btn-secondary" onClick={addColumn} style={{ marginTop: '10px' }}>
              <i className="fas fa-plus"></i>
              Sütun Ekle
            </button>
          </div>

          {message && (
            <div className={`message ${message.type}`}>
              <i className={`fas ${message.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'}`}></i>
              {message.text}
            </div>
          )}

          <div style={{ textAlign: 'right', marginTop: '20px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              İptal
            </button>
            <button type="submit" className="btn btn-primary" disabled={isLoading}>
              {isLoading ? (
                <>
                  <div className="loading"></div>
                  Oluşturuluyor...
                </>
              ) : (
                'Tablo Oluştur'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TableModal;
