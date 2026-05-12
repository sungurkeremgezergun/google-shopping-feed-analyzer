import React, { useState } from 'react';
import FileUpload from './components/FileUpload';
import AnalysisResults from './components/AnalysisResults';
import Header from './components/Header';

function App() {
  const [analysisData, setAnalysisData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAnalysisComplete = (data) => {
    setAnalysisData(data);
    setLoading(false);
  };

  const handleAnalysisStart = () => {
    setLoading(true);
    setAnalysisData(null);
  };

  const handleReset = () => {
    setAnalysisData(null);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container">
        {!analysisData && !loading && (
          <FileUpload 
            onAnalysisComplete={handleAnalysisComplete}
            onAnalysisStart={handleAnalysisStart}
          />
        )}
        
        {loading && (
          <div className="card text-center p-6"> {/* Added p-6 for consistent padding */}
            <div className="animate-spin rounded-full icon-3xl border-default border-primary mx-auto mb-4"></div> {/* Updated classes */}
            <h3 className="text-lg font-semibold mb-2 text-text-dark">Analyzing XML File...</h3> {/* Updated classes */}
            <p className="text-text-medium">This may take a few seconds.</p> {/* Updated classes */}
          </div>
        )}
        
        {analysisData && (
          <AnalysisResults 
            data={analysisData} 
            onReset={handleReset}
          />
        )}
      </div>
    </div>
  );
}

export default App;