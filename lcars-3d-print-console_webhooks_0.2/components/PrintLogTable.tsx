
import React from 'react';
import { PrintLog, Material } from '../types';

interface PrintLogTableProps {
  logs: PrintLog[];
  materials: Material[];
}

const PrintLogTable: React.FC<PrintLogTableProps> = ({ logs, materials }) => {
  const getMaterialName = (id: string) => materials.find(m => m.id === id)?.name || 'Unknown';
  
  return (
    <div className="text-cyan-300">
      <h3 className="text-3xl font-bold uppercase text-orange-400 mb-4 tracking-wider">Print History</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-2 border-purple-500">
              <th className="p-3 text-xl uppercase">Name</th>
              <th className="p-3 text-xl uppercase">Date</th>
              <th className="p-3 text-xl uppercase text-right">Print Time (H)</th>
              <th className="p-3 text-xl uppercase">Materials Used (g)</th>
            </tr>
          </thead>
          <tbody>
            {logs.length > 0 ? logs.map((log) => (
              <tr key={log.id} className="border-b border-blue-400/30 hover:bg-blue-900/40">
                <td className="p-3 text-lg font-bold">{log.name}</td>
                <td className="p-3 text-lg">{new Date(log.date).toLocaleDateString()}</td>
                <td className="p-3 text-lg text-right">{log.printTime.toFixed(2)}</td>
                <td className="p-3 text-lg">
                  <ul className="list-none">
                    {log.materials.map((usage, index) => (
                      <li key={index}>
                        {getMaterialName(usage.materialId)}: {usage.amount}g
                      </li>
                    ))}
                  </ul>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={4} className="p-4 text-center text-xl">No logs for this printer.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PrintLogTable;
