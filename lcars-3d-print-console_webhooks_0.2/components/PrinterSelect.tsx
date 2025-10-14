
import React from 'react';
import { Printer } from '../types';

interface PrinterSelectProps {
  printers: Printer[];
  activePrinterId: string;
  onSelectPrinter: (id: string) => void;
}

const PrinterSelect: React.FC<PrinterSelectProps> = ({ printers, activePrinterId, onSelectPrinter }) => {
  return (
    <div className="flex items-center space-x-4">
      <label htmlFor="printer-select" className="text-xl uppercase font-bold text-white">
        Active Printer:
      </label>
      <select
        id="printer-select"
        value={activePrinterId}
        onChange={(e) => onSelectPrinter(e.target.value)}
        className="bg-black text-cyan-300 border-2 border-cyan-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-orange-400 uppercase"
      >
        {printers.map((printer) => (
          <option key={printer.id} value={printer.id}>
            {printer.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default PrinterSelect;
