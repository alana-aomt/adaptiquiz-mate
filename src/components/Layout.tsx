import { useState, useEffect } from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LogoutButton } from "@/components/LogoutButton";
import { UserAvatar } from "@/components/ui/user-avatar";
import { ConnectivityBanner } from "@/components/ConnectivityBanner";
import { SupabaseService } from "@/services/supabase";
import {
  Users,
  BookOpen,
  PlayCircle,
  History,
  Database,
  UserCheck,
  Menu,
  X,
  Home
} from "lucide-react";

interface LayoutProps {
  user: any;
  onLogout: () => void;
}

export const Layout = ({ user, onLogout }: LayoutProps) => {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [userRole, setUserRole] = useState<string>('student');

  useEffect(() => {
    const getUserRole = async () => {
      const currentUser = await SupabaseService.getCurrentUser();
      if (currentUser) {
        setUserRole(currentUser.user_metadata?.role || 'student');
      }
    };
    getUserRole();
  }, []);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  const isTeacher = userRole === 'teacher';

  const navigationItems = [
    {
      path: '/app/dashboard',
      icon: Home,
      label: 'Dashboard',
      visible: true
    },
    {
      path: '/app/minhas-turmas',
      icon: Users,
      label: 'Minhas Turmas',
      visible: true
    },
    {
      path: '/app/quizzes',
      icon: PlayCircle,
      label: 'Quizzes',
      visible: true
    },
    {
      path: '/app/sessoes',
      icon: History,
      label: 'Sessões',
      visible: true
    },
    {
      path: '/app/banco-de-questoes',
      icon: Database,
      label: 'Banco de Questões',
      visible: isTeacher
    },
    {
      path: '/app/usuarios',
      icon: UserCheck,
      label: 'Usuários',
      visible: isTeacher
    }
  ];

  const visibleItems = navigationItems.filter(item => item.visible);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Connectivity Banner */}
      <ConnectivityBanner />
      
      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Desktop layout wrapper */}
      <div className="lg:flex lg:h-screen">
        {/* Sidebar */}
        <div className={`
          fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:relative lg:translate-x-0 lg:flex lg:flex-col lg:w-64
        `}>
          {/* Mobile close button */}
          <div className="lg:hidden absolute top-4 right-4 z-10">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsSidebarOpen(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="p-6 border-b bg-white">
              <div className="flex items-center space-x-3">
                <UserAvatar
                  name={user?.user_metadata?.name || user?.email || 'Usuário'}
                  size="md"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {user?.user_metadata?.name || user?.email}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">
                    {isTeacher ? 'Professor' : 'Aluno'}
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`
                      flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-200
                      ${isActive
                        ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }
                    `}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    <span className="font-medium truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Footer */}
            <div className="p-4 border-t bg-white">
              <LogoutButton onLogout={onLogout} />
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col min-h-screen lg:min-h-0">
          {/* Mobile header */}
          <div className="lg:hidden bg-white border-b border-gray-200 p-4 flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsSidebarOpen(true)}
              className="flex items-center space-x-2"
            >
              <Menu className="h-4 w-4" />
              <span>Menu</span>
            </Button>

            <div className="flex items-center space-x-2">
              <UserAvatar
                name={user?.user_metadata?.name || user?.email || 'Usuário'}
                size="sm"
              />
              <span className="text-sm font-medium text-gray-900">
                {user?.user_metadata?.name || user?.email}
              </span>
            </div>
          </div>

          {/* Page content */}
          <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
            <div className="max-w-7xl mx-auto">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};