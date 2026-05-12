import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, AlertCircle, Search } from 'lucide-react';
import axios from 'axios';

const FileUpload = ({ onAnalysisComplete, onAnalysisStart }) => {
  const [error, setError] = useState(null);

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    if (!file.name.endsWith('.xml')) {
      setError('Please upload an XML file only.');
      return;
    }

    setError(null);
    onAnalysisStart();

    const formData = new FormData();
    formData.append('xmlFile', file);

    try {
      const response = await axios.post('/api/analyze', formData, {
        headers: {
          'Content-Type': 'multipart-type',
        },
      });

      onAnalysisComplete(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while analyzing the file.');
      onAnalysisComplete(null);
    }
  }, [onAnalysisComplete, onAnalysisStart]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/xml': ['.xml'],
      'application/xml': ['.xml']
    },
    multiple: false
  });

  return (
    <div className="space-y-8"> {/* Increased space-y for overall layout */}
      {/* Welcome Section */}
      <div className="card text-center p-6"> {/* Added p-6 for consistent padding */}
        <div className="mb-6">
          <div className="bg-primary p-4 rounded-full icon-2xl mx-auto mb-4 flex items-center justify-center"> {/* Updated classes */}
            <FileText className="icon-xl text-card-bg" /> {/* Updated icon class and color */}
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-text-dark mb-2">XML Feed Analyzer</h2> {/* Adjusted font sizes */}
          <p className="text-base md:text-lg text-text-medium max-w-2xl mx-auto"> {/* Adjusted font sizes */}
            Analyze your Google Shopping XML feed files against Merchant Center rules.
            Identify errors and improve your feed quality.
          </p>
        </div>

        {/* Upload Area */}
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 cursor-pointer transition-all duration-200 ease-in-out ${
            isDragActive
              ? 'border-primary bg-primary-light'
              : 'border-default hover:border-primary hover:bg-primary-light'
          }`}
        >
          <input {...getInputProps()} />
          <div className="text-center">
            <Upload className="icon-3xl text-text-light mx-auto mb-4" /> {/* Updated icon class and color */}
            {isDragActive ? (
              <p className="text-lg text-primary font-medium">
                Drop the XML file here...
              </p>
            ) : (
              <div>
                <p className="text-lg text-text-medium font-medium mb-2">
                  Drag and drop your XML file here, or click to select
                </p>
                <p className="text-sm text-text-light">
                  Only .xml files are accepted
                </p>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-4 p-4 bg-error-bg border border-error rounded-lg flex items-center space-x-2 text-error"> {/* Used custom error colors */}
            <AlertCircle className="icon-md" /> {/* Updated icon class */}
            <span className="text-sm">{error}</span> {/* Adjusted font size */}
          </div>
        )}
      </div>

      {/* Features Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6"> {/* Added responsive grid */}
        <div className="card text-center p-6"> {/* Added p-6 for consistent padding */}
          <div className="bg-success-bg p-3 rounded-full icon-lg mx-auto mb-3 flex items-center justify-center"> {/* Updated classes */}
            <Search className="icon-md text-success" /> {/* Updated icon class and color */}
          </div>
          <h3 className="font-semibold text-text-dark mb-2">Detailed Analysis</h3> {/* Updated color */}
          <p className="text-sm text-text-medium"> {/* Updated color */}
            All XML fields are validated against Merchant Center rules
          </p>
        </div>

        <div className="card text-center p-6"> {/* Added p-6 for consistent padding */}
          <div className="bg-primary-light p-3 rounded-full icon-lg mx-auto mb-3 flex items-center justify-center"> {/* Using custom light primary color */}
            <FileText className="icon-md text-primary" /> {/* Updated icon class and color */}
          </div>
          <h3 className="font-semibold text-text-dark mb-2">Error Reporting</h3> {/* Updated color */}
          <p className="text-sm text-text-medium"> {/* Updated color */}
            Errors are shown with line numbers and detailed descriptions
          </p>
        </div>

        <div className="card text-center p-6"> {/* Added p-6 for consistent padding */}
          <div className="bg-warning-bg p-3 rounded-full icon-lg mx-auto mb-3 flex items-center justify-center"> {/* Used custom warning color */}
            <AlertCircle className="icon-md text-warning" /> {/* Updated icon class and color */}
          </div>
          <h3 className="font-semibold text-text-dark mb-2">Quality Score</h3> {/* Updated color */}
          <p className="text-sm text-text-medium"> {/* Updated color */}
            Get an overall score and actionable recommendations for your feed
          </p>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;
