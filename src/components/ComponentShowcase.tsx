import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { MetricCard, MiniBarChart, MiniLineChart } from '@/components/ui/metric-card';
import { UserAvatar, UserAvatarGroup } from '@/components/ui/user-avatar';
import { ProgressRing, MultiProgressRing, GradientProgressRing } from '@/components/ui/progress-ring';
import { StatusBadge, DifficultyBadge, QuizStatusBadge, SessionStatusBadge, RoleBadge } from '@/components/ui/status-badge';
import { SearchBar, QuickSearch } from '@/components/ui/search-bar';
import { Timeline, TimelineItem, CompactTimelineItem } from '@/components/ui/timeline-item';
import { Brain, Users, BookOpen, Target, Trophy, Activity, Clock, Star, ArrowLeft } from 'lucide-react';

export const ComponentShowcase = () => {
  const [searchValue, setSearchValue] = useState("");
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({});

  const mockUsers = [
    { name: "João Silva", email: "joao@email.com", role: 'student' as const, status: 'online' as const },
    { name: "Maria Santos", email: "maria@email.com", role: 'teacher' as const, status: 'away' as const },
    { name: "Admin User", email: "admin@email.com", role: 'admin' as const, status: 'online' as const },
  ];

  const filterGroups = [
    {
      id: 'status',
      label: 'Status',
      options: [
        { id: 'active', label: 'Ativo', value: 'active' },
        { id: 'inactive', label: 'Inativo', value: 'inactive' }
      ],
      multiSelect: true
    },
    {
      id: 'difficulty',
      label: 'Dificuldade',
      options: [
        { id: 'easy', label: 'Fácil', value: 'easy', color: 'green' },
        { id: 'medium', label: 'Médio', value: 'medium', color: 'yellow' },
        { id: 'hard', label: 'Difícil', value: 'hard', color: 'red' }
      ],
      multiSelect: true
    }
  ];

  const mockSessions = [
    {
      id: '1',
      title: 'Quiz de Matemática',
      timestamp: new Date().toISOString(),
      score: 85,
      maxScore: 100,
      status: 'completed' as const,
      user: mockUsers[0]
    },
    {
      id: '2',
      title: 'Quiz de Ciências',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      score: 72,
      maxScore: 100,
      status: 'completed' as const,
      user: mockUsers[0]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header com navegação */}
        <Card className="p-6 bg-white/80 backdrop-blur-sm border-0 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" asChild>
                <Link to="/">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Voltar ao Dashboard
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Showcase de Componentes
                </h1>
                <p className="text-muted-foreground mt-1">
                  Demonstração de todos os componentes de UI avançados
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Metric Cards */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">MetricCards</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <MetricCard
              title="Total de Questões"
              value={150}
              description="No banco de questões"
              icon={Brain}
              trend={{ value: 12, label: "este mês", isPositive: true }}
            >
              <MiniBarChart
                data={[
                  { label: "Fácil", value: 60, color: "bg-green-500" },
                  { label: "Médio", value: 70, color: "bg-yellow-500" },
                  { label: "Difícil", value: 20, color: "bg-red-500" }
                ]}
              />
            </MetricCard>

            <MetricCard
              title="Sessões Totais"
              value={89}
              description="Quizzes realizados"
              icon={Activity}
              trend={{ value: 8, label: "esta semana", isPositive: true }}
            >
              <MiniLineChart
                data={[65, 70, 68, 75, 72, 78, 80]}
                color="bg-blue-500"
              />
            </MetricCard>

            <MetricCard
              title="Alunos Únicos"
              value={24}
              description="Participantes ativos"
              icon={Users}
              trend={{ value: 5, label: "novos alunos", isPositive: true }}
            />

            <MetricCard
              title="Pontuação Média"
              value="78.5%"
              description="Performance geral"
              icon={Target}
              trend={{ value: 3, label: "pontos acima", isPositive: true }}
            />
          </div>
        </section>

        {/* User Avatars */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">UserAvatars</h2>
          <Card className="p-6">
            <div className="flex flex-wrap gap-4 items-center">
              <UserAvatar
                name="João Silva"
                email="joao@email.com"
                status="online"
                role="student"
                size="md"
                showStatus={true}
                showRole={true}
              />
              <UserAvatar
                name="Maria Santos"
                email="maria@email.com"
                status="away"
                role="teacher"
                size="lg"
                showStatus={true}
                showRole={true}
              />
              <UserAvatar
                name="Admin User"
                email="admin@email.com"
                status="online"
                role="admin"
                size="xl"
                showStatus={true}
                showRole={true}
              />
            </div>
            
            <div className="mt-6">
              <h3 className="text-lg font-medium mb-3">UserAvatarGroup</h3>
              <UserAvatarGroup
                users={mockUsers}
                maxVisible={3}
                size="md"
                showTooltip={true}
              />
            </div>
          </Card>
        </section>

        {/* Progress Rings */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">ProgressRings</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6">
              <h3 className="text-lg font-medium mb-4">Progress Ring Simples</h3>
              <div className="flex justify-center">
                <ProgressRing
                  value={75}
                  max={100}
                  size="lg"
                  color="success"
                  label="75%"
                />
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-medium mb-4">Multi Progress Ring</h3>
              <div className="flex justify-center">
                <MultiProgressRing
                  segments={[
                    { value: 40, color: 'success', label: 'Fácil' },
                    { value: 35, color: 'warning', label: 'Médio' },
                    { value: 25, color: 'danger', label: 'Difícil' }
                  ]}
                  max={100}
                  size="lg"
                  showLabels={true}
                />
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-medium mb-4">Gradient Progress Ring</h3>
              <div className="flex justify-center">
                <GradientProgressRing
                  value={85}
                  max={100}
                  size="lg"
                  gradientFrom="#3B82F6"
                  gradientTo="#8B5CF6"
                  label="85%"
                />
              </div>
            </Card>
          </div>
        </section>

        {/* Status Badges */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">StatusBadges</h2>
          <Card className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <h3 className="text-lg font-medium mb-3">Badges Básicos</h3>
                <div className="space-y-2">
                  <StatusBadge variant="success" text="Sucesso" />
                  <StatusBadge variant="warning" text="Atenção" />
                  <StatusBadge variant="danger" text="Erro" />
                  <StatusBadge variant="info" text="Informação" />
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium mb-3">Difficulty Badges</h3>
                <div className="space-y-2">
                  <DifficultyBadge difficulty="easy" />
                  <DifficultyBadge difficulty="medium" />
                  <DifficultyBadge difficulty="hard" />
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium mb-3">Quiz Status Badges</h3>
                <div className="space-y-2">
                  <QuizStatusBadge status="active" />
                  <QuizStatusBadge status="draft" />
                  <QuizStatusBadge status="archived" />
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium mb-3">Session Status Badges</h3>
                <div className="space-y-2">
                  <SessionStatusBadge status="completed" />
                  <SessionStatusBadge status="in-progress" />
                  <SessionStatusBadge status="abandoned" />
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium mb-3">Role Badges</h3>
                <div className="space-y-2">
                  <RoleBadge role="student" />
                  <RoleBadge role="teacher" />
                  <RoleBadge role="admin" />
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* Search Bar */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">SearchBar</h2>
          <Card className="p-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-medium mb-3">SearchBar Completa</h3>
                <SearchBar
                  placeholder="Buscar por aluno ou tópico..."
                  value={searchValue}
                  onValueChange={setSearchValue}
                  filterGroups={filterGroups}
                  selectedFilters={selectedFilters}
                  onFiltersChange={setSelectedFilters}
                  size="md"
                />
              </div>

              <div>
                <h3 className="text-lg font-medium mb-3">QuickSearch</h3>
                <QuickSearch
                  placeholder="Busca rápida..."
                  value={searchValue}
                  onValueChange={setSearchValue}
                />
              </div>
            </div>
          </Card>
        </section>

        {/* Timeline */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Timeline</h2>
          <Card className="p-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-medium mb-3">Timeline Completa</h3>
                <Timeline>
                  {mockSessions.map((session, index) => (
                    <TimelineItem
                      key={session.id}
                      title={session.title}
                      description={`${session.score}% de aproveitamento`}
                      timestamp={session.timestamp}
                      user={session.user}
                      status={session.status}
                      score={session.score}
                      maxScore={session.maxScore}
                      onClick={() => console.log('Session clicked:', session.id)}
                    />
                  ))}
                </Timeline>
              </div>

              <div>
                <h3 className="text-lg font-medium mb-3">Timeline Compacta</h3>
                <div className="space-y-2">
                  {mockSessions.map((session) => (
                    <CompactTimelineItem
                      key={session.id}
                      title={session.title}
                      timestamp={session.timestamp}
                      status={session.status}
                      score={session.score}
                      maxScore={session.maxScore}
                    />
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* Exemplos de Uso */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Exemplos de Uso</h2>
          <Card className="p-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Dashboard Card Completo</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <MetricCard
                  title="Performance do Aluno"
                  value="85%"
                  description="Última avaliação"
                  icon={Trophy}
                  trend={{ value: 5, label: "pontos acima", isPositive: true }}
                  className="hover:shadow-lg transition-shadow"
                >
                  <ProgressRing
                    value={85}
                    max={100}
                    size="md"
                    color="success"
                    label="85%"
                  />
                </MetricCard>

                <MetricCard
                  title="Tempo de Estudo"
                  value="2.5h"
                  description="Hoje"
                  icon={Clock}
                  trend={{ value: 30, label: "min a mais", isPositive: true }}
                  className="hover:shadow-lg transition-shadow"
                >
                  <MiniLineChart
                    data={[1.5, 2.0, 1.8, 2.2, 2.5]}
                    color="bg-blue-500"
                  />
                </MetricCard>
              </div>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
};
