import React from 'react';
import { FileText, Search } from 'lucide-react';

const Header = () => {
  return (
    <header className="bg-card-bg shadow-md border-default"> {/* Updated classes */}
      <div className="container py-4 md:py-6"> {/* Adjusted padding for responsiveness */}
        <div className="flex items-center justify-between flex-col sm:flex-row space-y-4 sm:space-y-0"> {/* Added responsive flex */}
          <div className="flex items-center space-x-3">
            <div className="bg-primary p-2 rounded-lg"> {/* Used CSS variable */}
              <FileText className="icon-lg text-card-bg" /> {/* Used new icon class and CSS variable */}
            </div>
            <div className="text-center sm:text-left"> {/* Added responsive text alignment */}
              <h1 className="text-xl md:text-2xl font-bold text-text-dark">XML Feed Analyzer</h1> {/* Adjusted font sizes */}
              <p className="text-sm md:text-base text-text-medium">Analyze your Google Shopping XML files</p> {/* Adjusted font sizes */}
            </div>
          </div>
          <div className="flex items-center space-x-2 text-sm text-text-light"> {/* Used CSS variable */}
            <Search className="icon-sm" /> {/* Used new icon class */}
            <span>Merchant Rules-Based Analysis</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;