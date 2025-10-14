import React from 'react';
import { Printer, Material, PrintLog } from '../types';
import PrinterManager from './PrinterManager';
import MaterialManager from './MaterialManager';
import WebhookManager from './WebhookManager';

interface SettingsViewProps {
  printers: Printer[];
  materials: Material[];
  printLogs: PrintLog[];
  onAddPrinter: (printer: Omit<Printer, 'id'>) => void;
  onUpdatePrinter: (printer: Printer) => void;
  onDeletePrinter: (id: string) => void;
  onAddMaterial: (material: Omit<Material, 'id'>) => void;
  onUpdateMaterial: (material: Material) => void;
  onDeleteMaterial: (id: string) => void;
  onSimulateWebhook: (printerId: string) => void;
  activePrinter: Printer;
}

const SettingsView: React.FC<SettingsViewProps> = ({
  printers,
  materials,
  printLogs,
  onAddPrinter,
  onUpdatePrinter,
  onDeletePrinter,
  onAddMaterial,
  onUpdateMaterial,
  onDeleteMaterial,
  onSimulateWebhook,
  activePrinter
}) => {
  return (
    <div>
      <h3 className="text-3xl font-bold uppercase text-orange-400 mb-6 tracking-wider">System Configuration</h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
        <div className="lg:col-span-1 xl:col-span-1">
          <PrinterManager
            printers={printers}
            materials={materials}
            onAdd={onAddPrinter}
            onUpdate={onUpdatePrinter}
            onDelete={onDeletePrinter}
          />
        </div>
        <div className="lg:col-span-1 xl:col-span-1">
          <MaterialManager
            materials={materials}
            onAdd={onAddMaterial}
            onUpdate={onUpdateMaterial}
            onDelete={onDeleteMaterial}
          />
        </div>
        <div className="lg:col-span-2 xl:col-span-1">
            <WebhookManager 
              activePrinter={activePrinter}
              onSimulate={onSimulateWebhook}
            />
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
