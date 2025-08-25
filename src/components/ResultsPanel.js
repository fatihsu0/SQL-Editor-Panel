import React from 'react';

const ResultsPanel = ({ results, isLoading, onShowChart, hasValidResults }) => {
  const renderTable = (data) => {
    if (!data || data.length === 0) return null;

    const columns = Object.keys(data[0]);
    
    return (
      <div className="table-container">
        <table>
          <thead>
            <tr>
              {columns.map(column => (
                <th key={column}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr key={index}>
                {columns.map(column => (
                  <td key={column}>
                    {row[column] !== null && row[column] !== undefined 
                      ? String(row[column]) 
                      : 'NULL'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="placeholder">
          <div className="loading"></div>
          <span style={{ marginLeft: '10px' }}>Sorgu çalıştırılıyor...</span>
        </div>
      );
    }

    if (!results) {
      return (
        <div className="placeholder">
          Henüz sorgu çalıştırılmadı.
        </div>
      );
    }

    if (results.error) {
      return (
        <div className="message error">
          <i className="fas fa-exclamation-triangle"></i>
          {results.error}
        </div>
      );
    }

    if (results.results && results.results.length > 0) {
      // Check if it's a status message
      if (results.results[0].status) {
        return (
          <div className="message success">
            <i className="fas fa-check-circle"></i>
            {results.results[0].status}
          </div>
        );
      }

      return renderTable(results.results);
    }

    return (
      <div className="placeholder">
        Sorgu sonucu boş.
      </div>
    );
  };

  return (
    <div className="panel">
      <div className="results-header">
        <h2>
          <i className="fas fa-table"></i>
          Sorgu Sonuçları
        </h2>
        
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            className="chart-btn"
            onClick={onShowChart}
            disabled={!hasValidResults}
            title={hasValidResults ? "Grafik oluştur" : "Grafik oluşturmak için geçerli tablo verisi gerekli"}
          >
            <i className="fas fa-chart-bar"></i>
            Grafik Oluştur
          </button>
        </div>
      </div>
      
      <div className="results-content">
        {renderContent()}
      </div>
    </div>
  );
};

export default ResultsPanel;
