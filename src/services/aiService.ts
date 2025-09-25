import { OpenAIService } from './openai';
import { GroqService } from './groq';
import { debugLog } from '@/utils/debug';

export interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  difficulty: 'easy' | 'medium' | 'hard';
  explanation: string;
}

export type AIProvider = 'openai' | 'groq';

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  model?: string;
}

export class AIService {
  private service: OpenAIService | GroqService;
  private provider: AIProvider;
  private fallbackService?: OpenAIService | GroqService;

  constructor(config: AIConfig) {
    this.provider = config.provider;

    switch (config.provider) {
      case 'openai':
        this.service = new OpenAIService(config.apiKey);
        break;
      case 'groq':
        this.service = new GroqService(config.apiKey, config.model);
        break;
      default:
        throw new Error(`Provedor não suportado: ${config.provider}`);
    }

    // Criar serviço de fallback
    this.createFallbackService();
  }

  private createFallbackService() {
    const groqApiKey = import.meta.env.VITE_GROQ_API_KEY;
    const openaiApiKey = import.meta.env.VITE_OPENAI_API_KEY;
    const model = import.meta.env.VITE_MODEL || 'llama-3.1-8b-instant';

    const isGroqKeyValid = groqApiKey && groqApiKey !== 'sua_chave_groq_aqui' && groqApiKey.trim().length > 10;
    const isOpenAIKeyValid = openaiApiKey && openaiApiKey !== 'sua_chave_openai_aqui' && openaiApiKey.trim().length > 10;

    // Se o provedor principal for Groq, usar OpenAI como fallback
    if (this.provider === 'groq' && isOpenAIKeyValid) {
      this.fallbackService = new OpenAIService(openaiApiKey);
    }
    // Se o provedor principal for OpenAI, usar Groq como fallback
    else if (this.provider === 'openai' && isGroqKeyValid) {
      this.fallbackService = new GroqService(groqApiKey, model);
    }
  }

  async generateQuestions(
    topic: string,
    count: number,
    difficulty: 'easy' | 'medium' | 'hard'
  ): Promise<Question[]> {
    try {
      return await this.service.generateQuestions(topic, count, difficulty);
    } catch (error: any) {
      console.warn(`⚠️ Provedor principal (${this.provider}) falhou:`, error.message);
      
      if (this.fallbackService) {
        try {
          return await this.fallbackService.generateQuestions(topic, count, difficulty);
        } catch (fallbackError: any) {
          console.error(`❌ Fallback também falhou:`, fallbackError.message);
          throw new Error(`Ambos os provedores falharam. Principal: ${error.message}. Fallback: ${fallbackError.message}`);
        }
      } else {
        console.error('❌ Nenhum serviço de fallback disponível');
        throw error;
      }
    }
  }

  async generateAdaptiveQuestion(
    topic: string,
    difficulty: 'easy' | 'medium' | 'hard',
    previousAnswers: Array<{ correct: boolean; difficulty: string }>
  ): Promise<Question> {
    try {
      return await this.service.generateAdaptiveQuestion(topic, difficulty, previousAnswers);
    } catch (error: any) {
      console.warn(`⚠️ Provedor principal (${this.provider}) falhou no adaptive:`, error.message);
      
      if (this.fallbackService) {
        try {
          return await this.fallbackService.generateAdaptiveQuestion(topic, difficulty, previousAnswers);
        } catch (fallbackError: any) {
          console.error(`❌ Fallback também falhou no adaptive:`, fallbackError.message);
          throw new Error(`Ambos os provedores falharam no adaptive. Principal: ${error.message}. Fallback: ${fallbackError.message}`);
        }
      } else {
        console.error('❌ Nenhum serviço de fallback disponível para adaptive');
        throw error;
      }
    }
  }

  getProvider(): AIProvider {
    return this.provider;
  }
}

