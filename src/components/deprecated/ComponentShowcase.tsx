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
              value={156}
              description="No banco de questões"
              icon={Brain}
              trend={{ value: 12, label: "este mês", isPositive: true }}
            >
              <MiniBarChart
                data={[
                  { label: "Fácil", value: 45, color: "bg-green-500" },
                  { label: "Médio", value: 67, color: "bg-yellow-500" },
                  { label: "Difícil", value: 44, color: "bg-red-500" }
                ]}
              />
            </MetricCard>

            <MetricCard
              title="Sessões Ativas"
              value={24}
              description="Estudantes online"
              icon={Activity}
              trend={{ value: 8, label: "vs. ontem", isPositive: true }}
            >
              <MiniLineChart data={[65, 70, 68, 75, 72, 78, 80]} />
            </MetricCard>

            <MetricCard
              title="Taxa de Sucesso"
              value="78%"
              description="Média geral"
              icon={Trophy}
              trend={{ value: 5, label: "este mês", isPositive: true }}
            />

            <MetricCard
              title="Tempo Médio"
              value="12min"
              description="Por quiz"
              icon={Clock}
              trend={{ value: 2, label: "vs. semana passada", isPositive: false }}
            />
          </div>
        </section>

        {/* Progress Rings */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Progress Rings</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="p-6 text-center">
              <h3 className="text-lg font-medium mb-4">Progress Ring Simples</h3>
              <ProgressRing
                value={75}
                size="lg"
                color="primary"
              />
            </Card>

            <Card className="p-6 text-center">
              <h3 className="text-lg font-medium mb-4">Multi-segmentos</h3>
              <MultiProgressRing
                segments={[
                  { value: 45, color: 'success' },
                  { value: 25, color: 'warning' },
                  { value: 15, color: 'danger' }
                ]}
                size="lg"
              />
            </Card>

            <Card className="p-6 text-center">
              <h3 className="text-lg font-medium mb-4">Com Gradiente</h3>
              <GradientProgressRing
                value={85}
                size="lg"
                gradientFrom="#3B82F6"
                gradientTo="#8B5CF6"
              />
            </Card>

            <Card className="p-6 text-center">
              <h3 className="text-lg font-medium mb-4">Tamanhos Diversos</h3>
              <div className="flex items-center justify-center gap-4">
                <ProgressRing value={75} size="sm" color="success" />
                <ProgressRing value={75} size="md" color="warning" />
                <ProgressRing value={75} size="lg" color="danger" />
              </div>
            </Card>
          </div>
        </section>

        {/* User Avatars */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">User Avatars</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6">
              <h3 className="text-lg font-medium mb-4">Avatares Individuais</h3>
              <div className="flex items-center gap-4">
                {mockUsers.map((user, index) => (
                  <UserAvatar
                    key={index}
                    name={user.name}
                    email={user.email}
                    role={user.role}
                    status={user.status}
                    size="lg"
                    showRole={true}
                    showStatus={true}
                  />
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-medium mb-4">Grupo de Avatares</h3>
              <UserAvatarGroup
                users={mockUsers}
                maxVisible={3}
                size="md"
              />
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-medium mb-4">Tamanhos Diversos</h3>
              <div className="flex items-center gap-4">
                <UserAvatar name="João" size="sm" />
                <UserAvatar name="Maria" size="md" />
                <UserAvatar name="Pedro" size="lg" />
                <UserAvatar name="Ana" size="xl" />
              </div>
            </Card>
          </div>
        </section>

        {/* Status Badges */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Status Badges</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6">
              <h3 className="text-lg font-medium mb-4">Badges Gerais</h3>
              <div className="flex flex-wrap gap-2">
                <StatusBadge variant="success" text="Sucesso" />
                <StatusBadge variant="warning" text="Atenção" />
                <StatusBadge variant="danger" text="Erro" />
                <StatusBadge variant="info" text="Informação" />
                <StatusBadge variant="active" text="Ativo" pulse />
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-medium mb-4">Dificuldade</h3>
              <div className="flex flex-wrap gap-2">
                <DifficultyBadge difficulty="easy" />
                <DifficultyBadge difficulty="medium" />
                <DifficultyBadge difficulty="hard" />
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-medium mb-4">Status de Sessão</h3>
              <div className="flex flex-wrap gap-2">
                <SessionStatusBadge status="completed" />
                <SessionStatusBadge status="in-progress" pulse />
                <SessionStatusBadge status="abandoned" />
                <SessionStatusBadge status="not-started" />
              </div>
            </Card>
          </div>
        </section>

        {/* Search Components */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Componentes de Busca</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="text-lg font-medium mb-4">Busca Avançada</h3>
              <SearchBar
                placeholder="Buscar alunos..."
                value={searchValue}
                onValueChange={setSearchValue}
                filterGroups={filterGroups}
                selectedFilters={selectedFilters}
                onFiltersChange={setSelectedFilters}
              />
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-medium mb-4">Busca Rápida</h3>
              <QuickSearch
                placeholder="Busca simples..."
                value={searchValue}
                onValueChange={setSearchValue}
              />
            </Card>
          </div>
        </section>

        {/* Timeline */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Timeline de Sessões</h2>
          <Card className="p-6">
            <Timeline>
              {mockSessions.map((session) => (
                <TimelineItem
                  key={session.id}
                  title={session.title}
                  description="Quiz completo com feedback detalhado"
                  timestamp={session.timestamp}
                  user={session.user}
                  status={session.status}
                  score={session.score}
                  maxScore={session.maxScore}
                  duration="12min"
                  metadata={{
                    "Dificuldade": "Médio",
                    "Questões": "10"
                  }}
                />
              ))}
            </Timeline>
          </Card>
        </section>

        {/* Action Buttons */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Ações Rápidas</h2>
          <Card className="p-6">
            <div className="flex flex-wrap gap-4">
              <Button className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                Gradiente Azul-Roxo
              </Button>
              <Button className="bg-gradient-to-r from-green-500 to-blue-500 text-white">
                Gradiente Verde-Azul
              </Button>
              <Button variant="outline" className="hover:bg-primary/5">
                Outline Hover
              </Button>
            </div>
          </Card>
        </section>

      </div>
    </div>
  );
};