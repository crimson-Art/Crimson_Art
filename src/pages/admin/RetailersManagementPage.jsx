import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, ArrowLeft, Loader2, MapPin, ExternalLink } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { getRetailers, createRetailer, updateRetailer, deleteRetailer } from '@/api/retailersApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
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
import { useSettings } from '@/contexts/SettingsContext';
import AdminBackgroundManager from '@/components/AdminBackgroundManager';

const RetailersManagementPage = () => {
  const { user } = useAuth();
  const [retailers, setRetailers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentRetailer, setCurrentRetailer] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { settings } = useSettings();
  const bgImage = settings['admin_bg_retailers'];

  useEffect(() => {
    fetchRetailers();
  }, []);

  const fetchRetailers = async () => {
    setLoading(true);
    const { data, error } = await getRetailers();
    if (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les points de vente.',
        variant: 'destructive',
      });
    } else {
      setRetailers(data || []);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.target);
    
    const retailerData = {
      name: formData.get('name'),
      address: formData.get('address'),
      hours: formData.get('hours'),
      phone: formData.get('phone'),
      description: formData.get('description'),
      map_link: formData.get('map_link'),
    };

    let result;
    if (currentRetailer) {
      result = await updateRetailer(currentRetailer.id, retailerData);
    } else {
      result = await createRetailer(retailerData);
    }

    if (result.error) {
      toast({
        title: 'Erreur',
        description: result.error.message,
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Succès',
        description: currentRetailer ? 'Point de vente mis à jour.' : 'Point de vente créé.',
      });
      setIsModalOpen(false);
      fetchRetailers();
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (id) => {
    const { error } = await deleteRetailer(id);
    if (error) {
      toast({
        title: 'Erreur',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Succès',
        description: 'Point de vente supprimé.',
      });
      fetchRetailers();
    }
  };

  const openNew = () => {
    setCurrentRetailer(null);
    setIsModalOpen(true);
  };

  const openEdit = (retailer) => {
    setCurrentRetailer(retailer);
    setIsModalOpen(true);
  };

  if (loading) return <div className="flex justify-center items-center min-h-screen pt-20 bg-stone-900"><Loader2 className="animate-spin h-10 w-10 text-amber-500" /></div>;

  return (
    <>
      <Helmet>
        <title>Gestion Points de Vente - Admin</title>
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
              <h1 className="text-3xl font-serif font-bold text-amber-500">Points de Vente</h1>
            </div>
            
            <div className="flex items-center gap-3">
              <AdminBackgroundManager settingKey="admin_bg_retailers" />
              <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openNew} className="bg-amber-500 hover:bg-amber-600 text-black font-bold">
                    <Plus className="h-5 w-5 mr-2" /> Ajouter un lieu
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-stone-800 border-stone-700 text-white sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{currentRetailer ? 'Modifier le point de vente' : 'Nouveau point de vente'}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <label className="text-sm text-stone-400">Nom du magasin</label>
                      <Input name="name" defaultValue={currentRetailer?.name} required className="bg-stone-900 border-stone-700 text-white" />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm text-stone-400">Adresse complète</label>
                      <Input name="address" defaultValue={currentRetailer?.address} required className="bg-stone-900 border-stone-700 text-white" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm text-stone-400">Horaires</label>
                        <Input name="hours" defaultValue={currentRetailer?.hours} className="bg-stone-900 border-stone-700 text-white" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm text-stone-400">Téléphone</label>
                        <Input name="phone" defaultValue={currentRetailer?.phone} className="bg-stone-900 border-stone-700 text-white" />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm text-stone-400">Description</label>
                      <Textarea name="description" defaultValue={currentRetailer?.description} className="bg-stone-900 border-stone-700 text-white" />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm text-stone-400">Lien iFrame OpenStreetMap (Embed URL)</label>
                      <Input name="map_link" defaultValue={currentRetailer?.map_link} className="bg-stone-900 border-stone-700 text-white font-mono text-xs" placeholder="https://www.openstreetmap.org/export/embed.html?..." />
                      <p className="text-xs text-stone-500">Allez sur OpenStreetMap, cliquez sur Partager, choisissez HTML et copiez l'URL de l'attribut src.</p>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                       <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="border-stone-600 text-stone-300 hover:bg-stone-700">Annuler</Button>
                       <Button type="submit" disabled={isSubmitting} className="bg-amber-500 text-black hover:bg-amber-600">
                         {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                         Enregistrer
                       </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="bg-stone-800/80 backdrop-blur-md rounded-xl border border-stone-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-stone-900/50 text-stone-400 uppercase font-medium">
                  <tr>
                    <th className="px-6 py-4">Nom</th>
                    <th className="px-6 py-4">Adresse</th>
                    <th className="px-6 py-4">Téléphone</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-700">
                  {retailers.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-8 text-center text-stone-500">
                        <MapPin className="h-12 w-12 mx-auto mb-2 opacity-20" />
                        Aucun point de vente trouvé
                      </td>
                    </tr>
                  ) : (
                    retailers.map((retailer) => (
                      <tr key={retailer.id} className="hover:bg-stone-800/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-white">
                          {retailer.name}
                        </td>
                        <td className="px-6 py-4 text-stone-300">{retailer.address}</td>
                        <td className="px-6 py-4 text-stone-300">{retailer.phone}</td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <Button size="sm" variant="ghost" onClick={() => openEdit(retailer)} className="h-8 w-8 p-0 text-stone-400 hover:text-amber-500">
                            <Edit className="h-4 w-4" />
                          </Button>
                          
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-stone-400 hover:text-red-500">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="bg-stone-800 text-white border-stone-700">
                              <AlertDialogHeader>
                                <AlertDialogTitle>Supprimer ce lieu ?</AlertDialogTitle>
                                <AlertDialogDescription className="text-stone-400">
                                  Cette action est irréversible. Le point de vente sera supprimé de la liste.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="bg-transparent border-stone-600 text-white hover:bg-stone-700">Annuler</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(retailer.id)} className="bg-red-600 hover:bg-red-700 text-white">Supprimer</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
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

export default RetailersManagementPage;