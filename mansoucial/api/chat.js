import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Método no permitido' });
    }

    try {
        const { history, systemInstruction } = req.body;

        if (!history || !Array.isArray(history)) {
            return res.status(400).json({ error: 'Historial inválido' });
        }

        const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash',
            contents: history,
            config: {
                systemInstruction: systemInstruction,
                temperature: 0.8,
                maxOutputTokens: 1024, // Mantiene respuestas cortas tipo chat
            }
        });

        return res.status(200).json({ reply: response.text });
    } catch (error) {
        console.error('Error en Gemini API:', error);
        return res.status(500).json({ error: 'El personaje no pudo responder en este momento.' });
    }
}