import React, { useState } from 'react';

const SqlEditor = ({ onExecuteQuery, isLoading }) => {
  const [query, setQuery] = useState('');

  const handleExecute = () => {
    if (query.trim()) {
      onExecuteQuery(query);
    }
  };

  const handleKeyDown = (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
      handleExecute();
    }
  };

  return (
    <div className="panel">
      <h2>
        <i className="fas fa-terminal"></i>
        SQL Editörü
      </h2>
      
      <textarea
        className="sql-editor"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="SQL sorgularınızı buraya yazın... (Ctrl+Enter ile çalıştırabilirsiniz)"
      />
      
      <button 
        className="run-btn" 
        onClick={handleExecute}
        disabled={isLoading || !query.trim()}
      >
        {isLoading ? (
          <>
            <div className="loading"></div>
            Çalıştırılıyor...
          </>
        ) : (
          <>
            <i className="fas fa-play"></i>
            Çalıştır
          </>
        )}
      </button>
    </div>
  );
};

export default SqlEditor;
