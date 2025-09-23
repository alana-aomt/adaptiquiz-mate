import { OpenAIService } from './openai';
import { GroqService } from './groq';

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
  }

  async generateQuestions(
    topic: string,
    count: number,
    difficulty: 'easy' | 'medium' | 'hard'
  ): Promise<Question[]> {
    return this.service.generateQuestions(topic, count, difficulty);
  }

  async generateAdaptiveQuestion(
    topic: string,
    difficulty: 'easy' | 'medium' | 'hard',
    previousAnswers: Array<{ correct: boolean; difficulty: string }>
  ): Promise<Question> {
    return this.service.generateAdaptiveQuestion(topic, difficulty, previousAnswers);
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
  const isOpenAIKeyValid = openaiApiKey && openaiApiKey.startsWith('sk-') && openaiApiKey.length > 20;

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

  // Caso contrário, usar a lógica padrão com prioridade para chaves válidas
  if (isGroqKeyValid) {
    console.log('🤖 Usando GROQ como provedor de IA (padrão)');
    return new AIService({
      provider: 'groq',
      apiKey: groqApiKey,
      model: model
    });
  } else if (isOpenAIKeyValid) {
    console.log('🤖 Usando OpenAI como provedor de IA (padrão)');
    return new AIService({
      provider: 'openai',
      apiKey: openaiApiKey
    });
  } else {
    throw new Error('Nenhuma chave de API válida configurada. Configure VITE_GROQ_API_KEY ou VITE_OPENAI_API_KEY no arquivo .env');
  }
};

export const getAvailableProviders = (): AIProvider[] => {
  const providers: AIProvider[] = [];

  const groqApiKey = import.meta.env.VITE_GROQ_API_KEY;
  const openaiApiKey = import.meta.env.VITE_OPENAI_API_KEY;

  // Verificar se as chaves são válidas (não são placeholders)
  const isGroqKeyValid = groqApiKey && groqApiKey !== 'sua_chave_groq_aqui' && groqApiKey.trim().length > 10;
  const isOpenAIKeyValid = openaiApiKey && openaiApiKey.startsWith('sk-') && openaiApiKey.length > 20;

  if (isGroqKeyValid) {
    providers.push('groq');
  }

  if (isOpenAIKeyValid) {
    providers.push('openai');
  }

  return providers;
};

export const createCustomAIService = (provider: AIProvider): AIService => {
  const groqApiKey = import.meta.env.VITE_GROQ_API_KEY;
  const openaiApiKey = import.meta.env.VITE_OPENAI_API_KEY;
  const model = import.meta.env.VITE_MODEL || 'llama-3.1-8b-instant';

  // Verificar se as chaves são válidas (não são placeholders)
  const isGroqKeyValid = groqApiKey && groqApiKey !== 'sua_chave_groq_aqui' && groqApiKey.trim().length > 10;
  const isOpenAIKeyValid = openaiApiKey && openaiApiKey.startsWith('sk-') && openaiApiKey.length > 20;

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