import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Loader2, 
  Plus, 
  Trash2, 
  Edit, 
  Tag, 
  Percent, 
  DollarSign, 
  Calendar,
  Search,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Power
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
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
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { getPromoCodes, createPromoCode, updatePromoCode, deletePromoCode } from '@/api/promoCodesApi';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useSettings } from '@/contexts/SettingsContext';
import AdminBackgroundManager from '@/components/AdminBackgroundManager';

const PromoCodesManagementPage = () => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { toast } = useToast();
  
  const [codes, setCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCode, setCurrentCode] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const bgImage = settings['admin_bg_promos'];

  useEffect(() => {
    fetchCodes();
  }, []);

  const fetchCodes = async () => {
    setLoading(true);
    const { data, error } = await getPromoCodes();
    if (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les codes promo.",
        variant: "destructive"
      });
    } else {
      setCodes(data || []);
    }
    setLoading(false);
  };

  const handleGenerateCode = (e) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const input = document.getElementById('code-input');
    if(input) {
        input.value = result;
        input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.target);
    
    const promoData = {
      code: formData.get('code').toUpperCase(),
      type: formData.get('type'),
      value: parseFloat(formData.get('value')),
      min_order_amount: parseFloat(formData.get('min_order_amount')) || 0,
      max_uses: formData.get('max_uses') ? parseInt(formData.get('max_uses')) : null,
      max_uses_per_user: formData.get('max_uses_per_user') ? parseInt(formData.get('max_uses_per_user')) : null,
      starts_at: formData.get('starts_at') || null,
      expires_at: formData.get('expires_at') || null,
      is_active: formData.get('is_active') === 'on',
    };

    if (!currentCode) {
      promoData.created_by = user.id;
    }

    let result;
    if (currentCode) {
      result = await updatePromoCode(currentCode.id, promoData);
    } else {
      result = await createPromoCode(promoData);
    }

    if (result.error) {
      toast({
        title: "Erreur",
        description: result.error.message,
        variant: "destructive"
      });
    } else {
      toast({
        title: "Succès",
        description: currentCode ? "Code promo mis à jour." : "Nouveau code promo créé."
      });
      setIsModalOpen(false);
      fetchCodes();
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (id) => {
    const { error } = await deletePromoCode(id);
    if (error) {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le code.",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Supprimé",
        description: "Le code promo a été supprimé."
      });
      fetchCodes();
    }
  };

  const toggleActive = async (code) => {
    const { error } = await updatePromoCode(code.id, { is_active: !code.is_active });
    if (!error) {
      fetchCodes();
      toast({
        title: !code.is_active ? "Activé" : "Désactivé",
        description: `Le code ${code.code} est maintenant ${!code.is_active ? 'actif' : 'inactif'}.`
      });
    }
  };

  const openNew = () => {
    setCurrentCode(null);
    setIsModalOpen(true);
  };

  const openEdit = (code) => {
    setCurrentCode(code);
    setIsModalOpen(true);
  };

  const filteredCodes = codes.filter(c => 
    c.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <Helmet>
        <title>Codes Promo - Admin</title>
      </Helmet>
      
      <div 
        className="pt-24 min-h-screen bg-stone-950 text-white p-4 md:p-8 relative bg-cover bg-center bg-fixed"
        style={{ backgroundImage: bgImage ? `url(${bgImage})` : undefined }}
      >
        {bgImage && <div className="absolute inset-0 bg-stone-950/90 pointer-events-none" />}
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <Link to="/admin">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-serif font-bold text-amber-500">Codes Promo</h1>
                <p className="text-stone-400">Gérez les réductions et offres spéciales.</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <AdminBackgroundManager settingKey="admin_bg_promos" />
              <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openNew} className="bg-amber-600 hover:bg-amber-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Créer un code
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-stone-900 border-stone-800 text-white sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{currentCode ? 'Modifier le code promo' : 'Nouveau code promo'}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Code</Label>
                        <div className="flex gap-2">
                            <Input 
                                id="code-input"
                                name="code" 
                                defaultValue={currentCode?.code} 
                                placeholder="SUMMER2024"
                                className="bg-stone-800 border-stone-700 uppercase" 
                                required 
                            />
                            <Button type="button" variant="outline" size="icon" onClick={handleGenerateCode} title="Générer aléatoirement">
                                <RefreshCw className="h-4 w-4" />
                            </Button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Statut</Label>
                        <div className="flex items-center h-10 gap-2 border border-stone-700 rounded-md px-3 bg-stone-800/50">
                            <Switch name="is_active" defaultChecked={currentCode ? currentCode.is_active : true} />
                            <span className="text-sm text-stone-400">Actif</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Type de réduction</Label>
                            <Select name="type" defaultValue={currentCode?.type || 'percent'}>
                                <SelectTrigger className="bg-stone-800 border-stone-700">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-stone-800 border-stone-700 text-white">
                                    <SelectItem value="percent">Pourcentage (%)</SelectItem>
                                    <SelectItem value="fixed">Montant fixe (€)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Valeur</Label>
                            <Input 
                                type="number" 
                                name="value" 
                                step="0.01" 
                                min="0"
                                defaultValue={currentCode?.value} 
                                required 
                                className="bg-stone-800 border-stone-700" 
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Montant minimum de commande (€)</Label>
                        <Input 
                            type="number" 
                            name="min_order_amount" 
                            step="0.01" 
                            min="0"
                            defaultValue={currentCode?.min_order_amount || 0} 
                            className="bg-stone-800 border-stone-700" 
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Date de début (optionnel)</Label>
                            <Input 
                                type="datetime-local" 
                                name="starts_at" 
                                defaultValue={currentCode?.starts_at ? new Date(currentCode.starts_at).toISOString().slice(0, 16) : ''}
                                className="bg-stone-800 border-stone-700 text-stone-300" 
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Date d'expiration (optionnel)</Label>
                            <Input 
                                type="datetime-local" 
                                name="expires_at" 
                                defaultValue={currentCode?.expires_at ? new Date(currentCode.expires_at).toISOString().slice(0, 16) : ''}
                                className="bg-stone-800 border-stone-700 text-stone-300" 
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Limite utilisations (Global)</Label>
                            <Input 
                                type="number" 
                                name="max_uses" 
                                min="1"
                                placeholder="Illimité"
                                defaultValue={currentCode?.max_uses || ''} 
                                className="bg-stone-800 border-stone-700" 
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Limite par utilisateur</Label>
                            <Input 
                                type="number" 
                                name="max_uses_per_user" 
                                min="1"
                                placeholder="Illimité"
                                defaultValue={currentCode?.max_uses_per_user || ''} 
                                className="bg-stone-800 border-stone-700" 
                            />
                        </div>
                    </div>

                    <DialogFooter className="pt-4">
                        <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Annuler</Button>
                        <Button type="submit" className="bg-amber-600 hover:bg-amber-700" disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {currentCode ? 'Mettre à jour' : 'Créer'}
                        </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="bg-stone-900/80 backdrop-blur-md rounded-xl border border-stone-800 overflow-hidden">
            <div className="p-4 border-b border-stone-800">
                <div className="relative max-w-sm">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-stone-500" />
                    <Input 
                        placeholder="Rechercher un code..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9 bg-stone-800 border-stone-700"
                    />
                </div>
            </div>
            
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-stone-950/50">
                  <TableRow className="border-stone-800 hover:bg-transparent">
                    <TableHead className="text-stone-300">Code</TableHead>
                    <TableHead className="text-stone-300">Réduction</TableHead>
                    <TableHead className="text-stone-300">Validité</TableHead>
                    <TableHead className="text-stone-300">Utilisations</TableHead>
                    <TableHead className="text-stone-300">Statut</TableHead>
                    <TableHead className="text-right text-stone-300">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCodes.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan="6" className="h-32 text-center text-stone-500">
                            Aucun code promo trouvé.
                        </TableCell>
                    </TableRow>
                  ) : (
                    filteredCodes.map((code) => (
                      <TableRow key={code.id} className="border-stone-800 hover:bg-stone-800/50">
                        <TableCell>
                            <div className="flex items-center gap-2 font-mono font-bold text-amber-500">
                                <Tag className="h-4 w-4" />
                                {code.code}
                            </div>
                        </TableCell>
                        <TableCell>
                            <div className="flex items-center gap-1 font-medium">
                                {code.type === 'percent' ? (
                                    <><Percent className="h-3 w-3 text-blue-400" /> {code.value}%</>
                                ) : (
                                    <><DollarSign className="h-3 w-3 text-green-400" /> {code.value}€</>
                                )}
                                {code.min_order_amount > 0 && (
                                    <span className="text-xs text-stone-500 ml-2">(Min. {code.min_order_amount}€)</span>
                                )}
                            </div>
                        </TableCell>
                        <TableCell>
                            <div className="text-xs text-stone-400">
                                {code.starts_at && <div>Du: {new Date(code.starts_at).toLocaleDateString()}</div>}
                                {code.expires_at ? (
                                    <div className={new Date(code.expires_at) < new Date() ? "text-red-400" : ""}>Au: {new Date(code.expires_at).toLocaleDateString()}</div>
                                ) : <span className="text-stone-600">Illimité</span>}
                            </div>
                        </TableCell>
                        <TableCell>
                            <div className="text-sm">
                                {code.usage_count}
                                {code.max_uses && <span className="text-stone-500"> / {code.max_uses}</span>}
                            </div>
                        </TableCell>
                        <TableCell>
                            {code.is_active ? (
                                <div className="flex items-center text-green-500 text-xs bg-green-950/30 px-2 py-1 rounded-full w-fit">
                                    <CheckCircle2 className="h-3 w-3 mr-1" /> Actif
                                </div>
                            ) : (
                                <div className="flex items-center text-stone-500 text-xs bg-stone-800 px-2 py-1 rounded-full w-fit">
                                    <XCircle className="h-3 w-3 mr-1" /> Inactif
                                </div>
                            )}
                        </TableCell>
                        <TableCell className="text-right">
                           <div className="flex justify-end gap-2">
                                <Button size="icon" variant="ghost" className="h-8 w-8 text-stone-400 hover:text-white" onClick={() => toggleActive(code)} title={code.is_active ? "Désactiver" : "Activer"}>
                                    <Power className="h-4 w-4" />
                                </Button>
                                <Button size="icon" variant="ghost" className="h-8 w-8 text-stone-400 hover:text-amber-500" onClick={() => openEdit(code)}>
                                    <Edit className="h-4 w-4" />
                                </Button>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button size="icon" variant="ghost" className="h-8 w-8 text-stone-400 hover:text-red-500">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent className="bg-stone-900 border-stone-800 text-white">
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Supprimer ce code promo ?</AlertDialogTitle>
                                            <AlertDialogDescription className="text-stone-400">
                                                Cette action est irréversible. L'historique d'utilisation sera conservé mais le code ne sera plus utilisable ni visible.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel className="bg-stone-800 hover:bg-stone-700 text-white border-stone-700">Annuler</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleDelete(code.id)} className="bg-red-600 hover:bg-red-700 text-white">Supprimer</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                           </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PromoCodesManagementPage;