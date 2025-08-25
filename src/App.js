import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import SqlEditor from './components/SqlEditor';
import ResultsPanel from './components/ResultsPanel';
import DatabaseModal from './components/DatabaseModal';
import TableModal from './components/TableModal';
import ChartModal from './components/ChartModal';

function App() {
  const [databases, setDatabases] = useState([]);
  const [activeDb, setActiveDb] = useState('lotusdb');
  const [tables, setTables] = useState([]);
  const [queryResults, setQueryResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showDbModal, setShowDbModal] = useState(false);
  const [showTableModal, setShowTableModal] = useState(false);
  const [showChartModal, setShowChartModal] = useState(false);

  useEffect(() => {
    loadDatabases();
    loadTables();
  }, []);

  const loadDatabases = async () => {
    try {
      const response = await fetch('/list-databases/');
      const data = await response.json();
      if (data.databases) {
        setDatabases(data.databases);
      }
    } catch (error) {
      console.error('Error loading databases:', error);
    }
  };

  const loadTables = async () => {
    try {
      const response = await fetch('/list-tables/');
      const data = await response.json();
      if (data.tables) {
        setTables(data.tables);
      }
    } catch (error) {
      console.error('Error loading tables:', error);
    }
  };

  const executeQuery = async (query) => {
    setIsLoading(true);
    try {
      const response = await fetch('/execute-query/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query })
      });
      
      const data = await response.json();
      
      if (data.error) {
        setQueryResults({ error: data.error });
      } else {
        setQueryResults({ results: data.results });
      }
    } catch (error) {
      setQueryResults({ error: 'Sorgu çalıştırılırken hata oluştu: ' + error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const switchDatabase = async (dbName) => {
    try {
      const response = await fetch('/set-active-db/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ db_name: dbName })
      });
      
      const data = await response.json();
      
      if (data.status === 'ok') {
        setActiveDb(dbName);
        loadTables();
      }
    } catch (error) {
      console.error('Error switching database:', error);
    }
  };

  const createDatabase = async (dbName) => {
    try {
      const response = await fetch('/create-db/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ db_name: dbName })
      });
      
      const data = await response.json();
      
      if (data.status === 'success') {
        loadDatabases();
        setShowDbModal(false);
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.message };
      }
    } catch (error) {
      return { success: false, message: 'Veritabanı oluşturulurken hata oluştu: ' + error.message };
    }
  };

  const deleteDatabase = async (dbName) => {
    if (dbName === activeDb) {
      alert('Aktif veritabanını silemezsiniz. Önce başka bir veritabanına geçin.');
      return;
    }

    if (window.confirm(`"${dbName}" veritabanını silmek istediğinizden emin misiniz?`)) {
      try {
        const response = await fetch('/delete-db/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ db_name: dbName })
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
          loadDatabases();
        } else {
          alert(data.message);
        }
      } catch (error) {
        alert('Veritabanı silinirken hata oluştu: ' + error.message);
      }
    }
  };

  const createTable = async (tableName, columns) => {
    try {
      const response = await fetch('/create-table/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          table_name: tableName, 
          columns: columns 
        })
      });
      
      const data = await response.json();
      
      if (data.status === 'success') {
        loadTables();
        setShowTableModal(false);
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.message };
      }
    } catch (error) {
      return { success: false, message: 'Tablo oluşturulurken hata oluştu: ' + error.message };
    }
  };

  const hasValidResults = () => {
    return queryResults && 
           queryResults.results && 
           Array.isArray(queryResults.results) && 
           queryResults.results.length > 0 &&
           !queryResults.results[0].status; // Not a status message
  };

  const getChartData = () => {
    return queryResults?.results || [];
  };

  return (
    <div className="app">
      <div className="header">
        <div className="header-title">
          <i className="fas fa-database"></i>
          Lotus Editor
        </div>
      </div>
      
      <div className="layout">
        <Sidebar
          databases={databases}
          activeDb={activeDb}
          tables={tables}
          onSwitchDatabase={switchDatabase}
          onDeleteDatabase={deleteDatabase}
          onCreateDatabase={() => setShowDbModal(true)}
          onCreateTable={() => setShowTableModal(true)}
        />
        
        <div className="main">
          <SqlEditor
            onExecuteQuery={executeQuery}
            isLoading={isLoading}
          />
          
          <ResultsPanel
            results={queryResults}
            isLoading={isLoading}
            onShowChart={() => setShowChartModal(true)}
            hasValidResults={hasValidResults()}
          />
        </div>
      </div>

      {showDbModal && (
        <DatabaseModal
          onClose={() => setShowDbModal(false)}
          onCreateDatabase={createDatabase}
        />
      )}

      {showTableModal && (
        <TableModal
          onClose={() => setShowTableModal(false)}
          onCreateTable={createTable}
        />
      )}

      {showChartModal && (
        <ChartModal
          data={getChartData()}
          onClose={() => setShowChartModal(false)}
        />
      )}

    </div>
  );
}

export default App;
