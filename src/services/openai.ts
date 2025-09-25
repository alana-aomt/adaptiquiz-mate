import OpenAI from 'openai';
import { debugLog } from '@/utils/debug';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  difficulty: 'easy' | 'medium' | 'hard';
  explanation: string;
}

export class OpenAIService {
  private apiKey: string;
  private client: OpenAI;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    this.client = new OpenAI({
      apiKey,
      dangerouslyAllowBrowser: true
    });
  }

  async generateQuestions(
    topic: string, 
    count: number, 
    difficulty: 'easy' | 'medium' | 'hard'
  ): Promise<Question[]> {
    try {
      const prompt = this.createPrompt(topic, count, difficulty);
      
      const model = import.meta.env.VITE_OPENAI_MODEL || "gpt-4o-mini";
      debugLog.log('🤖 Usando modelo OpenAI:', model);
      
      const response = await this.client.chat.completions.create({
        model: model,
        messages: [
          {
            role: "system",
            content: "Você é um especialista em educação que cria questões de múltipla escolha de alta qualidade. CRÍTICO: Responda APENAS com JSON válido, sem texto adicional, explicações ou formatação markdown."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('Resposta vazia da API');
      }

      debugLog.log('🔍 Conteúdo da resposta da IA:', content);
      debugLog.log('📏 Tamanho da resposta:', content.length);

      // Tentar extrair JSON da resposta de forma mais robusta
      let jsonString = this.extractJSONFromContent(content);
      debugLog.log('📋 JSON extraído:', jsonString);
      
      if (!jsonString) {
        console.error('❌ Nenhum JSON válido encontrado na resposta');
        debugLog.log('🔍 Primeiros 500 caracteres da resposta:', content.substring(0, 500));
        
        // Fallback: tentar gerar questões básicas se a IA falhar
        debugLog.log('🔄 Tentando fallback com questões básicas...');
        return this.generateFallbackQuestions(topic, count, difficulty);
      }

      const parsed = JSON.parse(jsonString);
      
      if (!parsed.questions || !Array.isArray(parsed.questions)) {
        throw new Error('Formato de resposta inválido - array de questões não encontrado');
      }

      // Validar estrutura das questões
      const validQuestions = parsed.questions.filter((q: any) => {
        return q && 
          typeof q.question === 'string' && 
          q.question.trim().length > 0 &&
          Array.isArray(q.options) && 
          q.options.length >= 2 &&
          typeof q.correctAnswer === 'number' &&
          q.correctAnswer >= 0 &&
          q.correctAnswer < q.options.length;
      });

      if (validQuestions.length === 0) {
        throw new Error('Nenhuma questão válida encontrada na resposta');
      }

      // Adicionar IDs únicos e validar estrutura
      const questions: Question[] = validQuestions.map((q: any, index: number) => ({
        id: Date.now() + index,
        question: q.question || '',
        options: q.options || [],
        correctAnswer: q.correctAnswer || 0,
        difficulty: q.difficulty || difficulty,
        explanation: q.explanation || ''
      }));

      return questions;

    } catch (error: any) {
      console.error('Erro ao gerar questões:', error);
      throw new Error(`Falha ao gerar questões: ${error.message}`);
    }
  }

  private createPrompt(topic: string, count: number, difficulty: string): string {
    const difficultyDescriptions = {
      easy: 'fácil (conceitos básicos, definições simples)',
      medium: 'médio (aplicação de conhecimentos, análise)',
      hard: 'difícil (síntese, avaliação, problemas complexos)'
    };

    return `
Crie exatamente ${count} questões de múltipla escolha sobre "${topic}" com nível de dificuldade ${difficultyDescriptions[difficulty as keyof typeof difficultyDescriptions]}.

IMPORTANTE: Responda APENAS com um JSON válido no seguinte formato:

{
  "questions": [
    {
      "question": "Texto da pergunta aqui?",
      "options": [
        "Opção A",
        "Opção B", 
        "Opção C",
        "Opção D"
      ],
      "correctAnswer": 2,
      "difficulty": "${difficulty}",
      "explanation": "Explicação detalhada de por que a resposta está correta e as outras estão incorretas."
    }
  ]
}

REGRAS:
- Todas as questões devem ser em português
- Cada questão deve ter exatamente 4 alternativas
- O campo "correctAnswer" deve ser o índice (0-3) da resposta correta
- A explicação deve ser clara, educativa e incluir:
  * Por que a resposta correta está certa
  * Por que as outras alternativas estão incorretas
  * Contexto adicional relevante para o aprendizado
- As questões devem ser relevantes e precisas sobre o tópico
- Varie os tipos de questão (definição, aplicação, análise)
- NÃO inclua texto adicional fora do JSON
    `;
  }

  async generateAdaptiveQuestion(
    topic: string,
    difficulty: 'easy' | 'medium' | 'hard',
    previousAnswers: Array<{ correct: boolean; difficulty: string }>
  ): Promise<Question> {
    
    const recentPerformance = previousAnswers.slice(-3);
    const correctCount = recentPerformance.filter(a => a.correct).length;
    
    let contextPrompt = '';
    if (recentPerformance.length > 0) {
      contextPrompt = `\n\nCONTEXTO: O usuário acertou ${correctCount} das últimas ${recentPerformance.length} questões. `;
      
      if (correctCount === recentPerformance.length) {
        contextPrompt += 'Está indo muito bem, pode aumentar um pouco o desafio.';
      } else if (correctCount === 0) {
        contextPrompt += 'Está com dificuldades, mantenha o nível acessível.';
      } else {
        contextPrompt += 'Desempenho médio, mantenha o nível atual.';
      }
    }

    const prompt = this.createPrompt(topic, 1, difficulty) + contextPrompt;
    
    const questions = await this.generateQuestions(topic, 1, difficulty);
    return questions[0];
  }

  private extractJSONFromContent(content: string): string | null {
    try {
      debugLog.log('🔍 Iniciando extração de JSON...');
      
      // Estratégia 1: Procurar por JSON completo entre chaves
      const lines = content.split('\n');
      let jsonStart = -1;
      let jsonEnd = -1;
      let braceCount = 0;
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        
        // Procurar por início do JSON
        if (line.includes('{') && jsonStart === -1) {
          jsonStart = i;
          braceCount = (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
        } else if (jsonStart !== -1) {
          braceCount += (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
          
          if (braceCount === 0) {
            jsonEnd = i;
            break;
          }
        }
      }
      
      if (jsonStart !== -1 && jsonEnd !== -1) {
        const jsonLines = lines.slice(jsonStart, jsonEnd + 1);
        const jsonString = jsonLines.join('\n');
        debugLog.log('📋 JSON encontrado por análise de linhas:', jsonString.substring(0, 200) + '...');
        
        try {
          JSON.parse(jsonString);
          debugLog.log('✅ JSON válido encontrado por análise de linhas');
          return jsonString;
        } catch (e) {
          console.warn('⚠️ JSON extraído não é válido, tentando outras estratégias...');
        }
      }
      
      // Estratégia 2: Procurar por JSON que contenha "questions"
      const questionsMatch = content.match(/\{[\s\S]*?"questions"[\s\S]*?\}/);
      if (questionsMatch) {
        debugLog.log('📋 JSON encontrado por regex de questions:', questionsMatch[0].substring(0, 200) + '...');
        try {
          JSON.parse(questionsMatch[0]);
          debugLog.log('✅ JSON válido encontrado por regex de questions');
          return questionsMatch[0];
        } catch (e) {
          console.warn('⚠️ JSON do regex questions não é válido...');
        }
      }
      
      // Estratégia 3: Procurar por qualquer JSON
      const genericMatch = content.match(/\{[\s\S]*\}/);
      if (genericMatch) {
        debugLog.log('📋 JSON encontrado por regex genérico:', genericMatch[0].substring(0, 200) + '...');
        const cleanedJson = this.cleanJSONString(genericMatch[0]);
        try {
          JSON.parse(cleanedJson);
          debugLog.log('✅ JSON válido encontrado após limpeza');
          return cleanedJson;
        } catch (e) {
          console.warn('⚠️ JSON limpo ainda não é válido...');
        }
      }
      
      // Estratégia 4: Procurar por JSON em qualquer lugar do texto
      const allJsonMatches = content.match(/\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g);
      if (allJsonMatches) {
        debugLog.log('📋 Múltiplos JSONs encontrados:', allJsonMatches.length);
        for (let i = 0; i < allJsonMatches.length; i++) {
          const match = allJsonMatches[i];
          debugLog.log(`🔍 Testando JSON ${i + 1}:`, match.substring(0, 100) + '...');
          try {
            const parsed = JSON.parse(match);
            if (parsed.questions && Array.isArray(parsed.questions)) {
              debugLog.log('✅ JSON válido com questions encontrado!');
              return match;
            }
          } catch (e) {
            console.warn(`⚠️ JSON ${i + 1} não é válido`);
          }
        }
      }
      
      console.error('❌ Nenhuma estratégia funcionou para extrair JSON');
      return null;
    } catch (error) {
      console.error('❌ Erro ao extrair JSON:', error);
      return null;
    }
  }

  private cleanJSONString(jsonString: string): string {
    try {
      // Remover caracteres de controle e quebras de linha problemáticas
      let cleaned = jsonString
        .replace(/[\r\n\t]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      // Corrigir vírgulas duplas
      cleaned = cleaned.replace(/,,+/g, ',');
      
      // Corrigir vírgulas antes de chaves de fechamento
      cleaned = cleaned.replace(/,(\s*[}\]])/g, '$1');
      
      // Corrigir aspas não fechadas em strings
      cleaned = cleaned.replace(/"([^"]*?)(\s*[}\]])/g, '"$1"$2');
      
      // Corrigir vírgulas ausentes entre propriedades
      cleaned = cleaned.replace(/"\s*"([^"]*?)":/g, '", "$1":');
      
      // Corrigir vírgulas ausentes entre objetos
      cleaned = cleaned.replace(/}\s*{/g, '}, {');
      
      return cleaned;
    } catch (error) {
      console.error('Erro ao limpar JSON:', error);
      return jsonString;
    }
  }

  private generateFallbackQuestions(topic: string, count: number, difficulty: string): Question[] {
    debugLog.log('🔄 Gerando questões de fallback para:', topic);
    
    const questions: Question[] = [];
    const difficultyLevels = {
      easy: ['básico', 'simples', 'fundamental'],
      medium: ['intermediário', 'aplicação', 'análise'],
      hard: ['avançado', 'complexo', 'síntese']
    };
    
    const level = difficultyLevels[difficulty as keyof typeof difficultyLevels] || difficultyLevels.medium;
    
    for (let i = 0; i < count; i++) {
      questions.push({
        id: i + 1,
        question: `Questão ${i + 1} sobre ${topic} (nível ${level[0]}): Qual é a característica principal deste conceito?`,
        options: [
          "Opção A - Característica básica",
          "Opção B - Característica secundária", 
          "Opção C - Característica avançada",
          "Opção D - Característica complexa"
        ],
        correctAnswer: 0,
        difficulty: difficulty as 'easy' | 'medium' | 'hard',
        explanation: `Esta é uma questão de fallback sobre ${topic} no nível ${level[0]}.`
      });
    }
    
    debugLog.log('✅ Questões de fallback geradas:', questions.length);
    return questions;
  }
}

export const createOpenAIService = (apiKey: string) => new OpenAIService(apiKey);