export const createAIService = (preferredProvider?: AIProvider): AIService => {
  const groqApiKey = import.meta.env.VITE_GROQ_API_KEY;
  const openaiApiKey = import.meta.env.VITE_OPENAI_API_KEY;
  const model = import.meta.env.VITE_MODEL || 'llama-3.1-8b-instant';

  // Verificar se as chaves são válidas (não são placeholders)
  const isGroqKeyValid = groqApiKey && groqApiKey !== 'sua_chave_groq_aqui' && groqApiKey.trim().length > 10;
  const isOpenAIKeyValid = openaiApiKey && openaiApiKey !== 'sua_chave_openai_aqui' &&
    (openaiApiKey.startsWith('sk-') || openaiApiKey.startsWith('sk-proj-')) &&
    openaiApiKey.trim().length > 20;

  // Se um provedor específico foi solicitado, tentar usá-lo
  if (preferredProvider) {
    if (preferredProvider === 'groq' && !isGroqKeyValid) {
      console.warn('⚠️ GROQ solicitado mas chave inválida. Usando OpenAI como fallback.');
      if (!isOpenAIKeyValid) {
        throw new Error('Nem GROQ nem OpenAI estão configurados adequadamente');
      }
      return new AIService({
        provider: 'openai',
        apiKey: openaiApiKey
      });
    }
    if (preferredProvider === 'openai' && !isOpenAIKeyValid) {
      console.warn('⚠️ OpenAI solicitado mas chave inválida. Usando GROQ como fallback.');
      if (!isGroqKeyValid) {
        throw new Error('Nem OpenAI nem GROQ estão configurados adequadamente');
      }
      return new AIService({
        provider: 'groq',
        apiKey: groqApiKey,
        model: model
      });
    }
    return createCustomAIService(preferredProvider);
  }

  // Caso contrário, usar a lógica padrão com prioridade para OpenAI
  if (isOpenAIKeyValid) {
    debugLog.log('🤖 Usando OpenAI como provedor de IA (padrão)');
    return new AIService({
      provider: 'openai',
      apiKey: openaiApiKey
    });
  } else if (isGroqKeyValid) {
    debugLog.log('🤖 Usando GROQ como provedor de IA (fallback)');
    return new AIService({
      provider: 'groq',
      apiKey: groqApiKey,
      model: model
    });
  } else {
    throw new Error('Nenhuma chave de API válida configurada. Configure VITE_GROQ_API_KEY ou VITE_OPENAI_API_KEY no arquivo .env');
  }
};

export const getAvailableProviders = (): AIProvider[] => {
  const providers: AIProvider[] = [];

  const groqApiKey = import.meta.env.VITE_GROQ_API_KEY;
  const openaiApiKey = import.meta.env.VITE_OPENAI_API_KEY;

  debugLog.log('🔍 Verificando chaves de API:');
  debugLog.log('  - GROQ Key:', groqApiKey ? `${groqApiKey.substring(0, 10)}... (${groqApiKey.length} chars)` : 'não definida');
  debugLog.log('  - OpenAI Key:', openaiApiKey ? `${openaiApiKey.substring(0, 10)}... (${openaiApiKey.length} chars)` : 'não definida');

  // Verificar se as chaves são válidas (não são placeholders)
  const isGroqKeyValid = groqApiKey && groqApiKey !== 'sua_chave_groq_aqui' && groqApiKey.trim().length > 10;
  const isOpenAIKeyValid = openaiApiKey && openaiApiKey !== 'sua_chave_openai_aqui' &&
    (openaiApiKey.startsWith('sk-') || openaiApiKey.startsWith('sk-proj-')) &&
    openaiApiKey.trim().length > 20;

  debugLog.log('✅ Validação das chaves:');
  debugLog.log('  - OpenAI válida:', isOpenAIKeyValid);
  debugLog.log('  - GROQ válida:', isGroqKeyValid);

  // Adicionar OpenAI primeiro (padrão)
  if (isOpenAIKeyValid) {
    providers.push('openai');
    debugLog.log('✅ OpenAI adicionado aos provedores disponíveis (padrão)');
  }

  if (isGroqKeyValid) {
    providers.push('groq');
    debugLog.log('✅ GROQ adicionado aos provedores disponíveis');
  }

  debugLog.log('📋 Provedores disponíveis:', providers);
  return providers;
};

export const createCustomAIService = (provider: AIProvider): AIService => {
  const groqApiKey = import.meta.env.VITE_GROQ_API_KEY;
  const openaiApiKey = import.meta.env.VITE_OPENAI_API_KEY;
  const model = import.meta.env.VITE_MODEL || 'llama-3.1-8b-instant';

  // Verificar se as chaves são válidas (não são placeholders)
  const isGroqKeyValid = groqApiKey && groqApiKey !== 'sua_chave_groq_aqui' && groqApiKey.trim().length > 10;
  const isOpenAIKeyValid = openaiApiKey && openaiApiKey !== 'sua_chave_openai_aqui' &&
    (openaiApiKey.startsWith('sk-') || openaiApiKey.startsWith('sk-proj-')) &&
    openaiApiKey.trim().length > 20;

  switch (provider) {
    case 'groq':
      if (!isGroqKeyValid) {
        throw new Error('VITE_GROQ_API_KEY não configurada ou inválida');
      }
      return new AIService({
        provider: 'groq',
        apiKey: groqApiKey,
        model: model
      });
    case 'openai':
      if (!isOpenAIKeyValid) {
        throw new Error('VITE_OPENAI_API_KEY não configurada ou inválida');
      }
      return new AIService({
        provider: 'openai',
        apiKey: openaiApiKey
      });
    default:
      throw new Error(`Provedor não suportado: ${provider}`);
  }
};