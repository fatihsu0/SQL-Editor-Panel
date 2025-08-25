import React, { useState } from 'react';

const ImportModal = ({ onClose, onImportData }) => {
  const [importType, setImportType] = useState('csv');
  const [fileContent, setFileContent] = useState('');
  const [fileName, setFileName] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    
    reader.onload = (e) => {
      setFileContent(e.target.result);
    };
    
    reader.onerror = () => {
      setMessage({ type: 'error', text: 'Dosya okuma hatası oluştu.' });
    };
    
    reader.readAsText(file);
  };

  const parseCSV = (csvText) => {
    const lines = csvText.trim().split('\n');
    if (lines.length === 0) return [];

    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const data = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
      if (values.length === headers.length) {
        const row = {};
        headers.forEach((header, index) => {
          // Try to parse as number, otherwise keep as string
          const value = values[index];
          row[header] = !isNaN(value) && value !== '' ? parseFloat(value) : value;
        });
        data.push(row);
      }
    }

    return data;
  };

  const parseSQLInserts = (sqlText) => {
    const data = [];
    const insertRegex = /INSERT\s+INTO\s+\w+\s*\([^)]+\)\s+VALUES\s*\(([^)]+)\)/gi;
    const columnRegex = /INSERT\s+INTO\s+\w+\s*\(([^)]+)\)/i;
    
    // Extract column names from first INSERT statement
    const columnMatch = sqlText.match(columnRegex);
    if (!columnMatch) return [];
    
    const columns = columnMatch[1].split(',').map(col => col.trim().replace(/[`"']/g, ''));
    
    let match;
    while ((match = insertRegex.exec(sqlText)) !== null) {
      const values = match[1].split(',').map(val => {
        val = val.trim().replace(/^['"]|['"]$/g, ''); // Remove quotes
        return !isNaN(val) && val !== '' ? parseFloat(val) : val;
      });
      
      if (values.length === columns.length) {
        const row = {};
        columns.forEach((col, index) => {
          row[col] = values[index];
        });
        data.push(row);
      }
    }

    return data;
  };

  const handleImport = async () => {
    if (!fileContent.trim()) {
      setMessage({ type: 'error', text: 'Lütfen bir dosya seçin veya veri girin.' });
      return;
    }

    setIsLoading(true);
    
    try {
      let parsedData = [];
      
      if (importType === 'csv') {
        parsedData = parseCSV(fileContent);
      } else if (importType === 'sql') {
        parsedData = parseSQLInserts(fileContent);
      }

      if (parsedData.length === 0) {
        setMessage({ type: 'error', text: 'Geçerli veri bulunamadı. Dosya formatını kontrol edin.' });
        setIsLoading(false);
        return;
      }

      setMessage({ type: 'success', text: `${parsedData.length} kayıt başarıyla içe aktarıldı.` });
      
      setTimeout(() => {
        onImportData(parsedData);
        onClose();
      }, 1500);

    } catch (error) {
      setMessage({ type: 'error', text: 'Veri işleme hatası: ' + error.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <i className="fas fa-file-import"></i>
            Dış Veri Kaynağı İçe Aktar
          </div>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="form-group">
          <label className="form-label">Veri Türü</label>
          <select
            className="form-select"
            value={importType}
            onChange={(e) => setImportType(e.target.value)}
          >
            <option value="csv">CSV Dosyası</option>
            <option value="sql">SQL INSERT Deyimleri</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Dosya Seç</label>
          <input
            type="file"
            className="form-input"
            accept={importType === 'csv' ? '.csv' : '.sql,.txt'}
            onChange={handleFileUpload}
          />
          {fileName && (
            <div style={{ marginTop: '5px', fontSize: '12px', color: 'var(--muted)' }}>
              Seçilen dosya: {fileName}
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">
            Veri Önizleme / Manuel Giriş
            <span style={{ fontSize: '12px', color: 'var(--muted)', marginLeft: '10px' }}>
              ({importType === 'csv' ? 'CSV formatı: başlık1,başlık2\\ndeğer1,değer2' : 'SQL INSERT formatı'})
            </span>
          </label>
          <textarea
            className="form-input"
            style={{ height: '200px', fontFamily: 'monospace', fontSize: '12px' }}
            value={fileContent}
            onChange={(e) => setFileContent(e.target.value)}
            placeholder={
              importType === 'csv' 
                ? 'ad,yaş,maaş\nAhmet,25,5000\nMehmet,30,6000\nAyşe,28,5500'
                : 'INSERT INTO tablo (ad, yaş, maaş) VALUES (\'Ahmet\', 25, 5000);\nINSERT INTO tablo (ad, yaş, maaş) VALUES (\'Mehmet\', 30, 6000);'
            }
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
          <button 
            type="button" 
            className="btn btn-primary" 
            onClick={handleImport}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className="loading"></div>
                İçe Aktarılıyor...
              </>
            ) : (
              <>
                <i className="fas fa-upload"></i>
                İçe Aktar
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImportModal;
