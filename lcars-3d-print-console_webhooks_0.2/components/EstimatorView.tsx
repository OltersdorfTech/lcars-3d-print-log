
import React, { useState } from 'react';
import { getPrintEstimate } from '../services/geminiService';
import { EstimationResult, Printer } from '../types';
import { LCARS_COLORS } from '../constants';

interface EstimatorViewProps {
  activePrinter: Printer;
}

const EstimatorView: React.FC<EstimatorViewProps> = ({ activePrinter }) => {
  const [formData, setFormData] = useState({
    description: '',
    quality: 'Standard',
    infill: '20',
    dimensions: '',
    numMaterials: '1'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EstimationResult | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const estimation = await getPrintEstimate({ ...formData, printerName: activePrinter.name });
      setResult(estimation);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h3 className="text-3xl font-bold uppercase text-orange-400 mb-4 tracking-wider">Print Estimator</h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xl uppercase text-cyan-300 mb-1" htmlFor="description">Model Description</label>
            <input id="description" name="description" type="text" value={formData.description} onChange={handleChange} required placeholder="e.g., A detailed miniature figure" className="w-full p-2 bg-black text-white border-2 border-purple-500 rounded focus:outline-none focus:ring-2 focus:ring-orange-400" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xl uppercase text-cyan-300 mb-1" htmlFor="quality">Quality</label>
              <select id="quality" name="quality" value={formData.quality} onChange={handleChange} className="w-full p-2 bg-black text-white border-2 border-purple-500 rounded focus:outline-none focus:ring-2 focus:ring-orange-400">
                <option>Draft</option>
                <option>Standard</option>
                <option>High Detail</option>
              </select>
            </div>
             <div>
              <label className="block text-xl uppercase text-cyan-300 mb-1" htmlFor="infill">Infill %</label>
              <input id="infill" name="infill" type="number" value={formData.infill} onChange={handleChange} required className="w-full p-2 bg-black text-white border-2 border-purple-500 rounded focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div>
              <label className="block text-xl uppercase text-cyan-300 mb-1" htmlFor="dimensions">Approx. Dimensions</label>
              <input id="dimensions" name="dimensions" type="text" value={formData.dimensions} onChange={handleChange} placeholder="e.g., 10x5x12 cm" required className="w-full p-2 bg-black text-white border-2 border-purple-500 rounded focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>
            <div>
              <label className="block text-xl uppercase text-cyan-300 mb-1" htmlFor="numMaterials">Colors / Materials</label>
              <input id="numMaterials" name="numMaterials" type="number" min="1" value={formData.numMaterials} onChange={handleChange} required className="w-full p-2 bg-black text-white border-2 border-purple-500 rounded focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>
          </div>
          <button type="submit" disabled={loading} className={`w-full text-center uppercase text-2xl font-bold p-3 transition-colors duration-300 ${LCARS_COLORS.secondary.bg} ${LCARS_COLORS.light.text} hover:bg-opacity-80 disabled:bg-gray-600`}>
            {loading ? 'Estimating...' : 'Get Estimate'}
          </button>
        </form>

        <div className="border-2 border-purple-500 rounded p-4 bg-black/50">
          <h4 className="text-2xl font-bold uppercase text-purple-400 mb-4 text-center">AI Estimation Result</h4>
          {loading && <div className="text-center text-cyan-300 text-xl">Contacting Ship's Computer...</div>}
          {error && <div className="text-center text-red-500 text-xl">Error: {error}</div>}
          {result && (
            <div className="space-y-4 text-lg">
              <div>
                <p className="text-orange-400 uppercase font-bold">Estimated Time:</p>
                <p className="text-cyan-300 text-2xl">{result.estimatedTimeHours.toFixed(2)} hours</p>
              </div>
               <div>
                <p className="text-orange-400 uppercase font-bold">Material Requirements:</p>
                <ul className="list-disc list-inside text-cyan-300">
                  {result.materialEstimates.map((mat, i) => (
                    <li key={i}>{mat.materialName}: {mat.grams}g</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-orange-400 uppercase font-bold">Analysis:</p>
                <p className="text-cyan-300">{result.reasoning}</p>
              </div>
            </div>
          )}
          {!loading && !error && !result && <div className="text-center text-cyan-300/70 text-xl">Awaiting inputs...</div>}
        </div>
      </div>
    </div>
  );
};

export default EstimatorView;
