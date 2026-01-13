
import { GoogleGenAI, Type } from "@google/genai";

// Always use const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generatePipelineFromPrompt = async (userPrompt: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Você é um Arquiteto de Processos Sênior. Sua missão é transformar a ideia de um usuário em um pipeline estruturado para o FlowCore.
    A ideia do usuário é: "${userPrompt}".
    
    Crie um JSON que contenha:
    1. 'name': Um nome criativo e profissional para o processo.
    2. 'description': Uma frase explicando o que este fluxo resolve.
    3. 'phases': Uma lista de fases (mínimo 3, máximo 6). 
       Cada fase deve ter:
       - 'name': Um nome de fase baseado em verbos ou estados claros (ex: 'Triagem', 'Análise de Risco', 'Aprovado').
       - 'color': Uma cor HEX vibrante e profissional.
       - 'slaDays': Um número inteiro.
    4. 'suggestedFields': Uma lista de 4 a 6 campos que cards desse processo costumam ter.
       Cada campo deve ter:
       - 'label': Nome do campo (ex: 'Valor do Reembolso', 'Urgência').
       - 'type': Tipo do dado ('string', 'number', 'date', 'email').
       - 'placeholder': Um exemplo de preenchimento.

    Pense como o Pipefy: as fases e campos devem fazer sentido para o negócio.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          phases: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                color: { type: Type.STRING },
                slaDays: { type: Type.NUMBER }
              },
              required: ["name", "color", "slaDays"]
            }
          },
          suggestedFields: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                type: { type: Type.STRING },
                placeholder: { type: Type.STRING }
              }
            }
          }
        },
        required: ["name", "phases", "suggestedFields"]
      }
    }
  });

  const jsonStr = response.text || '{}';
  return JSON.parse(jsonStr.trim());
};
