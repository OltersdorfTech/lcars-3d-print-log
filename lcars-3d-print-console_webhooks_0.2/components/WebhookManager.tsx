import React from 'react';
import { Printer } from '../types';

interface WebhookManagerProps {
    activePrinter: Printer;
    onSimulate: (printerId: string) => void;
}

const WebhookManager: React.FC<WebhookManagerProps> = ({ activePrinter, onSimulate }) => {
    
    // This would be a real, persistent URL in a production app
    const mockWebhookUrl = `https://api.lcars-console.dev/webhook/printer/${activePrinter?.id || 'select-printer'}`;

    const canSimulate = activePrinter && activePrinter.type === 'FDM';

    return (
        <div className="text-cyan-300">
            <h4 className="text-2xl font-bold uppercase text-purple-400 mb-4">Webhook Integration</h4>
            <div className="space-y-4">
                <div>
                    <label className="block text-xl uppercase text-cyan-300 mb-1">Printer Webhook URL</label>
                    <input 
                        type="text" 
                        readOnly 
                        value={mockWebhookUrl} 
                        className="w-full p-2 bg-black/50 text-orange-400 font-mono border-2 border-purple-500 rounded focus:outline-none"
                    />
                    <p className="text-sm mt-2 text-cyan-300/60">Add this URL to your printer's configuration (e.g., Bambu Studio, Fluidd, Mainsail) to enable automatic logging.</p>
                </div>

                <div>
                    <h5 className="text-xl uppercase text-cyan-300 mb-2">Test Integration</h5>
                     <button 
                        onClick={() => onSimulate(activePrinter.id)} 
                        className="w-full p-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-500 uppercase disabled:bg-gray-600 disabled:cursor-not-allowed"
                        disabled={!canSimulate}
                    >
                        Simulate Print Finish Event
                    </button>
                    {!canSimulate && (
                        <p className="text-sm mt-2 text-orange-400/80">Simulation is only available for FDM printers. Please configure AMS slots in Printer Management.</p>
                    )}
                     <p className="text-sm mt-2 text-cyan-300/60">This will create a new log entry for the active printer using a sample multi-material payload.</p>
                </div>

            </div>
        </div>
    );
};

export default WebhookManager;
