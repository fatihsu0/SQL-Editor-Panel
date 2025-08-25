# API Integration Examples

## Django API Endpoints

### 1. Execute Query Endpoint
```python
# panel/views.py
@csrf_exempt
def execute_query(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            sql = data.get('query')
            db_name = request.session.get('active_db', 'lotusdb')
            
            conn = get_db_connection(db_name)
            cursor = conn.cursor()
            cursor.execute(sql)
            
            if cursor.description:
                rows = cursor.fetchall()
                columns = [desc[0] for desc in cursor.description]
                data = [dict(zip(columns, row)) for row in rows]
            else:
                conn.commit()
                data = [{'status': 'Sorgu başarıyla çalıştırıldı'}]
            
            cursor.close()
            conn.close()
            return JsonResponse({'results': data})
        except Exception as e:
            return JsonResponse({'error': str(e)})
```

## React API Calls

### 1. Execute Query Function
```javascript
// src/App.js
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
    setQueryResults({ 
      error: 'Sorgu çalıştırılırken hata oluştu: ' + error.message 
    });
  } finally {
    setIsLoading(false);
  }
};
```

### 2. Database Operations
```javascript
// Load databases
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

// Switch database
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
```

## Chart Modal Implementation

### 1. Chart Types with Turkish Labels
```javascript
// src/components/ChartModal.js
const chartTypes = [
  { id: 'bar', name: 'Çubuk Grafiği', icon: 'fa-chart-bar' },
  { id: 'line', name: 'Çizgi Grafiği', icon: 'fa-chart-line' },
  { id: 'pie', name: 'Pasta Grafiği', icon: 'fa-chart-pie' },
  { id: 'histogram', name: 'Histogram', icon: 'fa-chart-column' }
];
```

### 2. Empty Data Handling
```javascript
// Check if data is empty or invalid
if (!data || data.length === 0) {
  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <i className="fas fa-chart-bar"></i>
            Grafik Oluştur
          </div>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="message error">
          <i className="fas fa-exclamation-triangle"></i>
          Grafik oluşturulacak bir tablo bulunamadı.
        </div>

        <div style={{ textAlign: 'right', marginTop: '20px' }}>
          <button className="btn btn-secondary" onClick={onClose}>
            Tamam
          </button>
        </div>
      </div>
    </div>
  );
}
```

### 3. Chart Data Processing
```javascript
const processDataForChart = () => {
  if (!data || !selectedColumns.x || !selectedColumns.y) return [];

  return data.map(row => ({
    name: String(row[selectedColumns.x]),
    value: parseFloat(row[selectedColumns.y]) || 0,
    [selectedColumns.y]: parseFloat(row[selectedColumns.y]) || 0
  }));
};
```

## Package.json Configuration

```json
{
  "name": "lotusdb-react",
  "version": "0.1.0",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-scripts": "5.0.1",
    "recharts": "^2.8.0"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  },
  "proxy": "http://localhost:8000"
}
```

## Error Handling Best Practices

### 1. API Error Handling
```javascript
const handleApiError = (error, operation) => {
  console.error(`Error during ${operation}:`, error);
  
  // Show user-friendly error message
  const errorMessage = error.message || 'Bir hata oluştu';
  setError(`${operation} sırasında hata: ${errorMessage}`);
};
```

### 2. Loading States
```javascript
const [isLoading, setIsLoading] = useState(false);

// In component
{isLoading ? (
  <div className="loading">
    <i className="fas fa-spinner fa-spin"></i>
    Yükleniyor...
  </div>
) : (
  // Content
)}
```

## Development vs Production

### Development Settings
```python
# settings.py
DEBUG = True
CORS_ALLOW_ALL_ORIGINS = True  # Only for development
```

### Production Settings
```python
# settings.py
DEBUG = False
CORS_ALLOWED_ORIGINS = [
    "https://yourdomain.com",
]
CORS_ALLOW_ALL_ORIGINS = False
```
