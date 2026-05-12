import React from 'react';
import { X, AlertCircle, Info, CheckCircle } from 'lucide-react';

const ErrorDetails = ({ fieldData, onClose }) => {
  const { field, fieldName, errors } = fieldData;

  const groupErrorsByType = (errors) => {
    const grouped = {};
    errors.forEach(error => {
      if (!grouped[error.type]) {
        grouped[error.type] = [];
      }
      grouped[error.type].push(error);
    });
    return grouped;
  };

  const groupedErrors = groupErrorsByType(errors);

  const getErrorTypeIcon = (type) => {
    switch (type) {
      case 'missing':
      case 'invalidFormat':
      case 'invalidValue':
      case 'invalidChecksum':
      case 'notUnique':
      case 'tooMany':
      case 'comparison':
      case 'currencyMismatch':
        return <AlertCircle className="icon-md text-error" />;
      case 'tooLong':
      case 'tooShort':
      case 'promotionalText':
      case 'uppercaseUsage':
      case 'externalLinks':
      case 'missingSpaceInPrice':
      case 'questionMarkInImageUrl':
        return <Info className="icon-md text-warning" />;
      default:
        return <AlertCircle className="icon-md text-text-light" />;
    }
  };

  const getErrorTypeTitle = (type) => {
    const titles = {
      missing: 'Missing Field',
      tooLong: 'Too Long',
      tooShort: 'Too Short',
      invalidFormat: 'Invalid Format',
      invalidValue: 'Invalid Value',
      notUnique: 'Not Unique',
      tooMany: 'Too Many Values',
      comparison: 'Comparison Error',
      currencyMismatch: 'Currency Mismatch',
      promotionalText: 'Promotional Text Detected',
      uppercaseUsage: 'Excessive Uppercase Usage',
      externalLinks: 'External Link Detected',
      invalidChecksum: 'Invalid Check Digit',
      missingSpaceInPrice: 'Price Format Warning',
      questionMarkInImageUrl: 'Image URL Warning'
    };
    return titles[type] || type;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-card-bg rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"> {/* Updated classes and added flex-col */}
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-default"> {/* Updated classes */}
          <div>
            <h2 className="text-xl font-bold text-text-dark">{fieldName} — Error Details</h2> {/* Used CSS variable */}
            <p className="text-sm text-text-medium">Field: {field}</p> {/* Used CSS variable */}
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-secondary rounded-lg transition-colors"
          >
            <X className="icon-md text-text-light" /> {/* Used new icon class and CSS variable */}
          </button>
        </div>

        <div className="overflow-y-auto flex-1"> {/* Added flex-1 to make it scrollable */}

          {/* Error Groups */}
          <div className="p-6">
            <h3 className="font-semibold text-text-dark mb-4"> {/* Used CSS variable */}
              Found Errors ({errors.length})
            </h3>

            <div className="space-y-6">
              {Object.entries(groupedErrors).map(([errorType, typeErrors]) => (
                <div key={errorType} className="border border-default rounded-lg"> {/* Updated classes */}
                  <div className="bg-secondary p-4 border-b border-default"> {/* Updated classes */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getErrorTypeIcon(errorType)}
                        <h4 className="font-medium text-text-dark"> {/* Used CSS variable */}
                          {getErrorTypeTitle(errorType)}
                        </h4>
                      </div>
                      <span className={`${typeErrors[0].severity === 'warning' ? 'bg-warning-bg text-warning' : 'bg-error-bg text-error'} px-2 py-1 rounded-full text-xs font-medium`}> {/* Updated classes */}
                        {typeErrors.length} {typeErrors[0].severity === 'warning' ? 'warning' : 'error'}{typeErrors.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <p className="text-sm text-text-medium mt-1"> {/* Used CSS variable */}
                      {typeErrors[0].message}
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="space-y-3">
                      {typeErrors.map((error, index) => (
                        <div key={index} className={`${error.severity === 'warning' ? 'border-warning' : 'border-error'} border-l-4 ${error.severity === 'warning' ? 'bg-warning-bg' : 'bg-error-bg'} p-3 rounded-md`}> {/* Updated classes */}
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="font-medium text-text-dark"> {/* Used CSS variable */}
                                Line {error.line}
                              </div>
                              {error.currentValue && (
                                <div className="text-sm text-text-medium mt-1"> {/* Used CSS variable */}
                                  <span className="font-medium">Current value:</span> "{error.currentValue}"
                                </div>
                              )}
                              {error.expectedValues && (
                                <div className="text-sm text-text-medium mt-1"> {/* Used CSS variable */}
                                  <span className="font-medium">Expected values:</span> {error.expectedValues.join(', ')}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-default bg-secondary flex justify-end"> {/* Updated classes */}
          <button
            onClick={onClose}
            className="btn btn-primary"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ErrorDetails;
