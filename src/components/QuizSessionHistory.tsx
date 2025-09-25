import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StudentSession } from "@/services/supabase";
import {
  Calendar,
  Clock,
  Target,
  TrendingUp,
  ExternalLink
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Link } from "react-router-dom";

interface QuizSessionHistoryProps {
  sessions: StudentSession[];
  loading?: boolean;
  onViewAllSessions?: () => void;
}

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty?.toLowerCase()) {
    case 'easy':
    case 'fácil':
    case 'iniciante':
      return "bg-green-100 text-green-800 border-green-200";
    case 'medium':
    case 'médio':
    case 'intermediário':
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case 'hard':
    case 'difícil':
    case 'avançado':
      return "bg-red-100 text-red-800 border-red-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

const getScoreColor = (score: number) => {
  if (score >= 80) return "bg-green-100 text-green-800";
  if (score >= 60) return "bg-yellow-100 text-yellow-800";
  return "bg-red-100 text-red-800";
};

export const QuizSessionHistory: React.FC<QuizSessionHistoryProps> = ({
  sessions,
  loading = false,
  onViewAllSessions
}) => {
  if (loading) {
    return (
      <div className="space-y-3">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className="text-center py-6">
        <TrendingUp className="h-8 w-8 mx-auto mb-2 text-gray-400" />
        <p className="text-sm text-gray-500 mb-2">Nenhuma tentativa ainda</p>
        <p className="text-xs text-gray-400">Suas tentativas aparecerão aqui</p>
      </div>
    );
  }

  // Mostrar apenas as 3 tentativas mais recentes
  const recentSessions = sessions.slice(0, 3);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-medium text-gray-700">Minhas Tentativas</h4>
        <Badge variant="secondary" className="text-xs">
          {sessions.length} tentativa{sessions.length !== 1 ? 's' : ''}
        </Badge>
      </div>

      <div className="space-y-2">
        {recentSessions.map((session) => (
          <div
            key={session.id}
            className="p-3 bg-gray-50 rounded-lg border border-gray-100 hover:bg-gray-100 transition-colors"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-3 w-3 text-gray-500" />
                <span className="text-xs text-gray-600">
                  {(() => {
                    const dateToUse = session.completed_at || session.created_at;
                    if (!dateToUse) return 'Data não disponível';
                    
                    const date = new Date(dateToUse);
                    if (isNaN(date.getTime())) return 'Data inválida';
                    
                    return format(date, 'dd/MM/yyyy HH:mm', { locale: ptBR });
                  })()}
                </span>
              </div>
              <div className={`px-2 py-1 rounded text-xs font-medium ${getScoreColor(session.score)}`}>
                {session.score}%
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs text-gray-600">
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>
                  {(() => {
                    const timeInSeconds = Math.round((session.time_taken || 0) / 1000);
                    const minutes = Math.floor(timeInSeconds / 60);
                    const seconds = timeInSeconds % 60;
                    
                    if (minutes > 0) {
                      return `${minutes}:${seconds.toString().padStart(2, '0')} min`;
                    } else {
                      return `${seconds}s`;
                    }
                  })()}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Target className="h-3 w-3" />
                <span>{session.correct_answers}/{session.total_questions}</span>
              </div>
              <div className="flex items-center gap-1">
                <Badge 
                  className={`${getDifficultyColor(session.proficiency_level)} text-xs px-1 py-0`}
                  variant="outline"
                >
                  {session.proficiency_level}
                </Badge>
              </div>
            </div>
          </div>
        ))}
      </div>

      {sessions.length > 3 && (
        <div className="pt-2 border-t border-gray-200">
          <Link to="/app/sessoes">
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-xs h-8"
              onClick={onViewAllSessions}
            >
              <ExternalLink className="h-3 w-3 mr-1" />
              Ver todas as {sessions.length} tentativas
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
};
