import React, { useState, useMemo, useEffect } from 'react';
import { PrintLog, Printer, MaterialUsage, Material } from '../types';
import { LCARS_COLORS } from '../constants';

interface PrintLogFormProps {
  activePrinter: Printer;
  onAddLog: (log: Omit<PrintLog, 'id'>) => void;
  materials: Material[];
}

const PrintLogForm: React.FC<PrintLogFormProps> = ({ activePrinter, onAddLog, materials }) => {
  const [name, setName] = useState('');
  const [printTime, setPrintTime] = useState('');
  const [materialFields, setMaterialFields] = useState<MaterialUsage[]>([]);

  const compatibleMaterials = useMemo(() => {
    if (!activePrinter) return [];
    switch (activePrinter.type) {
      case 'FDM':
        return materials.filter(m => m.type === 'Filament');
      case 'Resin':
        return materials.filter(m => m.type === 'Resin');
      case 'SLA':
        return materials.filter(m => m.type === 'Resin' || m.type === 'Powder');
      default:
        return [];
    }
  }, [activePrinter, materials]);

  useEffect(() => {
    // Reset form state when printer changes (and thus compatible materials change)
    setName('');
    setPrintTime('');
    if (compatibleMaterials.length > 0) {
      setMaterialFields([{ materialId: compatibleMaterials[0].id, amount: 0 }]);
    } else {
      setMaterialFields([]);
    }
  }, [compatibleMaterials]);

  const handleMaterialChange = <K extends keyof MaterialUsage>(index: number, field: K, value: MaterialUsage[K]) => {
    const newMaterials = [...materialFields];
    newMaterials[index][field] = value;
    setMaterialFields(newMaterials);
  };
  
  const addMaterialField = () => {
    if (compatibleMaterials.length > 0) {
      setMaterialFields([...materialFields, { materialId: compatibleMaterials[0].id, amount: 0 }]);
    }
  };

  const removeMaterialField = (index: number) => {
    if (materialFields.length > 1) {
      setMaterialFields(materialFields.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !printTime || materialFields.some(m => m.amount <= 0 || !m.materialId)) {
        alert("Please fill all fields with valid values.");
        return;
    }
    onAddLog({
      name,
      printTime: parseFloat(printTime),
      materials: materialFields,
      printerId: activePrinter.id,
      date: new Date().toISOString(),
    });
    // Reset form after successful submission
    setName('');
    setPrintTime('');
    if (compatibleMaterials.length > 0) {
      setMaterialFields([{ materialId: compatibleMaterials[0].id, amount: 0 }]);
    }
  };

  if (compatibleMaterials.length === 0) {
    return (
        <div>
            <h3 className="text-3xl font-bold uppercase text-orange-400 mb-4 tracking-wider">Add New Print Log</h3>
            <div className="p-4 border-2 border-dashed border-purple-500/50 rounded-lg text-center">
                <p className="text-xl text-cyan-300/80">No compatible materials found for the selected printer ({activePrinter.type}).</p>
                <p className="text-lg text-cyan-300/60">Please add materials of the correct type in the Settings panel.</p>
            </div>
        </div>
    );
  }

  return (
    <div>
      <h3 className="text-3xl font-bold uppercase text-orange-400 mb-4 tracking-wider">Add New Print Log</h3>
      <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
                <label className="block text-xl uppercase text-cyan-300 mb-1" htmlFor="print-name">Print Name</label>
                <input id="print-name" type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full p-2 bg-black text-white border-2 border-purple-500 rounded focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>
             <div>
                <label className="block text-xl uppercase text-cyan-300 mb-1" htmlFor="print-time">Print Time (hours)</label>
                <input id="print-time" type="number" step="0.1" value={printTime} onChange={e => setPrintTime(e.target.value)} required className="w-full p-2 bg-black text-white border-2 border-purple-500 rounded focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>
        </div>
        
        <div>
            <h4 className="text-2xl uppercase text-cyan-300 mb-2">Materials Used</h4>
            {materialFields.map((mat, index) => (
                <div key={index} className="flex items-center gap-2 mb-2 p-2 border border-blue-400/30 rounded">
                    <select value={mat.materialId} onChange={e => handleMaterialChange(index, 'materialId', e.target.value)} className="flex-grow p-2 bg-black text-white border-2 border-purple-500 rounded focus:outline-none focus:ring-2 focus:ring-orange-400">
                        {compatibleMaterials.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                    <input type="number" placeholder="grams" value={mat.amount || ''} onChange={e => handleMaterialChange(index, 'amount', Number(e.target.value))} className="w-24 p-2 bg-black text-white border-2 border-purple-500 rounded focus:outline-none focus:ring-2 focus:ring-orange-400" />
                    <button type="button" onClick={() => removeMaterialField(index)} className="px-3 py-2 bg-red-600 text-white rounded font-bold hover:bg-red-500" disabled={materialFields.length <= 1}>-</button>
                </div>
            ))}
             <button type="button" onClick={addMaterialField} className="mt-2 px-4 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-500">+ Add Material</button>
        </div>

        <button type="submit" className={`w-full text-center uppercase text-2xl font-bold p-3 transition-colors duration-300 ${LCARS_COLORS.primary.bg} ${LCARS_COLORS.dark.text} hover:bg-opacity-80`}>
            Log Print
        </button>
      </form>
    </div>
  );
};

export default PrintLogForm;