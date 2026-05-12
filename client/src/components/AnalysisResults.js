import React, { useState } from 'react';
import {
  RefreshCw,
  CheckCircle,
  XCircle,
  ChevronDown,
  ChevronRight,
  AlertTriangle
} from 'lucide-react';
import ScoreCard from './ScoreCard';
import ErrorDetails from './ErrorDetails';

const AnalysisResults = ({ data, onReset }) => {
  const [selectedField, setSelectedField] = useState(null);

  if (!data || !data.success) {
    return (
      <div className="card shadow-lg border-default p-6"> {/* Updated classes */}
        <div className="flex items-center space-x-3 text-error mb-4"> {/* Used CSS variable */}
          <XCircle className="icon-2xl" /> {/* Used new icon class */}
          <h3 className="text-xl font-semibold text-text-dark">Analysis Failed</h3> {/* Used CSS variable */}
        </div>
        <p className="text-text-medium mb-6">{data?.error || 'An unknown error occurred. Please check your XML file and try again.'}</p> {/* Used CSS variable */}
        <button onClick={onReset} className="btn btn-primary w-full md:w-auto"> {/* Added responsive width */}
          <RefreshCw className="icon-sm mr-2" /> {/* Used new icon class */}
          Analyze New File
        </button>
      </div>
    );
  }

  const { summary, errorsByField, warningsByField } = data;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
        <div className="flex items-center space-x-4">
          <CheckCircle className="icon-2xl text-success" /> {/* Used new icon class and CSS variable */}
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-text-dark">Analysis Report</h2> {/* Adjusted font sizes */}
            <p className="text-text-medium">Below is the detailed breakdown of your feed file.</p> {/* Used CSS variable */}
          </div>
        </div>
        <button onClick={onReset} className="btn btn-secondary w-full md:w-auto"> {/* Added responsive width */}
          <RefreshCw className="icon-sm mr-2" /> {/* Used new icon class */}
          Analyze New File
        </button>
      </div>

      {/* Score Overview */}
      <ScoreCard summary={summary} />

      {/* Error Fields Overview */}
      {errorsByField && errorsByField.length > 0 && (
        <div className="card shadow-lg border-default"> {/* Updated classes */}
          <div className="p-6">
            <h3 className="text-xl font-bold text-text-dark mb-4 flex items-center"> {/* Used CSS variable */}
              <AlertTriangle className="icon-lg mr-3 text-error" /> {/* Used new icon class and CSS variable */}
              Error Details ({summary.totalErrors} Errors Found)
            </h3>
            <div className="space-y-4">
              {errorsByField.map((fieldData) => (
                <ErrorFieldCard
                  key={fieldData.field}
                  fieldData={fieldData}
                  onShowDetails={() => setSelectedField(fieldData)}
                  label="error"
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Warnings Overview */}
      {warningsByField && warningsByField.length > 0 && (
        <div className="card bg-warning-bg border-default shadow-lg"> {/* Updated classes */}
          <div className="p-6">
            <h3 className="text-xl font-bold text-text-dark mb-4 flex items-center"> {/* Used CSS variable */}
              <AlertTriangle className="icon-lg mr-3 text-warning" /> {/* Used new icon class and CSS variable */}
              Warnings ({summary.totalWarnings} Warnings Found)
            </h3>
            <div className="space-y-4">
              {warningsByField.map((fieldData) => (
                <ErrorFieldCard
                  key={fieldData.field}
                  fieldData={fieldData}
                  onShowDetails={() => setSelectedField(fieldData)}
                  label="warning"
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Success Message */}
      {(!errorsByField || errorsByField.length === 0) && (!warningsByField || warningsByField.length === 0) && (
        <div className="card bg-success-bg border-default shadow-lg p-6"> {/* Updated classes */}
          <div className="flex items-center space-x-4">
            <CheckCircle className="icon-2xl text-success" /> {/* Used new icon class and CSS variable */}
            <div>
              <h3 className="text-xl font-bold text-success">Congratulations! Your feed looks great</h3> {/* Used CSS variable */}
              <p className="text-text-medium mt-1"> {/* Used CSS variable */}
                No errors or warnings were found. All your products comply with the rules.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Details Modal */}
      {selectedField && (
        <ErrorDetails
          fieldData={selectedField}
          onClose={() => setSelectedField(null)}
        />
      )}
    </div>
  );
};

const ErrorFieldCard = ({ fieldData, onShowDetails, label = 'error' }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const labelBgClass = label === 'warning' ? 'bg-warning-bg text-warning' : 'bg-error-bg text-error';

  return (
    <div className="border-default rounded-lg overflow-hidden"> {/* Updated classes */}
      <div
        className="p-4 cursor-pointer bg-secondary hover:bg-secondary-dark flex items-center justify-between transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center space-x-4">
          {isExpanded ?
            <ChevronDown className="icon-md text-text-medium" /> :
            <ChevronRight className="icon-md text-text-medium" />
          }
          <div>
            <span className="font-semibold text-text-dark">{fieldData.fieldName}</span>
            <span className="text-sm text-text-light ml-2">({fieldData.field})</span>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${labelBgClass}`}>
            {fieldData.count} {label}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onShowDetails();
            }}
            className="text-sm font-medium text-primary hover:underline"
          >
            View All
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-default bg-card-bg p-4"> {/* Updated classes */}
          <div className="space-y-3">
              {fieldData.errors.slice(0, 5).map((error, index) => (
              <div key={index} className="text-sm flex items-start">
                <span className="font-mono text-xs text-text-light bg-secondary rounded px-1.5 py-0.5 mr-3">{error.productId ? `ID ${error.productId}` : `Product #${error.line}`}</span> {/* Updated classes */}
                <span className="text-text-medium">{error.message}</span> {/* Updated classes */}
              </div>
            ))}
            {fieldData.errors.length > 5 && (
              <div className="text-sm text-center text-text-light pt-2"> {/* Updated classes */}
                and {fieldData.errors.length - 5} more {label}s...
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisResults;
