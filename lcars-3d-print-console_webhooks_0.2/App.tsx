import React, { useState, useMemo } from 'react';
import { LCARS_COLORS, INITIAL_LOGS, INITIAL_MATERIALS, INITIAL_PRINTERS } from './constants';
import { PrintLog, Printer, Material, BambuLabWebhookPayload } from './types';
import LCARSHeader from './components/LCARSHeader';
import PrinterSelect from './components/PrinterSelect';
import PrintLogTable from './components/PrintLogTable';
import DashboardCharts from './components/DashboardCharts';
import PrintLogForm from './components/PrintLogForm';
import EstimatorView from './components/EstimatorView';
import SettingsView from './components/SettingsView';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';


type View = 'FLEET' | 'DASHBOARD' | 'ESTIMATOR' | 'SETTINGS';

const FleetDashboard: React.FC<{ printers: Printer[], logs: PrintLog[], materials: Material[] }> = ({ printers, logs, materials }) => {
    const fleetData = useMemo(() => {
        const printTimeByPrinter = printers.map(p => {
            const printerLogs = logs.filter(l => l.printerId === p.id);
            const totalTime = printerLogs.reduce((sum, log) => sum + log.printTime, 0);
            return { name: p.name, "Print Time (H)": totalTime };
        });

        const printCountByPrinter = printers.map(p => {
            const count = logs.filter(l => l.printerId === p.id).length;
            return { name: p.name, "Print Jobs": count };
        });

        const materialUsageByType: { [key: string]: number } = { 'Filament': 0, 'Resin': 0, 'Powder': 0 };
        const materialUsageByName: { [key: string]: { name: string, amount: number, color: string } } = {};

        logs.forEach(log => {
            log.materials.forEach(usage => {
                const materialInfo = materials.find(m => m.id === usage.materialId);
                if (materialInfo) {
                    materialUsageByType[materialInfo.type] = (materialUsageByType[materialInfo.type] || 0) + usage.amount;
                    if (!materialUsageByName[materialInfo.id]) {
                        materialUsageByName[materialInfo.id] = { name: materialInfo.name, amount: 0, color: materialInfo.color };
                    }
                    materialUsageByName[materialInfo.id].amount += usage.amount;
                }
            });
        });

        const pieData = Object.entries(materialUsageByType).map(([name, value]) => ({ name, value }));
        const totalMaterialData = Object.values(materialUsageByName).sort((a, b) => b.amount - a.amount);
        
        return { printTimeByPrinter, printCountByPrinter, pieData, totalMaterialData };
    }, [printers, logs, materials]);
    
    const PIE_COLORS = ['#8884d8', '#82ca9d', '#ffc658'];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-cyan-300">
             <div className="col-span-1 md:col-span-2">
                <h4 className="text-2xl font-bold uppercase text-purple-400 mb-4">Total Material Usage (grams)</h4>
                 <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={fleetData.totalMaterialData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                        <XAxis dataKey="name" stroke="#8884d8" />
                        <YAxis stroke="#8884d8" />
                        <Tooltip wrapperClassName="bg-black/80 !border-purple-500" />
                        <Legend />
                        <Bar dataKey="amount" name="Grams Used" fill="#82ca9d" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <div>
                <h4 className="text-2xl font-bold uppercase text-purple-400 mb-4">Total Print Time by Printer</h4>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={fleetData.printTimeByPrinter} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                        <XAxis dataKey="name" stroke="#8884d8" />
                        <YAxis stroke="#8884d8" />
                        <Tooltip wrapperClassName="bg-black/80 !border-purple-500" />
                        <Legend />
                        <Bar dataKey="Print Time (H)" fill="#8884d8" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
             <div>
                <h4 className="text-2xl font-bold uppercase text-purple-400 mb-4">Print Jobs by Printer</h4>
                 <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={fleetData.printCountByPrinter} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                        <XAxis dataKey="name" stroke="#8884d8" />
                        <YAxis allowDecimals={false} stroke="#8884d8" />
                        <Tooltip wrapperClassName="bg-black/80 !border-purple-500" />
                        <Legend />
                        <Bar dataKey="Print Jobs" fill="#ffc658" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <div>
                 <h4 className="text-2xl font-bold uppercase text-purple-400 mb-4">Material Usage by Type</h4>
                 <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie data={fleetData.pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} fill="#8884d8" label>
                            {fleetData.pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />)}
                        </Pie>
                        <Tooltip wrapperClassName="bg-black/80 !border-purple-500" />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};


