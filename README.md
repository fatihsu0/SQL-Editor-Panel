# Lotus VTYS - React Version

A modern React-based database management system with advanced chart generation capabilities.

## Features

### Core Functionality
- **Database Management**: Create, delete, and switch between databases
- **Table Management**: Create tables with custom columns and data types
- **SQL Query Execution**: Run SQL queries with real-time results
- **Modern UI**: Clean, dark-themed interface with smooth animations

### Chart Generation (New Feature)
- **"Grafik Oluştur" Button**: Generate charts from SQL query results
- **Multiple Chart Types**:
  - Histogram → "Histogram"
  - Pie Chart → "Pasta Grafiği" 
  - Bar Chart → "Çubuk Grafiği"
  - Line Chart → "Çizgi Grafiği"
- **Smart Validation**: Shows warning if no valid table data exists
- **Interactive Chart Selection**: Modal-based chart type selection
- **Responsive Charts**: Built with Recharts library for optimal display

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- Your existing Django backend running on port 8000

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the React development server:
```bash
npm start
```

3. Make sure your Django backend is running on `http://localhost:8000`

The React app will be available at `http://localhost:3000` and will proxy API requests to your Django backend.

## Project Structure

```
src/
├── components/
│   ├── Sidebar.js          # Database and table navigation
│   ├── SqlEditor.js        # SQL query input and execution
│   ├── ResultsPanel.js     # Query results display with chart button
│   ├── DatabaseModal.js    # Database creation modal
│   ├── TableModal.js       # Table creation modal
│   └── ChartModal.js       # Chart generation and display modal
├── App.js                  # Main application component
├── index.js               # React entry point
└── index.css              # Global styles (plain CSS, no frameworks)
```

## Chart Generation Workflow

1. **Execute SQL Query**: Run any SELECT query that returns tabular data
2. **Click "Grafik Oluştur"**: Button appears when valid results are available
3. **Select Chart Type**: Choose from 4 different chart types in Turkish
4. **Configure Data**: Select X-axis (categories) and Y-axis (numeric values)
5. **View Chart**: Interactive, responsive chart rendered in the modal

## API Integration

The React app integrates with your existing Django API endpoints:
- `/list-databases/` - Get all databases
- `/list-tables/` - Get tables for active database
- `/set-active-db/` - Switch active database
- `/create-db/` - Create new database
- `/delete-db/` - Delete database
- `/create-table/` - Create new table
- `/execute-query/` - Execute SQL queries

## Styling

- **Plain CSS**: No external CSS frameworks (Tailwind, Bootstrap, etc.)
- **CSS Variables**: Consistent color scheme and theming
- **Responsive Design**: Works on desktop and mobile devices
- **Modern Animations**: Smooth transitions and hover effects
- **Dark Theme**: Professional dark UI with purple/blue accents

## Technologies Used

- **React 18**: Modern React with hooks
- **Recharts**: Chart library for data visualization
- **Plain CSS**: Custom styling without frameworks
- **Font Awesome**: Icons for better UX

## Development Notes

- The app uses a proxy configuration to communicate with Django backend
- All Turkish text and labels are preserved from the original
- Error handling and loading states are implemented throughout
- Charts automatically detect numeric columns for proper visualization
