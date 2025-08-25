# React + Django Full-Stack Setup Guide

## Prerequisites
- Python 3.8+
- Node.js 16+
- PostgreSQL
- Vagrant (optional, for VM setup)

## Step 1: Django Backend Setup

### 1.1 Install Dependencies
```bash
# Navigate to project root
cd C:\Users\fatih\OneDrive\Masaüstü\lotusdb-react

# Create virtual environment (if not exists)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install Django dependencies
pip install -r requirements.txt
```

### 1.2 Database Setup
```bash
# If using Vagrant VM:
vagrant up
vagrant ssh

# If using local PostgreSQL:
# Ensure PostgreSQL is running on port 5433
# Create database and user as configured in settings.py
```

### 1.3 Run Django Migrations
```bash
python manage.py makemigrations
python manage.py migrate
```

### 1.4 Start Django Server
```bash
python manage.py runserver 8000
```

## Step 2: React Frontend Setup

### 2.1 Install Node Dependencies
```bash
# In a new terminal, navigate to project root
cd C:\Users\fatih\OneDrive\Masaüstü\lotusdb-react

# Clean install (if needed)
rm -rf node_modules package-lock.json  # Linux/Mac
# or
rmdir /s node_modules && del package-lock.json  # Windows

# Install dependencies
npm install
```

### 2.2 Start React Development Server
```bash
npm start
```

## Step 3: Verification

### 3.1 Backend API Test
Visit these URLs in browser or use curl:
- http://localhost:8000/list-databases/
- http://localhost:8000/list-tables/

### 3.2 Frontend Test
- Visit http://localhost:3000
- Check browser console for errors
- Test database operations
- Test "Grafik Oluştur" button

## Step 4: Integration Features

### 4.1 Chart Generation
- Execute SQL query with numeric data
- Click "Grafik Oluştur" button
- Select chart type: Histogram, Pasta Grafiği, Çubuk Grafiği, Çizgi Grafiği
- Choose columns for X and Y axes
- Generate chart

### 4.2 Empty Table Handling
- Execute query with no results
- Click "Grafik Oluştur"
- Should show: "Grafik oluşturulacak bir tablo bulunamadı"

## Troubleshooting

### CORS Issues
- Ensure django-cors-headers is installed
- Check CORS settings in settings.py
- Restart Django server after changes

### Database Connection
- Verify PostgreSQL is running
- Check database credentials in settings.py
- Test connection with: python manage.py dbshell

### Proxy Issues
- Verify package.json proxy setting: "proxy": "http://localhost:8000"
- Restart React dev server after changes
- Check network tab in browser dev tools
