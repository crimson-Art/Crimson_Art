import React, { useState } from 'react';
import { Image as ImageIcon, Loader2, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { uploadFile, updateSetting } from '@/api/settingsApi';
import { useSettings } from '@/contexts/SettingsContext';

const AdminBackgroundManager = ({ settingKey, defaultLabel = "Changer le fond" }) => {
  const { refreshSettings } = useSettings();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      const path = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.]/g, '')}`;
      const { data, error } = await uploadFile('admin-backgrounds', path, file);
      if (error) throw error;

      const { error: settingError } = await updateSetting(settingKey, data.publicUrl);
      if (settingError) throw settingError;

      if (refreshSettings) refreshSettings();

      toast({
        title: "Succès",
        description: "Arrière-plan mis à jour.",
      });
      setOpen(false);
    } catch (err) {
      console.error(err);
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour l'arrière-plan.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setLoading(true);
    try {
      const { error } = await updateSetting(settingKey, '');
      if (error) throw error;

      if (refreshSettings) refreshSettings();

      toast({
        title: "Réinitialisé",
        description: "Arrière-plan supprimé.",
      });
      setOpen(false);
    } catch (err) {
      console.error(err);
      toast({
        title: "Erreur",
        description: "Erreur lors de la réinitialisation.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative inline-block">
      <Button
        variant="outline"
        size="sm"
        className="bg-stone-800/50 border-stone-700 text-stone-400 hover:text-white hover:bg-stone-800 backdrop-blur-sm"
        onClick={() => setOpen((o) => !o)}
      >
        <ImageIcon className="h-4 w-4 mr-2" />
        <span className="hidden sm:inline">{defaultLabel}</span>
      </Button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-stone-900 border border-stone-800 text-white p-4 rounded-lg shadow-xl z-50">
          <div className="space-y-4">
            <h4 className="font-medium leading-none text-amber-500">
              Personnaliser l'arrière-plan
            </h4>
            <p className="text-sm text-stone-400">
              Choisissez une image pour cette section de l'administration.
            </p>

            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  disabled={loading}
                  className="bg-stone-800 border-stone-700 text-xs h-9 file:mr-3 file:py-1 file:px-2 file:rounded-sm file:border-0 file:text-xs file:font-medium file:bg-stone-700 file:text-stone-300 hover:file:bg-stone-600"
                />
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={handleReset}
                disabled={loading}
                className="w-full bg-stone-800 text-stone-400 hover:bg-stone-700 hover:text-white"
              >
                {loading ? (
                  <Loader2 className="h-3 w-3 animate-spin mr-2" />
                ) : (
                  <RotateCcw className="h-3 w-3 mr-2" />
                )}
                Réinitialiser par défaut
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {open && (
        <div 
            className="fixed inset-0 z-40 bg-transparent" 
            onClick={() => setOpen(false)}
        />
      )}
    </div>
  );
};

export default AdminBackgroundManager;