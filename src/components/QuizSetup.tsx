import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Brain, Settings, Sparkles, User, BarChart3 } from "lucide-react";
import { Link } from "react-router-dom";
import { ModelSelector } from "./ModelSelector";
import { type AIProvider } from "@/services/aiService";

interface QuizSetupProps {
  onStartQuiz: (config: {
    topic: string;
    questionCount: number;
    difficulty: string;
    studentName: string;
    studentId: string;
    aiProvider?: AIProvider;
    questionSource: 'generate' | 'bank';
  }) => void;
}

export const QuizSetup = ({ onStartQuiz }: QuizSetupProps) => {
  const [topic, setTopic] = useState("");
  const [questionCount, setQuestionCount] = useState(10);
  const [difficulty, setDifficulty] = useState("medium");
  const [studentName, setStudentName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [selectedProvider, setSelectedProvider] = useState<AIProvider | undefined>();
  const [questionSource, setQuestionSource] = useState<'generate' | 'bank'>('generate');

  const handleStart = () => {
    if (!topic.trim() || !studentName.trim()) {
      return;
    }
    
    onStartQuiz({
      topic: topic.trim(),
      questionCount,
      difficulty,
      studentName: studentName.trim(),
      studentId: studentId.trim() || `student_${Date.now()}`,
      aiProvider: selectedProvider,
      questionSource,
    });
  };

  const isValidForm = topic.trim() && studentName.trim();

  return (
    <div className="min-h-screen bg-gradient-primary flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center text-white">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-white/20 rounded-full backdrop-blur-sm">
              <Brain className="h-12 w-12" />
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-2">Quiz Adaptativo</h1>
          <p className="text-white/80">Sistema inteligente que se adapta ao seu conhecimento</p>
          
          {/* Dashboard Link */}
          <div className="mt-4">
            <Link to="/dashboard">
              <Button variant="outline" size="sm" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                <BarChart3 className="h-4 w-4 mr-2" />
                Dashboard do Professor
              </Button>
            </Link>
          </div>
        </div>

        {/* Setup Card */}
        <Card className="p-6 shadow-elegant backdrop-blur-sm bg-white/95">
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-primary mb-4">
              <Settings className="h-5 w-5" />
              <h2 className="text-xl font-semibold">Configurações</h2>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="studentName">Nome do Aluno</Label>
                <Input
                  id="studentName"
                  placeholder="Ex: João Silva"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="studentId">ID do Aluno (opcional)</Label>
                <Input
                  id="studentId"
                  placeholder="Ex: 2024001"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="topic">Assunto do Quiz</Label>
                <Textarea
                  id="topic"
                  placeholder="Ex: História do Brasil, Matemática básica, JavaScript..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="min-h-[80px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="questions">Nº de Questões</Label>
                  <Select value={questionCount.toString()} onValueChange={(value) => setQuestionCount(parseInt(value))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5 questões</SelectItem>
                      <SelectItem value="10">10 questões</SelectItem>
                      <SelectItem value="15">15 questões</SelectItem>
                      <SelectItem value="20">20 questões</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="difficulty">Dificuldade Inicial</Label>
                  <Select value={difficulty} onValueChange={setDifficulty}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Fácil</SelectItem>
                      <SelectItem value="medium">Médio</SelectItem>
                      <SelectItem value="hard">Difícil</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Model Selector */}
              <ModelSelector
                selectedProvider={selectedProvider}
                onProviderChange={setSelectedProvider}
              />

              {/* Question Source Selector */}
              <div className="space-y-2">
                <Label htmlFor="questionSource">Fonte das Questões</Label>
                <Select value={questionSource} onValueChange={(value: 'generate' | 'bank') => setQuestionSource(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="generate">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-blue-500" />
                        <span>Gerar novas questões (IA)</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="bank">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="h-4 w-4 text-green-500" />
                        <span>Usar banco de questões</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                  {questionSource === 'generate' 
                    ? 'O sistema gerará questões personalizadas usando inteligência artificial'
                    : 'O sistema utilizará questões já existentes no banco de dados'
                  }
                </p>
              </div>

            </div>

            <Button 
              onClick={handleStart}
              disabled={!isValidForm}
              className="w-full bg-gradient-primary border-0 text-white shadow-elegant hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:hover:scale-100"
              size="lg"
            >
              <Sparkles className="mr-2 h-5 w-5" />
              Começar Quiz Adaptativo
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};