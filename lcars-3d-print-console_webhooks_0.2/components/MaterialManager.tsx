import React, { useState } from 'react';
import { Material } from '../types';

interface MaterialManagerProps {
  materials: Material[];
  onAdd: (material: Omit<Material, 'id'>) => void;
  onUpdate: (material: Material) => void;
  onDelete: (id: string) => void;
}

const EMPTY_MATERIAL: Omit<Material, 'id'> = { name: '', type: 'Filament', color: '#FFFFFF' };

interface EditFormProps {
    formData: Omit<Material, 'id'>;
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
    onSave: () => void;
    onCancel: () => void;
}

const EditForm: React.FC<EditFormProps> = ({ formData, handleInputChange, onSave, onCancel }) => (
    <div className="p-3 bg-blue-900/40 rounded-lg space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <input name="name" value={formData.name} onChange={handleInputChange} placeholder="Material Name (e.g., Red PLA)" required className="p-2 bg-black text-white border-2 border-purple-500 rounded focus:outline-none focus:ring-2 focus:ring-orange-400" />
            <select name="type" value={formData.type} onChange={handleInputChange} className="p-2 bg-black text-white border-2 border-purple-500 rounded focus:outline-none focus:ring-2 focus:ring-orange-400">
                <option value="Filament">Filament</option>
                <option value="Resin">Resin</option>
                <option value="Powder">Powder</option>
            </select>
        </div>
        <div className="flex items-center gap-4">
            <label htmlFor="material-color" className="text-lg uppercase text-cyan-300">Color</label>
            <input id="material-color" name="color" type="color" value={formData.color} onChange={handleInputChange} className="w-16 h-10 p-1 bg-black border-2 border-purple-500 rounded" />
        </div>
        <div className="flex justify-end gap-2">
            <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 text-white rounded font-bold hover:bg-gray-500">Cancel</button>
            <button type="button" onClick={onSave} className="px-4 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-500">Save</button>
        </div>
    </div>
);

const MaterialManager: React.FC<MaterialManagerProps> = ({ materials, onAdd, onUpdate, onDelete }) => {
  const [editingId, setEditingId] = useState<string | null>(null); // 'new' or an existing id
  const [formData, setFormData] = useState<Omit<Material, 'id'>>(EMPTY_MATERIAL);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value as any }));
  };

  const startAdding = () => {
    setEditingId('new');
    setFormData(EMPTY_MATERIAL);
  };
  
  const startEditing = (material: Material) => {
    setEditingId(material.id);
    setFormData(material);
  };

  const cancelEditing = () => {
    setEditingId(null);
  };

  const saveChanges = () => {
    if (!formData.name) {
      alert("Please enter a material name.");
      return;
    }
    if (editingId === 'new') {
      onAdd(formData);
    } else if (editingId) {
      onUpdate({ ...formData, id: editingId });
    }
    cancelEditing();
  };
  
  return (
    <div className="text-cyan-300">
      <h4 className="text-2xl font-bold uppercase text-purple-400 mb-4">Material Management</h4>
      
      <div className="space-y-2">
        {editingId === 'new' && <EditForm formData={formData} handleInputChange={handleInputChange} onSave={saveChanges} onCancel={cancelEditing} />}

        {materials.map(m => (
          editingId === m.id ? (
            <EditForm key={m.id} formData={formData} handleInputChange={handleInputChange} onSave={saveChanges} onCancel={cancelEditing} />
          ) : (
            <div key={m.id} className="flex justify-between items-center p-2 bg-black/30 rounded">
                <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded border-2 border-white" style={{ backgroundColor: m.color }}></div>
                <div>
                    <p className="font-bold">{m.name}</p>
                    <p className="text-sm text-cyan-400/80">{m.type}</p>
                </div>
                </div>
                <div className="space-x-2">
                <button onClick={() => startEditing(m)} className="px-3 py-1 bg-purple-600 text-white rounded font-bold hover:bg-purple-500">Edit</button>
                <button onClick={() => onDelete(m.id)} className="px-3 py-1 bg-red-600 text-white rounded font-bold hover:bg-red-500">Del</button>
                </div>
            </div>
          )
        ))}
      </div>

      {!editingId && (
        <button onClick={startAdding} className="mt-4 w-full p-2 bg-green-600 text-white rounded font-bold hover:bg-green-500 uppercase">
            + Add New Material
        </button>
      )}
    </div>
  );
};

export default MaterialManager;
