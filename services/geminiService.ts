import { GoogleGenAI, Type } from "@google/genai";
import type { ShoppingListItem, PriceComparisonResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    supermarkets: {
      type: Type.ARRAY,
      description: "Uma lista de supermercados com seus respectivos preços e endereços.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description: "O nome do supermercado.",
          },
          address: {
            type: Type.STRING,
            description: "O endereço do supermercado."
          },
          totalCost: {
            type: Type.NUMBER,
            description: "O custo total de todos os itens da lista neste supermercado.",
          },
          items: {
            type: Type.ARRAY,
            description: "Uma lista dos itens e seus preços individuais neste supermercado.",
            items: {
              type: Type.OBJECT,
              properties: {
                name: {
                  type: Type.STRING,
                  description: "O nome do item da lista de compras.",
                },
                price: {
                  type: Type.NUMBER,
                  description: "O preço do item neste supermercado.",
                },
              },
              required: ["name", "price"],
            },
          },
          flyerUrl: {
            type: Type.STRING,
            description: "O link (URL) para a revista de promoções ou encarte de ofertas atual do supermercado. Se não encontrar, deixe em branco."
          }
        },
        required: ["name", "address", "totalCost", "items"],
      },
    },
  },
  required: ["supermarkets"],
};

type LocationType = string | { lat: number; lon: number };

export const fetchPriceComparison = async (
  items: ShoppingListItem[],
  location: LocationType
): Promise<PriceComparisonResult> => {
  const itemList = items.map(item => `- ${item.name} (Quantidade: ${item.quantity})`).join('\n');

  const locationPromptPart = typeof location === 'string'
    ? `O usuário selecionou a cidade de ${location}, Brasil.`
    : `O usuário forneceu sua localização via coordenadas: latitude ${location.lat}, longitude ${location.lon}. O raio de busca para os supermercados deve ser de aproximadamente 10km.`;

  const prompt = `
    Aja como um assistente de compras especialista em encontrar as melhores ofertas e promoções em supermercados no Brasil.
    ${locationPromptPart}

    Minha lista de compras é a seguinte:
    ${itemList}

    Com base na localização fornecida, identifique 3 supermercados REAIS e conhecidos nessa área.
    Para cada um desses supermercados:
    1. Gere uma comparação de preços para a lista de compras. Forneça o nome e o endereço completo.
    2. Calcule um preço realista em BRL (R$) para cada item e o custo total da lista.
    3. PROCURE ativamente e inclua o link (URL) para a revista de promoções ou o encarte de ofertas semanal mais recente. O link deve ser para a visualização online do encarte. Se não encontrar um encarte válido, deixe o campo 'flyerUrl' vazio.

    Formate a resposta estritamente como JSON usando o schema fornecido. Não inclua nenhuma formatação adicional ou texto explicativo fora do JSON.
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

    const text = response.text;
    if (!text) {
        throw new Error("A resposta da IA está vazia.");
    }
    
    // Sanitize the text to remove any potential markdown code blocks
    const cleanedText = text.replace(/```json\n?|```/g, '').trim();
    const jsonResponse = JSON.parse(cleanedText);

    if (!jsonResponse.supermarkets || !Array.isArray(jsonResponse.supermarkets)) {
        throw new Error("A resposta da IA não contém a lista de supermercados esperada.");
    }
    
    return jsonResponse as PriceComparisonResult;

  } catch (error) {
    console.error("Erro ao chamar a API Gemini:", error);
    if (error instanceof Error) {
        if (error.message.includes('JSON')) {
             throw new Error("A resposta da IA não estava no formato JSON esperado. Tente novamente.");
        }
         throw new Error(`Erro ao processar a comparação de preços: ${error.message}`);
    }
    throw new Error("Ocorreu um erro desconhecido ao comparar os preços.");
  }
};

export const generateProductImage = async (productName: string): Promise<string | null> => {
  if (!productName) return null;
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: `Fotografia de produto de alta qualidade de "${productName}" em um fundo branco limpo, estilo e-commerce.`,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/jpeg',
        aspectRatio: '1:1',
      },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      const base64ImageBytes = response.generatedImages[0].image.imageBytes;
      return `data:image/jpeg;base64,${base64ImageBytes}`;
    }
    return null;
  } catch (error) {
    console.error("Erro ao gerar a imagem do produto:", error);
    return null;
  }
};

export const getUnitSuggestion = async (productName: string): Promise<string | null> => {
    if (!productName || productName.length < 3) return null;
    try {
        const prompt = `Analise o seguinte item de supermercado: "${productName}". Este item é normalmente vendido por peso (ex: kg, g)? Responda APENAS com a abreviação da unidade mais comum (ex: "kg" ou "g") se for vendido por peso. Caso contrário, responda "unidade". Não adicione nenhum outro texto.`;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        const unit = response.text?.trim().toLowerCase();
        if (unit === 'kg' || unit === 'g') {
            return unit;
        }
        return null;

    } catch (error) {
        console.error("Erro ao obter sugestão de unidade:", error);
        return null;
    }
};