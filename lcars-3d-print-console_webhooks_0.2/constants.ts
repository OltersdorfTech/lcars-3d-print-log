
import { Printer, Material, PrintLog } from './types';

export const INITIAL_PRINTERS: Printer[] = [
  { id: 'p1', name: 'Prusa MK3S+', bedSize: '250x210x210mm', type: 'FDM' },
  { id: 'p2', name: 'Bambu Lab X1C', bedSize: '256x256x256mm', type: 'FDM' },
  { id: 'p3', name: 'Voron 2.4', bedSize: '350x350x350mm', type: 'FDM' },
];

export const INITIAL_MATERIALS: Material[] = [
  { id: 'm1', name: 'Black PETG', color: '#333333', type: 'Filament' },
  { id: 'm2', name: 'White PLA', color: '#FFFFFF', type: 'Filament' },
  { id: 'm3', name: 'Red PLA', color: '#FF0000', type: 'Filament' },
  { id: 'm4', name: 'Blue ABS', color: '#0000FF', type: 'Filament' },
  { id: 'm5', name: 'Orange PETG', color: '#FFA500', type: 'Filament' },
  { id: 'm6', name: 'Green TPU', color: '#008000', type: 'Filament' },
  { id: 'm7', name: 'Purple ASA', color: '#800080', type: 'Filament' },
];

export const INITIAL_LOGS: PrintLog[] = [
  {
    id: 'log-1',
    name: 'Benchy',
    printerId: 'p1',
    materials: [{ materialId: 'm5', amount: 12 }],
    printTime: 1.5,
    date: '2023-10-01T10:00:00Z',
  },
  {
    id: 'log-2',
    name: 'Voron Cube',
    printerId: 'p3',
    materials: [
      { materialId: 'm1', amount: 25 },
      { materialId: 'm4', amount: 5 },
    ],
    printTime: 2.75,
    date: '2023-10-02T14:30:00Z',
  },
  {
    id: 'log-3',
    name: 'Phone Stand',
    printerId: 'p2',
    materials: [{ materialId: 'm2', amount: 45 }],
    printTime: 3.2,
    date: '2023-10-03T18:00:00Z',
  },
   {
    id: 'log-4',
    name: 'AMS Stand',
    printerId: 'p2',
    materials: [{ materialId: 'm1', amount: 250 }],
    printTime: 8,
    date: '2023-10-04T09:00:00Z',
  },
  {
    id: 'log-5',
    name: 'Multi-color Keychain',
    printerId: 'p2',
    materials: [
      { materialId: 'm1', amount: 4 },
      { materialId: 'm2', amount: 3 },
      { materialId: 'm3', amount: 2 },
    ],
    printTime: 1.2,
    date: '2023-10-05T11:00:00Z',
  },
   {
    id: 'log-6',
    name: 'Calibration Cube',
    printerId: 'p1',
    materials: [{ materialId: 'm7', amount: 8 }],
    printTime: 0.8,
    date: '2023-10-06T15:00:00Z',
  },
];

export const LCARS_COLORS = {
    primary: { bg: 'bg-orange-400', text: 'text-black' },
    secondary: { bg: 'bg-purple-500', text: 'text-white' },
    accent: { bg: 'bg-cyan-300', text: 'text-black' },
    dark: { bg: 'bg-black', text: 'text-black' },
    light: { text: 'text-white' }
};
