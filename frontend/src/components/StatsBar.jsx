import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Target, Users, TrendingUp } from 'lucide-react';

export const StatsBar = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    // Fetch stats from backend API on component mount
    const fetchStats = async () => {
      try {
        const response = await axios.get('http://localhost:8000/stats');
        setStats(response.data);
      } catch (err) {
        console.error("Failed to load stats", err);
      }
    };
    fetchStats();
  }, []);

  if (!stats) return null;

  // Convert AUC accuracy proxy to percentage (e.g. 0.9961 -> 99.6%)
  const accuracyText = (stats.model_accuracy * 100).toFixed(1) + "%";

  return (
    <div className="bg-indigo-600 text-white rounded-2xl p-6 shadow-xl grid md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-indigo-400">
      <div className="flex flex-col items-center justify-center pt-4 md:pt-0">
        <Target className="w-8 h-8 opacity-70 mb-2" />
        <p className="text-3xl font-extrabold">{accuracyText}</p>
        <p className="text-sm font-medium tracking-wide uppercase opacity-80 mt-1">Model Accuracy</p>
      </div>
      <div className="flex flex-col items-center justify-center pt-8 md:pt-0">
        <Users className="w-8 h-8 opacity-70 mb-2" />
        <p className="text-3xl font-extrabold">{stats.dataset_size}</p>
        <p className="text-sm font-medium tracking-wide uppercase opacity-80 mt-1">Posts Analyzed</p>
      </div>
      <div className="flex flex-col items-center justify-center pt-8 md:pt-0">
        <TrendingUp className="w-8 h-8 opacity-70 mb-2" />
        <p className="text-2xl font-bold">{stats.top_viral_platform}</p>
        <p className="text-sm font-medium tracking-wide uppercase opacity-80 mt-1">Top Viral Platform</p>
      </div>
    </div>
  );
};
