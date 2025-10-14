import React, { useState, useEffect } from 'react';
import { Printer, Material } from '../types';

interface PrinterManagerProps {
  printers: Printer[];
  materials: Material[];
  onAdd: (printer: Omit<Printer, 'id'>) => void;
  onUpdate: (printer: Printer) => void;
  onDelete: (id: string) => void;
}

const EMPTY_PRINTER: Omit<Printer, 'id'> = { name: '', bedSize: '', type: 'FDM', amsSlots: [null, null, null, null] };

interface EditFormProps {
    formData: Omit<Printer, 'id'> | Printer;
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
    handleAmsChange: (slot: number, materialId: string) => void;
    materials: Material[];
    onSave: () => void;
    onCancel: () => void;
}

const EditForm: React.FC<EditFormProps> = ({ formData, handleInputChange, handleAmsChange, materials, onSave, onCancel }) => {
    const filamentMaterials = materials.filter(m => m.type === 'Filament');

    return (
        <div className="p-3 bg-blue-900/40 rounded-lg space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <input name="name" value={formData.name} onChange={handleInputChange} placeholder="Printer Name (e.g., Prusa MK4)" required className="p-2 bg-black text-white border-2 border-purple-500 rounded focus:outline-none focus:ring-2 focus:ring-orange-400" />
                <input name="bedSize" value={formData.bedSize} onChange={handleInputChange} placeholder="Bed Size (e.g., 250x210x220)" required className="p-2 bg-black text-white border-2 border-purple-500 rounded focus:outline-none focus:ring-2 focus:ring-orange-400" />
                <select name="type" value={formData.type} onChange={handleInputChange} className="p-2 bg-black text-white border-2 border-purple-500 rounded focus:outline-none focus:ring-2 focus:ring-orange-400">
                    <option value="FDM">FDM</option>
                    <option value="Resin">Resin</option>
                    <option value="SLA">SLA</option>
                </select>
            </div>

            {formData.type === 'FDM' && (
                <div>
                    <h5 className="text-xl uppercase text-cyan-300 mb-2">AMS Configuration</h5>
                    <div className="grid grid-cols-2 gap-2">
                        {[0, 1, 2, 3].map(slot => (
                            <div key={slot} className="flex items-center gap-2">
                                <label className="w-16">Slot {slot + 1}:</label>
                                <select 
                                    value={formData.amsSlots?.[slot] || ''} 
                                    onChange={(e) => handleAmsChange(slot, e.target.value)} 
                                    className="flex-grow p-2 bg-black text-white border-2 border-purple-500 rounded focus:outline-none focus:ring-2 focus:ring-orange-400"
                                >
                                    <option value="">Empty</option>
                                    {filamentMaterials.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                                </select>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="flex justify-end gap-2">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 text-white rounded font-bold hover:bg-gray-500">Cancel</button>
                <button type="button" onClick={onSave} className="px-4 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-500">Save</button>
            </div>
        </div>
    );
}

const PrinterManager: React.FC<PrinterManagerProps> = ({ printers, materials, onAdd, onUpdate, onDelete }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Omit<Printer, 'id'> | Printer>(EMPTY_PRINTER);

  useEffect(() => {
    // Ensure amsSlots are initialized when editing
    if (editingId && editingId !== 'new') {
      const printer = printers.find(p => p.id === editingId);
      if (printer && printer.type === 'FDM' && !printer.amsSlots) {
        setFormData(p => ({...p, amsSlots: [null, null, null, null]}));
      }
    }
  }, [editingId, printers]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value as any }));
  };
  
  const handleAmsChange = (slot: number, materialId: string) => {
    setFormData(prev => {
        const newSlots = [...(prev.amsSlots || [null, null, null, null])];
        newSlots[slot] = materialId || null;
        return { ...prev, amsSlots: newSlots };
    });
  };

  const startAdding = () => {
    setEditingId('new');
    setFormData(EMPTY_PRINTER);
  };
  
  const startEditing = (printer: Printer) => {
    setEditingId(printer.id);
    setFormData({ ...printer, amsSlots: printer.amsSlots || [null, null, null, null] });
  };

  const cancelEditing = () => {
    setEditingId(null);
  };

  const saveChanges = () => {
    if (!formData.name || !formData.bedSize) {
      alert("Please fill out all printer fields.");
      return;
    }
    if (editingId === 'new') {
      onAdd(formData as Omit<Printer, 'id'>);
    } else if (editingId) {
      onUpdate(formData as Printer);
    }
    cancelEditing();
  };
  
  return (
    <div className="text-cyan-300">
      <h4 className="text-2xl font-bold uppercase text-purple-400 mb-4">Printer Management</h4>
      
      <div className="space-y-2">
        {editingId === 'new' && <EditForm formData={formData} handleInputChange={handleInputChange} handleAmsChange={handleAmsChange} materials={materials} onSave={saveChanges} onCancel={cancelEditing} />}

        {printers.map(p => (
          editingId === p.id ? (
            <EditForm key={p.id} formData={formData} handleInputChange={handleInputChange} handleAmsChange={handleAmsChange} materials={materials} onSave={saveChanges} onCancel={cancelEditing} />
          ) : (
            <div key={p.id} className="flex justify-between items-center p-2 bg-black/30 rounded">
                <div>
                    <p className="font-bold">{p.name}</p>
                    <p className="text-sm text-cyan-400/80">{p.type} - {p.bedSize}</p>
                </div>
                <div className="space-x-2">
                <button onClick={() => startEditing(p)} className="px-3 py-1 bg-purple-600 text-white rounded font-bold hover:bg-purple-500">Edit</button>
                <button onClick={() => onDelete(p.id)} className="px-3 py-1 bg-red-600 text-white rounded font-bold hover:bg-red-500">Del</button>
                </div>
            </div>
          )
        ))}
      </div>

      {!editingId && (
        <button onClick={startAdding} className="mt-4 w-full p-2 bg-green-600 text-white rounded font-bold hover:bg-green-500 uppercase">
            + Add New Printer
        </button>
      )}
    </div>
  );
};

export default PrinterManager;
