import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerClose } from "@/components/ui/drawer";
import { Eye, X } from "lucide-react";

export const TestDrawer = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleDrawer = () => {
    console.log('TestDrawer: toggleDrawer chamado. Estado atual:', isOpen);
    setIsOpen(!isOpen);
    console.log('TestDrawer: Novo estado será:', !isOpen);
  };

  return (
    <div className="p-4 border rounded-lg">
      <h3 className="text-lg font-semibold mb-4">Teste de Drawer</h3>
      
      <div className="flex items-center gap-4 mb-4">
        <Button
          onClick={toggleDrawer}
          variant={isOpen ? "default" : "ghost"}
          size="sm"
          className="h-8 w-8 p-0"
        >
          {isOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </Button>
        <span className="text-sm">
          Estado: {isOpen ? "Drawer Aberto" : "Drawer Fechado"}
        </span>
      </div>

      <div className="text-sm text-muted-foreground">
        <p>Clique no botão para testar o drawer.</p>
        <p>Verifique o console para logs de debug.</p>
      </div>

      {/* Test Drawer */}
      <Drawer open={isOpen} onOpenChange={setIsOpen}>
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader>
            <div className="flex items-center justify-between">
              <div>
                <DrawerTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Teste de Drawer
                </DrawerTitle>
                <DrawerDescription>
                  Este é um teste do componente Drawer
                </DrawerDescription>
              </div>
              <DrawerClose asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <X className="h-4 w-4" />
                </Button>
              </DrawerClose>
            </div>
          </DrawerHeader>
          <div className="px-4 pb-4">
            <div className="space-y-4">
              <p>Conteúdo do drawer de teste.</p>
              <p>Se você está vendo isso, o drawer está funcionando!</p>
              <Button onClick={() => setIsOpen(false)}>
                Fechar Drawer
              </Button>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
};
