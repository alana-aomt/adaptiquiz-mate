import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useUserManagement } from "@/hooks/useUserManagement";
import { 
  Users, 
  UserPlus, 
  Shield, 
  GraduationCap, 
  Search,
  Mail,
  Calendar,
  CheckCircle,
  AlertCircle
} from "lucide-react";

interface UserManagementProps {
  currentUser: any;
}

export const UserManagement = React.memo(({ currentUser }: UserManagementProps) => {
  const { users, loading, hasLoaded, loadUsers, promoteToTeacher } = useUserManagement();
  const [searchTerm, setSearchTerm] = useState("");
  const [promotingUser, setPromotingUser] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!hasLoaded) {
      loadUsers();
    }
  }, [hasLoaded, loadUsers]);


  const handlePromoteToTeacher = async (userId: string, userName: string) => {
    setPromotingUser(userId);
    try {
      const success = await promoteToTeacher(userId);
      if (success) {
        toast({
          title: "Sucesso!",
          description: `${userName} foi promovido a professor.`
        });
      } else {
        toast({
          title: "Erro",
          description: "Erro ao promover usuário.",
          variant: "destructive"
        });
      }
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message || "Erro ao promover usuário.",
        variant: "destructive"
      });
    } finally {
      setPromotingUser(null);
    }
  };

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const students = filteredUsers.filter(user => user.role === 'student');
  const teachers = filteredUsers.filter(user => user.role === 'teacher');

  if (loading) {
    return (
      <Card className="p-6 shadow-card">
        <div className="text-center">
          <Users className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-lg">Carregando usuários...</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Gerenciamento de Usuários</h2>
              <p className="text-muted-foreground">
                Promova alunos para professores
              </p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="space-y-2">
          <Label htmlFor="search">Buscar usuários</Label>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Buscar por nome ou email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </Card>

      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-6 shadow-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <GraduationCap className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total de Alunos</p>
              <p className="text-2xl font-bold">{students.length}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6 shadow-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Shield className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total de Professores</p>
              <p className="text-2xl font-bold">{teachers.length}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Students List */}
      <Card className="p-6 shadow-card">
        <div className="flex items-center gap-2 mb-4">
          <GraduationCap className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold">Alunos</h3>
          <Badge variant="outline">{students.length}</Badge>
        </div>

        {students.length === 0 ? (
          <div className="text-center py-8">
            <GraduationCap className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">Nenhum aluno encontrado.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {students.map((user) => (
              <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <GraduationCap className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">{user.name}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="h-3 w-3" />
                      {user.email}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      Cadastrado em: {new Date(user.created_at).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                </div>
                
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      <UserPlus className="h-4 w-4" />
                      Promover
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Promover para Professor</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
                        <GraduationCap className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-yellow-800">
                            Confirmação necessária
                          </p>
                          <p className="text-sm text-yellow-700">
                            Esta ação dará acesso completo às funcionalidades de professor, 
                            incluindo criação de turmas e quizzes.
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex gap-3">
                        <Button
                          onClick={() => handlePromoteToTeacher(user.id, user.name)}
                          disabled={promotingUser === user.id}
                          className="flex-1 bg-gradient-primary border-0 text-white"
                        >
                          {promotingUser === user.id ? (
                            "Promovendo..."
                          ) : (
                            <>
                              <Shield className="h-4 w-4 mr-2" />
                              Confirmar Promoção
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Teachers List */}
      <Card className="p-6 shadow-card">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold">Professores</h3>
          <Badge variant="outline">{teachers.length}</Badge>
        </div>

        {teachers.length === 0 ? (
          <div className="text-center py-8">
            <Shield className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">Nenhum professor encontrado.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {teachers.map((user) => (
              <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Shield className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium">{user.name}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="h-3 w-3" />
                      {user.email}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      Cadastrado em: {new Date(user.created_at).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Badge className="bg-green-100 text-green-800">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Professor
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
});

UserManagement.displayName = 'UserManagement';
