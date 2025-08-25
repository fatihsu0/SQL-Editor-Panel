import React, { useState } from 'react';

const DatabaseModal = ({ onClose, onCreateDatabase }) => {
  const [dbName, setDbName] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!dbName.trim()) {
      setMessage({ type: 'error', text: 'Veritabanı adı gerekli.' });
      return;
    }

    setIsLoading(true);
    const result = await onCreateDatabase(dbName.trim());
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
            <i className="fas fa-database"></i>
            Yeni Veritabanı Oluştur
          </div>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Veritabanı Adı</label>
            <input
              type="text"
              className="form-input"
              value={dbName}
              onChange={(e) => setDbName(e.target.value)}
              placeholder="Veritabanı adını girin"
              autoFocus
            />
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
                'Oluştur'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DatabaseModal;
