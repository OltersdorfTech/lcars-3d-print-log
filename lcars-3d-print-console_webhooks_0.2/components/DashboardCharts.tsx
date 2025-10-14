import React, { useMemo } from 'react';
import { PrintLog, Material } from '../types';
import { LCARS_COLORS } from '../constants';

interface DashboardChartsProps {
  logs: PrintLog[];
  materials: Material[];
}

const StatCard: React.FC<{ title: string; value: string; className?: string }> = ({ title, value, className }) => (
    <div className={`p-4 rounded-lg ${LCARS_COLORS.secondary.bg} ${className}`}>
        <p className="text-xl uppercase text-cyan-300">{title}</p>
        <p className="text-4xl font-bold text-white">{value}</p>
    </div>
);


const DashboardCharts: React.FC<DashboardChartsProps> = ({ logs, materials }) => {

  const { totalPrintTime, totalPrints, materialUsage } = useMemo(() => {
    let totalPrintTime = 0;
    const materialUsage: { [key: string]: { name: string; amount: number; color: string } } = {};

    logs.forEach(log => {
      totalPrintTime += log.printTime;
      log.materials.forEach(usage => {
        const materialInfo = materials.find(m => m.id === usage.materialId);
        if (materialInfo) {
          if (!materialUsage[usage.materialId]) {
            materialUsage[usage.materialId] = { name: materialInfo.name, amount: 0, color: materialInfo.color };
          }
          materialUsage[usage.materialId].amount += usage.amount;
        }
      });
    });

    return {
      totalPrintTime: totalPrintTime.toFixed(1),
      totalPrints: logs.length,
      materialUsage: Object.values(materialUsage).sort((a,b) => b.amount - a.amount),
    };
  }, [logs, materials]);

  const maxMaterialUsage = useMemo(() => {
    return Math.max(...materialUsage.map(m => m.amount), 0) || 1; // avoid division by zero
  }, [materialUsage]);

  return (
    <div>
        <h3 className="text-3xl font-bold uppercase text-orange-400 mb-4 tracking-wider">Printer Analytics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard title="Total Prints" value={String(totalPrints)} />
            <StatCard title="Total Print Hours" value={String(totalPrintTime)} />
        </div>

        <div>
            <h4 className="text-2xl font-bold uppercase text-purple-400 mb-4">Material Usage (grams)</h4>
            {materialUsage.length > 0 ? (
                <div className="space-y-3">
                    {materialUsage.map((mat, index) => (
                        <div key={index} className="flex items-center gap-4">
                            <div className="w-40 text-right pr-2 text-cyan-300 truncate">{mat.name}</div>
                            <div className="flex-grow bg-black border-2 border-purple-500/50 h-8 rounded">
                                <div
                                    className="h-full rounded-sm"
                                    style={{
                                        width: `${(mat.amount / maxMaterialUsage) * 100}%`,
                                        backgroundColor: mat.color
                                    }}
                                ></div>
                            </div>
                            <div className="w-20 text-left pl-2 font-bold text-white">{mat.amount.toFixed(1)}g</div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="p-4 text-center text-xl text-cyan-300/70">No material usage data for this printer.</div>
            )}
        </div>
    </div>
  );
};

export default DashboardCharts;