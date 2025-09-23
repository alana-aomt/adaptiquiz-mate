interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  difficulty: 'easy' | 'medium' | 'hard';
  explanation: string;
}

export class GroqService {
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = 'llama-3.1-8b-instant') {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateQuestions(
    topic: string,
    count: number,
    difficulty: 'easy' | 'medium' | 'hard'
  ): Promise<Question[]> {
    const prompt = this.createPrompt(topic, count, difficulty);

    console.log('🔄 Gerando questões com GROQ para:', { topic, count, difficulty, model: this.model });
    console.log('🔑 API Key presente:', !!this.apiKey);

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'system',
              content: 'Você é um especialista em criar questões de múltipla escolha educacionais. Sempre responda em português e no formato JSON exato solicitado.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 2000,
        }),
      });

      console.log('📊 Status da resposta GROQ:', response.status);
      console.log('📊 Headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Erro na API GROQ:', errorText);
        throw new Error(`Erro na API GROQ: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Dados recebidos do GROQ:', data);

      const content = data.choices[0].message.content;
      console.log('📝 Conteúdo da resposta:', content);

      // Parse do JSON retornado
      const questionsData = JSON.parse(content);
      console.log('📋 Questões parseadas:', questionsData);

      return questionsData.questions.map((q: any, index: number) => ({
        id: index + 1,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        difficulty: q.difficulty,
        explanation: q.explanation
      }));

    } catch (error) {
      console.error('❌ Erro ao gerar questões com GROQ:', error);
      throw new Error(`Falha ao gerar questões com GROQ: ${error.message}`);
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
      "explanation": "Explicação detalhada de por que a resposta está correta."
    }
  ]
}

REGRAS:
- Todas as questões devem ser em português
- Cada questão deve ter exatamente 4 alternativas
- O campo "correctAnswer" deve ser o índice (0-3) da resposta correta
- A explicação deve ser clara e educativa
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
    // Contexto das respostas anteriores para melhor adaptação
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
}

export const createGroqService = (apiKey: string, model?: string) => new GroqService(apiKey, model);