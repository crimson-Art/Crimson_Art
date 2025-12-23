import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { ArrowLeft, Loader2, Shield, User, Trash2, Mail, Star } from 'lucide-react';
import { getProfiles, updateProfileRole, deleteUser } from '@/api/usersApi';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { useSettings } from '@/contexts/SettingsContext';
import AdminBackgroundManager from '@/components/AdminBackgroundManager';

const UsersManagementPage = () => {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();
  const { settings } = useSettings();
  const bgImage = settings['admin_bg_users'];

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    setLoading(true);
    const { data, error } = await getProfiles();
    if (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les utilisateurs.',
        variant: 'destructive',
      });
    } else {
      setProfiles(data || []);
    }
    setLoading(false);
  };

  const handleRoleChange = async (id, newRole) => {
    const { error } = await updateProfileRole(id, newRole);
    if (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de modifier le rôle.',
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Succès',
        description: 'Rôle mis à jour.',
      });
      fetchProfiles();
    }
  };

  const handleDeleteUser = async (userId) => {
    setIsDeleting(true);
    const { error } = await deleteUser(userId);
    
    if (error) {
      toast({
        title: 'Erreur',
        description: `Impossible de supprimer l'utilisateur: ${error.message || 'Erreur inconnue'}`,
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Utilisateur supprimé',
        description: 'Le compte a été supprimé définitivement.',
      });
      fetchProfiles();
    }
    setIsDeleting(false);
  };

  const handleSendEmail = (email) => {
    if (!email) {
      toast({
        title: 'Erreur',
        description: "Cet utilisateur n'a pas d'adresse email visible.",
        variant: 'destructive',
      });
      return;
    }
    window.location.href = `mailto:${email}`;
  };

  if (loading) return <div className="flex justify-center items-center min-h-screen pt-20 bg-stone-900"><Loader2 className="animate-spin h-10 w-10 text-amber-500" /></div>;

  return (
    <>
      <Helmet>
        <title>Gestion Utilisateurs - Admin</title>
      </Helmet>
      <div 
        className="pt-20 min-h-screen bg-stone-900 text-white p-6 relative bg-cover bg-center bg-fixed"
        style={{ backgroundImage: bgImage ? `url(${bgImage})` : undefined }}
      >
        {bgImage && <div className="absolute inset-0 bg-stone-900/90 pointer-events-none" />}
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <Link to="/admin">
                <Button variant="ghost" className="text-stone-400 hover:text-white"><ArrowLeft className="h-5 w-5" /></Button>
              </Link>
              <div>
                <h1 className="text-3xl font-serif font-bold text-amber-500">Utilisateurs</h1>
                <p className="text-stone-400 mt-1">Gérez les comptes clients, les rôles et les points de fidélité.</p>
              </div>
            </div>
            <AdminBackgroundManager settingKey="admin_bg_users" />
          </div>

          <div className="bg-stone-800/80 backdrop-blur-md rounded-xl border border-stone-700 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-black/40 text-stone-400 uppercase font-medium border-b border-stone-700">
                  <tr>
                    <th className="px-6 py-4">Utilisateur</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Rôle</th>
                    <th className="px-6 py-4 text-center">Points Fidélité</th>
                    <th className="px-6 py-4">Date d'inscription</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-700/50">
                  {profiles.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center text-stone-400">
                        Aucun utilisateur trouvé dans la base de données.
                      </td>
                    </tr>
                  ) : (
                    profiles.map((profile) => (
                      <tr key={profile.id} className="hover:bg-stone-800/80 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`h-9 w-9 rounded-full flex items-center justify-center border ${profile.role === 'admin' ? 'bg-amber-900/30 border-amber-700 text-amber-500' : 'bg-stone-700 border-stone-600 text-stone-400'}`}>
                              {profile.role === 'admin' ? <Shield className="h-4 w-4" /> : <User className="h-4 w-4" />}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-medium text-white">{profile.full_name || 'Sans nom'}</span>
                              <span className="text-xs text-stone-500 font-mono">{profile.id.slice(0, 8)}...</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-stone-300">
                          {profile.email || <span className="italic text-stone-600">Masqué</span>}
                        </td>
                        <td className="px-6 py-4">
                          <div className="w-32">
                             <Select
                              defaultValue={profile.role}
                              onValueChange={(value) => handleRoleChange(profile.id, value)}
                            >
                              <SelectTrigger className="w-full bg-stone-900/50 border-stone-700 text-stone-200 h-8 text-xs">
                                <SelectValue placeholder="Role" />
                              </SelectTrigger>
                              <SelectContent className="bg-stone-800 border-stone-700 text-white">
                                <SelectItem value="customer">Client</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <Badge variant="outline" className="bg-stone-900/50 border-amber-900/50 text-amber-500 hover:bg-stone-900 gap-1 px-3 py-1">
                            <Star className="h-3 w-3 fill-current" />
                            {profile.loyalty_points || 0}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-stone-400 text-xs">
                          {profile.created_at 
                            ? new Date(profile.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) 
                            : '-'}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-100 sm:opacity-60 sm:group-hover:opacity-100 transition-opacity">
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="h-8 w-8 text-stone-400 hover:text-amber-400 hover:bg-amber-950/30"
                              onClick={() => handleSendEmail(profile.email)}
                              title="Envoyer un email"
                            >
                              <Mail className="h-4 w-4" />
                            </Button>
                            
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button 
                                  size="icon" 
                                  variant="ghost" 
                                  className="h-8 w-8 text-stone-400 hover:text-red-400 hover:bg-red-950/30"
                                  title="Supprimer l'utilisateur"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent className="bg-stone-900 border border-stone-800 text-stone-100">
                                <AlertDialogHeader>
                                  <AlertDialogTitle className="text-red-500">Supprimer cet utilisateur ?</AlertDialogTitle>
                                  <AlertDialogDescription className="text-stone-400">
                                    Cette action est irréversible. Cela supprimera définitivement le compte de <strong>{profile.full_name || profile.email}</strong> ainsi que toutes ses données associées.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel className="bg-stone-800 text-white border-stone-700 hover:bg-stone-700">Annuler</AlertDialogCancel>
                                  <AlertDialogAction 
                                    onClick={() => handleDeleteUser(profile.id)}
                                    className="bg-red-900 text-red-100 hover:bg-red-800 border border-red-800"
                                    disabled={isDeleting}
                                  >
                                    {isDeleting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Trash2 className="h-4 w-4 mr-2" />}
                                    Supprimer
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UsersManagementPage;