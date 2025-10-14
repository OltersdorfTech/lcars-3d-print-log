export interface MaterialUsage {
  materialId: string;
  amount: number;
}

export interface Material {
  id: string;
  name: string;
  type: 'Filament' | 'Resin' | 'Powder';
  color: string;
}

export interface Printer {
  id:string;
  name: string;
  bedSize: string;
  type: 'FDM' | 'Resin' | 'SLA';
  amsSlots?: (string | null)[]; // Array of material IDs, position corresponds to slot number
}

export interface PrintLog {
  id: string;
  name: string;
  printerId: string;
  materials: MaterialUsage[];
  printTime: number;
  date: string;
}

export interface EstimationResult {
  estimatedTimeHours: number;
  materialEstimates: {
    materialName: string;
    grams: number;
  }[];
  reasoning: string;
}

export interface Webhook {
  id: string;
  url: string;
  event: 'log_added' | 'estimation_complete';
}

export interface BambuLabWebhookPayload {
  print_name: string;
  print_time_seconds: number;
  material_usage_grams: {
    ams_slot: number;
    grams: number;
  }[];
}
