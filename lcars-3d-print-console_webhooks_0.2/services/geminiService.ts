import { GoogleGenAI, Type } from '@google/genai';
import { EstimationResult } from '../types';

// Fix: Per guidelines, API_KEY is assumed to be in the environment. All mock logic has been removed.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

interface EstimationParams {
    description: string;
    printerName: string;
    quality: string;
    infill: string;
    numMaterials: string;
    dimensions: string;
}

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        estimatedTimeHours: {
            type: Type.NUMBER,
            description: 'Estimated print time in hours, as a decimal value.'
        },
        materialEstimates: {
            type: Type.ARRAY,
            description: 'An array of material usage estimates.',
            items: {
                type: Type.OBJECT,
                properties: {
                    materialName: {
                        type: Type.STRING,
                        description: 'A suggested material name/color (e.g., "Red PLA", "Black PETG").'
                    },
                    grams: {
                        type: Type.NUMBER,
                        description: 'Estimated material usage in grams.'
                    }
                },
                required: ['materialName', 'grams']
            }
        },
        reasoning: {
            type: Type.STRING,
            description: 'A brief explanation for the estimate provided, considering model complexity and settings.'
        }
    },
    required: ['estimatedTimeHours', 'materialEstimates', 'reasoning']
};

export async function getPrintEstimate(params: EstimationParams): Promise<EstimationResult> {
    
    const prompt = `
        You are an expert 3D printing assistant. Your task is to provide a realistic estimate for print time and material usage based on the user's description of a 3D model and print settings.
        The user's printer is a standard consumer-grade FDM printer. The output must be in JSON format and adhere to the provided schema.

        User's Request:
        - Printer Model: ${params.printerName}
        - Model Description: ${params.description}
        - Desired Quality: ${params.quality}
        - Infill Percentage: ${params.infill}%
        - Number of Materials/Colors: ${params.numMaterials}
        - Approximate Model Dimensions: ${params.dimensions}

        Based on this information, provide your best estimate for print time and material usage.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            },
        });

        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);

        // Basic validation
        if (typeof result.estimatedTimeHours !== 'number' || !Array.isArray(result.materialEstimates)) {
            throw new Error("Invalid JSON structure received from API.");
        }

        return result as EstimationResult;
    } catch (error) {
        console.error("Error fetching estimation from Gemini API:", error);
        throw new Error("Failed to get estimation from the AI service.");
    }
}
