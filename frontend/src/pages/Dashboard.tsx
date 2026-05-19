import React, { useEffect, useState } from 'react';
import { BarChart3, Server, Database, Image as ImageIcon, Code, Target } from 'lucide-react';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const [dataStatus, setDataStatus] = useState<string>('Connecting...');
  const [dendrogramData, setDendrogramData] = useState<any>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'graph' | 'data'>('graph');

  // Prediction State
  const [height, setHeight] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [prediction, setPrediction] = useState<any>(null);
  const [isPredicting, setIsPredicting] = useState<boolean>(false);
  const [predictError, setPredictError] = useState<string | null>(null);

  useEffect(() => {
    // Check if FastAPI backend is reachable
    fetch('http://127.0.0.1:8000/')
      .then(res => {
        if (res.ok) setDataStatus('Connected & Ready');
        else setDataStatus('Error connecting');
      })
      .catch(() => setDataStatus('Offline'));
  }, []);

  const handleFetchData = async () => {
    setIsFetching(true);
    setError(null);
    try {
      const response = await fetch('http://127.0.0.1:8000/dendrogram');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setDendrogramData(data.linkage_matrix);
      if (data.image_base64) {
        setImageBase64(data.image_base64);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch data');
    } finally {
      setIsFetching(false);
    }
  };

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!height || !weight) return;
    
    setIsPredicting(true);
    setPredictError(null);
    try {
      const response = await fetch('http://127.0.0.1:8000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ Height: parseFloat(height), Weight: parseFloat(weight) })
      });
      if (!response.ok) {
        throw new Error('Prediction failed');
      }
      const data = await response.json();
      setPrediction(data);
    } catch (err: any) {
      setPredictError(err.message || 'Error during prediction');
    } finally {
      setIsPredicting(false);
    }
  };

  return (
    <div className="container animate-fade-in">
      <header className="dashboard-header">
        <h1 className="dashboard-title">Analytics <span className="text-gradient-accent">Dashboard</span></h1>
        <p className="dashboard-subtitle">Visualize your data structures and machine learning models.</p>
      </header>

      <div className="dashboard-grid">
        <div className="dashboard-card glass-panel animate-fade-in delay-100">
          <div className="card-header">
            <h2 className="card-title"><BarChart3 size={20} className="text-gradient-accent" /> Dendrogram</h2>
            <span className="hero-badge" style={{ marginBottom: 0, padding: '0.25rem 0.75rem' }}>
              Live Data
            </span>
          </div>
          
          {dendrogramData ? (
            <>
              <div className="view-toggle">
                <button 
                  className={`toggle-btn ${viewMode === 'graph' ? 'active' : ''}`}
                  onClick={() => setViewMode('graph')}
                >
                  <ImageIcon size={14} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'text-bottom' }} /> Graph
                </button>
                <button 
                  className={`toggle-btn ${viewMode === 'data' ? 'active' : ''}`}
                  onClick={() => setViewMode('data')}
                >
                  <Code size={14} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'text-bottom' }} /> Data
                </button>
              </div>

              {viewMode === 'graph' && imageBase64 ? (
                <div className="graph-viewer animate-fade-in">
                  <img src={`data:image/png;base64,${imageBase64}`} alt="Dendrogram" className="graph-image" />
                </div>
              ) : (
                <div className="data-viewer animate-fade-in">
                  <pre>{JSON.stringify(dendrogramData, null, 2)}</pre>
                </div>
              )}
            </>
          ) : (
            <div className="viz-placeholder">
              <Database size={48} className="brand-icon" style={{ opacity: 0.5 }} />
              <p>
                {error ? <span style={{color: '#ef4444'}}>Error: {error}</span> : 'Connect to the /dendrogram API endpoint to load the linkage matrix.'}
              </p>
              <button 
                className="btn btn-primary" 
                onClick={handleFetchData}
                disabled={isFetching}
              >
                {isFetching ? 'Fetching...' : 'Fetch Data'}
              </button>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="dashboard-card glass-panel animate-fade-in delay-200">
            <div className="card-header">
              <h2 className="card-title"><Target size={20} className="text-gradient-accent" /> Predict Cluster</h2>
            </div>
            
            <form onSubmit={handlePredict} className="form-container">
              <div className="form-group">
                <label className="form-label">Height (cm)</label>
                <input 
                  type="number" 
                  step="0.1"
                  className="form-input" 
                  placeholder="e.g. 175" 
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Weight (kg)</label>
                <input 
                  type="number" 
                  step="0.1"
                  className="form-input" 
                  placeholder="e.g. 70" 
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  required
                />
              </div>
              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ marginTop: '0.5rem' }}
                disabled={isPredicting || !height || !weight}
              >
                {isPredicting ? 'Predicting...' : 'Predict Output'}
              </button>
            </form>

            {predictError && <p style={{ color: '#ef4444', marginTop: '1rem', fontSize: '0.9rem' }}>{predictError}</p>}
            
            {prediction && (
              <div className="prediction-result animate-fade-in">
                <span className="form-label">Assigned Cluster</span>
                <span className="cluster-badge">Cluster {prediction.predicted_cluster}</span>
                <span className="prediction-detail">
                  Nearest Neighbor: {prediction.closest_original_point[0]}cm, {prediction.closest_original_point[1]}kg<br/>
                  (Distance: {prediction.distance.toFixed(2)})
                </span>
              </div>
            )}
          </div>

          <div className="dashboard-card glass-panel animate-fade-in delay-300">
            <div className="card-header">
              <h2 className="card-title"><Server size={20} className="text-gradient-accent" /> System Status</h2>
            </div>
            
            <ul className="data-list">
              <li className="data-item">
                <span className="item-label">Backend API</span>
                <span className="item-value" style={{ color: dataStatus === 'Connected & Ready' ? '#10b981' : '#f59e0b' }}>
                  {dataStatus}
                </span>
              </li>
              <li className="data-item">
                <span className="item-label">Model Type</span>
                <span className="item-value">Agglomerative Clustering</span>
              </li>
              <li className="data-item">
                <span className="item-label">Data Source</span>
                <span className="item-value">dendrogram_model.pkl</span>
              </li>
              <li className="data-item">
                <span className="item-label">Rows Loaded</span>
                <span className="item-value">{dendrogramData ? dendrogramData.length : 0}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
