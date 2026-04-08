import React, { createContext, useState } from 'react';

/**
 * PredictContext — Global state for the prediction workflow + history.
 */
export const PredictContext = createContext();

export const PredictProvider = ({ children }) => {
  const [predictionData, setPredictionData] = useState(null);
  const [suggestionsData, setSuggestionsData] = useState(null);
  const [heatmapData, setHeatmapData] = useState(null);
  const [hybridData, setHybridData] = useState(null); // ML + LLM blended score
  const [predictionHistory, setPredictionHistory] = useState([]);

  const [formData, setFormData] = useState({
    platform: 'Twitter',
    content_type: 'text',
    post_text: '',
    post_hour: 12,
    post_day: 0,
    follower_count: 1000,
    image_features: null,
    image_insights: [],
  });

  const addToHistory = (entry) => {
    setPredictionHistory(prev => [entry, ...prev].slice(0, 20));
  };

  return (
    <PredictContext.Provider value={{
      predictionData, setPredictionData,
      suggestionsData, setSuggestionsData,
      heatmapData, setHeatmapData,
      hybridData, setHybridData,
      formData, setFormData,
      predictionHistory, setPredictionHistory, addToHistory,
    }}>
      {children}
    </PredictContext.Provider>
  );
};
