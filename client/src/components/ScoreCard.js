import React from 'react';
import { Award, AlertTriangle, XCircle, FileText } from 'lucide-react';

const ScoreCard = ({ summary }) => {
  const { totalProducts, validProducts, invalidProducts, totalErrors, totalWarnings } = summary;

  // Calculate the feed health score based on valid products ratio
  const feedScore = totalProducts > 0 ? Math.round((validProducts / totalProducts) * 100) : 0;

  const getScoreColorClass = (s) => {
    if (s >= 90) return "text-success";
    if (s >= 80) return "text-primary";
    if (s >= 70) return "text-warning";
    return "text-error";
  };

  const getScoreBgColorClass = (s) => {
    if (s >= 90) return "bg-success-bg";
    if (s >= 80) return "bg-primary-light";
    if (s >= 70) return "bg-warning-bg";
    return "bg-error-bg";
  };

  const getScoreRingColorClass = (s) => {
    if (s >= 90) return "var(--color-success)";
    if (s >= 80) return "var(--color-primary)";
    if (s >= 70) return "var(--color-warning)";
    return "var(--color-error)";
  };

  const getScoreMessage = (s) => {
    if (s >= 90) return "Your feed quality is excellent.";
    if (s >= 80) return "Great job! Your feed quality is high.";
    if (s >= 70) return "Good, but there is room for improvement.";
    return "Significant improvements are needed to raise your feed quality.";
  };

  const getScoreGrade = (s) => {
    if (s >= 90) return "A+";
    if (s >= 80) return "A";
    if (s >= 70) return "B";
    if (s >= 60) return "C";
    if (s >= 50) return "D";
    return "F";
  };

  return (
    <div className="card shadow-lg border-default">
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-center">

          {/* Score Circle */}
          <div className="flex flex-col items-center justify-center text-center">
            <div className="relative w-40 h-40">
              <svg className="w-full h-full" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="54" fill="none" stroke="var(--color-border)" strokeWidth="12" />
                <circle
                  cx="60" cy="60" r="54" fill="none" stroke={getScoreRingColorClass(feedScore)}
                  strokeWidth="12" strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 54}`}
                  strokeDashoffset={`${2 * Math.PI * 54 * (1 - feedScore / 100)}`}
                  transform="rotate(-90 60 60)"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-5xl font-bold ${getScoreColorClass(feedScore)}`}>{feedScore}</span>
                <span className="text-text-light font-medium">/ 100</span>
              </div>
            </div>
            <div className={`mt-4 flex items-center space-x-2 font-semibold py-1 px-3 rounded-full ${getScoreBgColorClass(feedScore)} ${getScoreColorClass(feedScore)}`}>
                <Award className="icon-md" />
                <span>Grade {getScoreGrade(feedScore)}</span>
            </div>
            <p className="text-text-medium mt-2 text-center text-sm max-w-xs">
              {getScoreMessage(feedScore)}
            </p>
          </div>

          {/* Stats Grid */}
          <div className="md:col-span-1 lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatItem icon={FileText} color="primary" label="Total Products" value={totalProducts} />
            <StatItem icon={XCircle} color="error" label="Products with Errors" value={invalidProducts} />
            <StatItem icon={AlertTriangle} color="warning" label="Total Errors" value={totalErrors} />
            <StatItem icon={AlertTriangle} color="warning" label="Total Warnings" value={totalWarnings} />
          </div>

        </div>
      </div>
    </div>
  );
};

const StatItem = ({ icon: Icon, color, label, value }) => {
  // Map color prop to CSS variable classes
  const colorClasses = {
    primary: "text-primary bg-primary-light",
    success: "text-success bg-success-bg",
    error: "text-error bg-error-bg",
    warning: "text-warning bg-warning-bg",
  };

  return (
    <div className="bg-card-bg p-4 rounded-lg flex items-center space-x-4 border-default shadow-sm">
      <div className={`p-3 rounded-full ${colorClasses[color]}`}>
        <Icon className="icon-md" />
      </div>
      <div>
        <p className="text-text-light text-sm font-medium">{label}</p>
        <p className="text-xl font-bold text-text-dark">{value}</p>
      </div>
    </div>
  );
};

export default ScoreCard;
