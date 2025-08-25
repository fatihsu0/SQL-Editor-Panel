import React, { useState, useMemo, useRef } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const ChartModal = ({ data, onClose }) => {
  const [selectedChartType, setSelectedChartType] = useState('');
  const [selectedColumns, setSelectedColumns] = useState({ x: '', y: '' });
  const [currentChart, setCurrentChart] = useState(null);
  const [chartData, setChartData] = useState([]);
  const chartRef = useRef(null);

  const chartTypes = [
    { id: 'bar', name: 'Çubuk Grafiği', icon: 'fa-chart-bar' },
    { id: 'line', name: 'Çizgi Grafiği', icon: 'fa-chart-line' },
    { id: 'pie', name: 'Pasta Grafiği', icon: 'fa-chart-pie' },
    { id: 'histogram', name: 'Histogram', icon: 'fa-chart-column' }
  ];

  const columns = useMemo(() => {
    if (!data || data.length === 0) return [];
    return Object.keys(data[0]);
  }, [data]);

  const numericColumns = useMemo(() => {
    if (!data || data.length === 0) return [];
    return columns.filter(col => {
      const sampleValue = data[0][col];
      return !isNaN(parseFloat(sampleValue)) && isFinite(sampleValue);
    });
  }, [data, columns]);

  const colors = ['#6c5ce7', '#00a8ff', '#00b894', '#e17055', '#fdcb6e', '#a29bfe', '#fd79a8', '#55a3ff'];

  const processDataForChart = () => {
    if (!data || !selectedColumns.x || !selectedColumns.y) return [];

    return data.map(row => ({
      name: String(row[selectedColumns.x]),
      value: parseFloat(row[selectedColumns.y]) || 0,
      [selectedColumns.y]: parseFloat(row[selectedColumns.y]) || 0
    }));
  };

  const processDataForHistogram = () => {
    if (!data || !selectedColumns.y) return [];

    const values = data.map(row => parseFloat(row[selectedColumns.y]) || 0);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const binCount = Math.min(10, Math.ceil(Math.sqrt(values.length)));
    const binSize = (max - min) / binCount;

    const bins = Array(binCount).fill(0).map((_, i) => ({
      range: `${(min + i * binSize).toFixed(1)}-${(min + (i + 1) * binSize).toFixed(1)}`,
      count: 0,
      value: 0
    }));

    values.forEach(value => {
      const binIndex = Math.min(Math.floor((value - min) / binSize), binCount - 1);
      bins[binIndex].count++;
      bins[binIndex].value = bins[binIndex].count;
    });

    return bins;
  };

  const renderChart = () => {
    if (!selectedChartType) return null;

    const chartData = selectedChartType === 'histogram' ? processDataForHistogram() : processDataForChart();

    if (chartData.length === 0) {
      return (
        <div className="placeholder">
          Grafik için uygun veri bulunamadı.
        </div>
      );
    }

    const commonProps = {
      width: '100%',
      height: 400,
      data: chartData,
      margin: { top: 20, right: 30, left: 20, bottom: 5 }
    };

    switch (selectedChartType) {
      case 'bar':
      case 'histogram':
        return (
          <ResponsiveContainer {...commonProps}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#3d434b" />
              <XAxis 
                dataKey={selectedChartType === 'histogram' ? 'range' : 'name'} 
                stroke="#dcdde1" 
                fontSize={12}
              />
              <YAxis stroke="#dcdde1" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1d21', 
                  border: '1px solid #3d434b',
                  borderRadius: '4px',
                  color: '#dcdde1'
                }} 
              />
              <Legend />
              <Bar 
                dataKey={selectedChartType === 'histogram' ? 'count' : 'value'} 
                fill="#6c5ce7" 
                name={selectedChartType === 'histogram' ? 'Frekans' : selectedColumns.y}
              />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'line':
        return (
          <ResponsiveContainer {...commonProps}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#3d434b" />
              <XAxis dataKey="name" stroke="#dcdde1" fontSize={12} />
              <YAxis stroke="#dcdde1" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1d21', 
                  border: '1px solid #3d434b',
                  borderRadius: '4px',
                  color: '#dcdde1'
                }} 
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke="#00a8ff" 
                strokeWidth={2}
                dot={{ fill: '#00a8ff', strokeWidth: 2, r: 4 }}
                name={selectedColumns.y}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer {...commonProps}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1d21', 
                  border: '1px solid #3d434b',
                  borderRadius: '4px',
                  color: '#dcdde1'
                }} 
              />
            </PieChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  const canGenerateChart = () => {
    if (selectedChartType === 'histogram') {
      return selectedColumns.y && numericColumns.includes(selectedColumns.y);
    }
    return selectedColumns.x && selectedColumns.y && numericColumns.includes(selectedColumns.y);
  };

  const handleChartTypeChange = (chartType) => {
    setSelectedChartType(chartType);
    setSelectedColumns({ x: '', y: '' });
    setCurrentChart(null);
  };

  const generateChart = () => {
    if (canGenerateChart()) {
      const processedData = selectedChartType === 'histogram' ? processDataForHistogram() : processDataForChart();
      setChartData(processedData);
      setCurrentChart(renderChart());
    }
  };

  const exportToPDF = async () => {
    if (!chartRef.current || !currentChart) return;

    try {
      const canvas = await html2canvas(chartRef.current, {
        backgroundColor: '#1a1d21',
        scale: 2,
        useCORS: true
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      // Set PDF background to match app theme
      pdf.setFillColor(20, 23, 33); // #14171a (--bg)
      pdf.rect(0, 0, 210, 297, 'F');
      
      // Add chart image
      const imgWidth = 180;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 15, 20, imgWidth, imgHeight);
      
      // Add Turkish info section with white text
      const yPosition = 20 + imgHeight + 20;
      pdf.setTextColor(220, 221, 225); // #dcdde1 (--text)
      pdf.setFontSize(16);
      pdf.text('Grafik Bilgileri', 15, yPosition);
      
      pdf.setFontSize(12);
      let currentY = yPosition + 10;
      
      // Chart type info
      const chartTypeName = chartTypes.find(t => t.id === selectedChartType)?.name || selectedChartType;
      pdf.text(`Grafik Türü: ${chartTypeName}`, 15, currentY);
      currentY += 8;
      
      // Column info
      if (selectedChartType !== 'histogram') {
        pdf.text(`X Ekseni: ${selectedColumns.x}`, 15, currentY);
        currentY += 6;
      }
      pdf.text(`${selectedChartType === 'histogram' ? 'Değer Sütunu' : 'Y Ekseni'}: ${selectedColumns.y}`, 15, currentY);
      currentY += 8;
      
      // Data summary
      pdf.text('Veri Özeti:', 15, currentY);
      currentY += 6;
      pdf.text(`Toplam Kayıt Sayısı: ${data.length}`, 15, currentY);
      currentY += 6;
      
      if (chartData.length > 0) {
        pdf.text(`Grafik Veri Noktası Sayısı: ${chartData.length}`, 15, currentY);
        currentY += 8;
        
        // Show first few data points
        pdf.text('Örnek Veriler:', 15, currentY);
        currentY += 6;
        
        chartData.slice(0, 5).forEach((item, index) => {
          const text = selectedChartType === 'histogram' 
            ? `${item.range}: ${item.count} adet`
            : `${item.name}: ${item.value}`;
          pdf.text(`• ${text}`, 20, currentY);
          currentY += 5;
        });
        
        if (chartData.length > 5) {
          pdf.text(`... ve ${chartData.length - 5} adet daha`, 20, currentY);
        }
      }
      
      // Add timestamp with white text
      const now = new Date();
      const timestamp = now.toLocaleString('tr-TR');
      pdf.setFontSize(10);
      pdf.setTextColor(220, 221, 225); // Ensure white text for timestamp
      pdf.text(`Oluşturulma Tarihi: ${timestamp}`, 15, 280);
      
      pdf.save(`grafik-${selectedChartType}-${Date.now()}.pdf`);
    } catch (error) {
      console.error('PDF export error:', error);
      alert('PDF oluşturulurken bir hata oluştu.');
    }
  };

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
            <button className="close-btn" onClick={onClose}>
              ×
            </button>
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

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px' }}>
        <div className="modal-header">
          <div className="modal-title">
            <i className="fas fa-chart-bar"></i>
            Grafik Oluştur
          </div>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        {!selectedChartType ? (
          <>
            <div className="form-group">
              <label className="form-label">Grafik Türünü Seçin</label>
              <div className="chart-options">
                {chartTypes.map(type => (
                  <div
                    key={type.id}
                    className="chart-option"
                    onClick={() => handleChartTypeChange(type.id)}
                  >
                    <i className={`fas ${type.icon}`}></i>
                    <div>{type.name}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="form-group">
              <label className="form-label">
                Grafik Türü: <strong>{chartTypes.find(t => t.id === selectedChartType)?.name}</strong>
                <button 
                  className="btn btn-secondary" 
                  onClick={() => {
                    setSelectedChartType('');
                    setSelectedColumns({ x: '', y: '' });
                  }}
                  style={{ marginLeft: '10px', padding: '4px 8px', fontSize: '12px' }}
                >
                  Değiştir
                </button>
              </label>
            </div>

            <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
              {selectedChartType !== 'histogram' && (
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">X Ekseni (Kategori)</label>
                  <select
                    className="form-select"
                    value={selectedColumns.x}
                    onChange={(e) => setSelectedColumns(prev => ({ ...prev, x: e.target.value }))}
                  >
                    <option value="">Sütun seçin...</option>
                    {columns.map(col => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">
                  {selectedChartType === 'histogram' ? 'Değer Sütunu' : 'Y Ekseni (Değer)'}
                </label>
                <select
                  className="form-select"
                  value={selectedColumns.y}
                  onChange={(e) => setSelectedColumns(prev => ({ ...prev, y: e.target.value }))}
                >
                  <option value="">Sütun seçin...</option>
                  {numericColumns.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
              <button 
                className="btn btn-primary" 
                onClick={generateChart}
                disabled={!canGenerateChart()}
                style={{
                  padding: '12px 24px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
                }}
              >
                <i className="fas fa-chart-line" style={{ marginRight: '8px' }}></i>
                Grafik Oluştur
              </button>
              <button 
                className="btn btn-secondary" 
                onClick={onClose}
                style={{
                  padding: '12px 24px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
                }}
              >
                <i className="fas fa-times" style={{ marginRight: '8px' }}></i>
                Kapat
              </button>
            </div>

            {currentChart && (
              <div className="chart-container" ref={chartRef}>
                {currentChart}
              </div>
            )}

            {!canGenerateChart() && selectedColumns.y && (
              <div className="message error">
                <i className="fas fa-exclamation-triangle"></i>
                Lütfen {selectedChartType === 'histogram' ? 'sayısal bir sütun' : 'gerekli sütunları'} seçin.
              </div>
            )}
          </>
        )}

        {currentChart && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '15px', marginTop: '20px' }}>
            <button 
              className="btn btn-primary" 
              onClick={exportToPDF}
              style={{
                padding: '12px 24px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '500',
                transition: 'all 0.3s ease',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
              }}
            >
              <i className="fas fa-download" style={{ marginRight: '8px' }}></i>
              Grafiği İndir
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChartModal;
