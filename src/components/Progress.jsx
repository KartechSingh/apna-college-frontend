import React, { useEffect, useState } from "react";
import { fetchUserProgressPercentage } from "../api/getUserProgress";

const Progress = () => {
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProgressReport = async () => {
      const data = await fetchUserProgressPercentage();
      setRes(data);
      setLoading(false);
    };
    fetchProgressReport();
  }, []);

  if (loading)
    return <div className="text-center p-4 text-gray-600">Loading...</div>;
  if (!res || !res.success)
    return (
      <div className="text-center p-4 text-red-600">No progress found</div>
    );

  const report = res.report;

  return (
    <div className="bg-white p-6 border border-gray-200 rounded-lg shadow-sm max-w-md mx-auto">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">
        User Progress
      </h3>
      <div className="space-y-3">
        {Object.keys(report).map((level) => (
          <div key={level} className="bg-gray-50 p-3 rounded-md">
            <div className="flex justify-between items-center mb-2">
              <span className="font-medium text-gray-700">{level}</span>
              <span className="text-sm text-gray-600">
                {report[level].done}/{report[level].total} (
                {report[level].percentage}%)
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${report[level].percentage}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Progress;