const App: React.FC = () => {
  const [printers, setPrinters] = useState<Printer[]>(INITIAL_PRINTERS);
  const [materials, setMaterials] = useState<Material[]>(INITIAL_MATERIALS);
  const [logs, setLogs] = useState<PrintLog[]>(INITIAL_LOGS);
  
  const [activePrinterId, setActivePrinterId] = useState<string>(INITIAL_PRINTERS[0]?.id || '');
  const [activeView, setActiveView] = useState<View>('FLEET');

  const activePrinter = useMemo(() => printers.find(p => p.id === activePrinterId)!, [printers, activePrinterId]);

  const activePrinterLogs = useMemo(() => {
    return logs
      .filter(log => log.printerId === activePrinterId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [logs, activePrinterId]);

  // LOG HANDLERS
  const handleAddLog = (log: Omit<PrintLog, 'id'>) => {
    const newLog = { ...log, id: `log-${Date.now()}` };
    setLogs(prevLogs => [...prevLogs, newLog]);
  };
  
  // PRINTER HANDLERS
  const handleAddPrinter = (printer: Omit<Printer, 'id'>) => {
    setPrinters(prev => [...prev, { ...printer, id: `p${Date.now()}` }]);
  };
  const handleUpdatePrinter = (updatedPrinter: Printer) => {
    setPrinters(prev => prev.map(p => p.id === updatedPrinter.id ? updatedPrinter : p));
  };
  const handleDeletePrinter = (id: string) => {
    if (window.confirm("Are you sure? This will delete the printer and all of its associated print logs.")) {
      setLogs(prev => prev.filter(l => l.printerId !== id));
      const newPrinters = printers.filter(p => p.id !== id);
      setPrinters(newPrinters);
      if (activePrinterId === id) {
        setActivePrinterId(newPrinters[0]?.id || '');
      }
    }
  };

  // MATERIAL HANDLERS
  const handleAddMaterial = (material: Omit<Material, 'id'>) => {
    setMaterials(prev => [...prev, { ...material, id: `m${Date.now()}` }]);
  };
  const handleUpdateMaterial = (updatedMaterial: Material) => {
    setMaterials(prev => prev.map(m => m.id === updatedMaterial.id ? updatedMaterial : m));
  };
  const handleDeleteMaterial = (id: string) => {
     if (logs.some(log => log.materials.some(m => m.materialId === id))) {
      alert("Cannot delete material that is used in a print log. Please remove the logs first.");
      return;
    }
    if (window.confirm("Are you sure?")) {
      setMaterials(prev => prev.filter(m => m.id !== id));
    }
  };

  // WEBHOOK HANDLER
  const handleWebhookSimulation = (printerId: string) => {
    const printer = printers.find(p => p.id === printerId);
    if (!printer || !printer.amsSlots || printer.type !== 'FDM') {
      alert("Webhook simulation only available for FDM printers with AMS configured.");
      return;
    }

    // Realistic mock payload from a Bambu Lab printer
    const mockPayload: BambuLabWebhookPayload = {
      print_name: "Multi-Color Calibration Cube",
      print_time_seconds: 48 * 60, // 48 minutes
      material_usage_grams: [
        { ams_slot: 0, grams: 5.2 },
        { ams_slot: 2, grams: 2.1 },
      ]
    };

    const newLogMaterials = mockPayload.material_usage_grams
      .map(usage => {
        const materialId = printer.amsSlots?.[usage.ams_slot];
        if (materialId) {
          return { materialId, amount: usage.grams };
        }
        return null;
      })
      .filter((m): m is { materialId: string; amount: number; } => m !== null);
    
    if (newLogMaterials.length === 0) {
      alert("Log could not be created. No materials in the simulated payload match the printer's AMS configuration.");
      return;
    }
    
    handleAddLog({
      name: mockPayload.print_name,
      printerId: printer.id,
      materials: newLogMaterials,
      printTime: mockPayload.print_time_seconds / 3600,
      date: new Date().toISOString(),
    });

    alert(`Webhook received! New log created for "${mockPayload.print_name}" on printer "${printer.name}".`);
  };

  const renderView = () => {
    switch (activeView) {
      case 'ESTIMATOR':
        return <EstimatorView activePrinter={activePrinter} />;
      case 'SETTINGS':
        return (
          <SettingsView
            printers={printers}
            materials={materials}
            printLogs={logs}
            onAddPrinter={handleAddPrinter}
            onUpdatePrinter={handleUpdatePrinter}
            onDeletePrinter={handleDeletePrinter}
            onAddMaterial={handleAddMaterial}
            onUpdateMaterial={handleUpdateMaterial}
            onDeleteMaterial={handleDeleteMaterial}
            onSimulateWebhook={handleWebhookSimulation}
            activePrinter={activePrinter}
          />
        );
      case 'DASHBOARD':
        return (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            <div className="space-y-8">
              <PrintLogForm activePrinter={activePrinter} onAddLog={handleAddLog} materials={materials} />
              <DashboardCharts logs={activePrinterLogs} materials={materials} />
            </div>
            <div>
              <PrintLogTable logs={activePrinterLogs} materials={materials} />
            </div>
          </div>
        );
      case 'FLEET':
      default:
        return <FleetDashboard printers={printers} logs={logs} materials={materials} />;
    }
  };

  const NavButton: React.FC<{ view: View; label: string }> = ({ view, label }) => (
    <button
      onClick={() => setActiveView(view)}
      className={`px-6 py-2 uppercase font-bold text-xl rounded-t-lg transition-colors ${
        activeView === view
          ? `${LCARS_COLORS.primary.bg} ${LCARS_COLORS.dark.text}`
          : `${LCARS_COLORS.secondary.bg} ${LCARS_COLORS.light.text} hover:bg-opacity-80`
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-black text-white font-sans p-4 space-y-4">
      <LCARSHeader />

      <div className="p-4 bg-black border-2 border-purple-500/50 rounded-lg">
        <PrinterSelect
          printers={printers}
          activePrinterId={activePrinterId}
          onSelectPrinter={setActivePrinterId}
        />
      </div>

      <nav className="flex items-end space-x-2">
        <NavButton view="FLEET" label="Fleet" />
        <NavButton view="DASHBOARD" label="Printer Analytics" />
        <NavButton view="ESTIMATOR" label="Estimator" />
        <NavButton view="SETTINGS" label="Settings" />
      </nav>

      <main className="p-6 bg-black border-2 border-orange-400 rounded-b-lg rounded-tr-lg">
        {activePrinter || activeView === 'FLEET' ? renderView() : <p>Please add a printer in settings to begin.</p>}
      </main>
    </div>
  );
};

export default App;
