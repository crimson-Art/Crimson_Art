import React, { useState, useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Trash2, Search, Filter, Loader2, RefreshCw } from 'lucide-react';
import { getAllRawTranslations, updateTranslation, deleteTranslationKey } from '@/api/translationApi';
import { LANGUAGES } from '@/config/languages';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSettings } from '@/contexts/SettingsContext';
import AdminBackgroundManager from '@/components/AdminBackgroundManager';

const TranslationManagementPage = () => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [rawData, setRawData] = useState([]);
    const [search, setSearch] = useState('');
    const [selectedLangs, setSelectedLangs] = useState(['fr', 'en']);
    const [editingCell, setEditingCell] = useState(null);
    const [editValue, setEditValue] = useState('');
    const [newKeyDialogOpen, setNewKeyDialogOpen] = useState(false);
    const [newKeyName, setNewKeyName] = useState('');
    const [newKeyDefaultValue, setNewKeyDefaultValue] = useState('');
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [keyToDelete, setKeyToDelete] = useState(null);
    const { settings } = useSettings();
    const bgImage = settings['admin_bg_translations'];

    const fetchData = async () => {
        setLoading(true);
        const { data, error } = await getAllRawTranslations();
        if (error) {
            toast({
                title: "Erreur",
                description: "Impossible de charger les traductions",
                variant: "destructive"
            });
        } else {
            setRawData(data || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const pivotedData = useMemo(() => {
        const pivot = {};
        rawData.forEach(row => {
            if (!pivot[row.key]) pivot[row.key] = {};
            pivot[row.key][row.lang] = row.value;
        });
        return pivot;
    }, [rawData]);

    const filteredKeys = useMemo(() => {
        return Object.keys(pivotedData).filter(key => 
            key.toLowerCase().includes(search.toLowerCase()) ||
            selectedLangs.some(lang => 
                (pivotedData[key][lang] || '').toLowerCase().includes(search.toLowerCase())
            )
        ).sort();
    }, [pivotedData, search, selectedLangs]);

    const handleSaveCell = async (key, lang) => {
        const newData = [...rawData];
        const existingIdx = newData.findIndex(r => r.key === key && r.lang === lang);
        
        if (existingIdx >= 0) {
            newData[existingIdx].value = editValue;
        } else {
            newData.push({ key, lang, value: editValue });
        }
        setRawData(newData);
        setEditingCell(null);

        const { error } = await updateTranslation(key, lang, editValue);
        if (error) {
            toast({ title: "Erreur de sauvegarde", variant: "destructive" });
            fetchData();
        } else {
            toast({ title: "Sauvegardé", description: `${key} (${lang}) mis à jour.` });
        }
    };

    const handleDeleteKey = async () => {
        if (!keyToDelete) return;
        
        const { error } = await deleteTranslationKey(keyToDelete);
        if (error) {
            toast({ title: "Erreur", description: "Impossible de supprimer la clé", variant: "destructive" });
        } else {
            toast({ title: "Clé supprimée" });
            setRawData(prev => prev.filter(r => r.key !== keyToDelete));
        }
        setDeleteConfirmOpen(false);
        setKeyToDelete(null);
    };

    const handleCreateKey = async () => {
        if (!newKeyName) return;
        
        const sanitizedKey = newKeyName.toLowerCase().replace(/[^a-z0-9_]/g, '_');
        
        const { error } = await updateTranslation(sanitizedKey, 'fr', newKeyDefaultValue || sanitizedKey);
        
        if (error) {
             toast({ title: "Erreur", description: "Impossible de créer la clé", variant: "destructive" });
        } else {
             toast({ title: "Clé créée", description: `Clé ${sanitizedKey} ajoutée.` });
             setNewKeyDialogOpen(false);
             setNewKeyName('');
             setNewKeyDefaultValue('');
             fetchData();
        }
    };

    const toggleLangColumn = (langCode) => {
        if (selectedLangs.includes(langCode)) {
            if (selectedLangs.length > 1) {
                setSelectedLangs(prev => prev.filter(l => l !== langCode));
            }
        } else {
            setSelectedLangs(prev => [...prev, langCode]);
        }
    };

    return (
        <>
            <Helmet>
                <title>Gestion des Traductions - Admin Crimson_Art</title>
            </Helmet>

            <div 
                className="pt-24 min-h-screen bg-stone-950 text-white p-4 md:p-8 relative bg-cover bg-center bg-fixed"
                style={{ backgroundImage: bgImage ? `url(${bgImage})` : undefined }}
            >
                {bgImage && <div className="absolute inset-0 bg-stone-950/90 pointer-events-none" />}
                <div className="max-w-7xl mx-auto relative z-10">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                        <div className="flex items-center gap-4">
                            <Link to="/admin">
                                <Button variant="ghost" size="icon">
                                    <ArrowLeft className="h-5 w-5" />
                                </Button>
                            </Link>
                            <div>
                                <h1 className="text-3xl font-serif font-bold text-amber-500">Traductions</h1>
                                <p className="text-stone-400">Gérez le contenu multilingue du site ({filteredKeys.length} clés)</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                             <AdminBackgroundManager settingKey="admin_bg_translations" />
                             <Button variant="outline" onClick={fetchData} className="border-stone-700 hover:bg-stone-800">
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Actualiser
                             </Button>
                             <Dialog open={newKeyDialogOpen} onOpenChange={setNewKeyDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button className="bg-amber-600 hover:bg-amber-700">
                                        <Plus className="h-4 w-4 mr-2" />
                                        Nouvelle Clé
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="bg-stone-900 border-stone-800 text-white">
                                    <DialogHeader>
                                        <DialogTitle>Ajouter une clé de traduction</DialogTitle>
                                        <DialogDescription className="text-stone-400">
                                            Créez une nouvelle clé unique pour le système.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-4">
                                        <div className="grid gap-2">
                                            <label>Nom de la clé (ex: home_title)</label>
                                            <Input 
                                                value={newKeyName} 
                                                onChange={(e) => setNewKeyName(e.target.value)} 
                                                className="bg-stone-800 border-stone-700" 
                                                placeholder="page_section_element"
                                            />
                                        </div>
                                        <div className="grid gap-2">
                                            <label>Valeur par défaut (Français)</label>
                                            <Textarea 
                                                value={newKeyDefaultValue} 
                                                onChange={(e) => setNewKeyDefaultValue(e.target.value)} 
                                                className="bg-stone-800 border-stone-700"
                                            />
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button onClick={handleCreateKey} className="bg-amber-600 hover:bg-amber-700">Créer</Button>
                                    </DialogFooter>
                                </DialogContent>
                             </Dialog>
                        </div>
                    </div>

                    <Card className="bg-stone-900/80 backdrop-blur-md border-stone-800 mb-6">
                        <CardHeader className="pb-3 border-b border-stone-800">
                            <div className="flex flex-col md:flex-row justify-between gap-4">
                                <div className="relative w-full md:w-96">
                                    <Search className="absolute left-3 top-3 h-4 w-4 text-stone-500" />
                                    <Input 
                                        placeholder="Rechercher une clé ou un texte..." 
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="pl-9 bg-stone-800 border-stone-700"
                                    />
                                </div>
                                <div className="flex flex-wrap gap-2 items-center">
                                    <span className="text-xs text-stone-500 uppercase font-bold mr-2">Afficher :</span>
                                    {LANGUAGES.map(lang => (
                                        <Button
                                            key={lang.code}
                                            variant={selectedLangs.includes(lang.code) ? "default" : "outline"}
                                            size="sm"
                                            onClick={() => toggleLangColumn(lang.code)}
                                            className={`text-xs px-2 h-8 ${selectedLangs.includes(lang.code) ? 'bg-amber-600 hover:bg-amber-700 border-transparent' : 'bg-transparent border-stone-700 text-stone-400'}`}
                                        >
                                            {lang.flag} {lang.code.toUpperCase()}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            {loading ? (
                                <div className="p-12 flex justify-center">
                                    <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader className="bg-stone-950/50">
                                            <TableRow className="border-stone-800 hover:bg-transparent">
                                                <TableHead className="w-[200px] text-stone-300">Clé</TableHead>
                                                {selectedLangs.map(langCode => {
                                                    const lang = LANGUAGES.find(l => l.code === langCode);
                                                    return (
                                                        <TableHead key={langCode} className="min-w-[250px] text-stone-300">
                                                            <div className="flex items-center gap-2">
                                                                <span>{lang.flag}</span>
                                                                <span>{lang.name}</span>
                                                            </div>
                                                        </TableHead>
                                                    );
                                                })}
                                                <TableHead className="w-[50px]"></TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredKeys.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={selectedLangs.length + 2} className="text-center py-8 text-stone-500">
                                                        Aucune traduction trouvée.
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                filteredKeys.map(key => (
                                                    <TableRow key={key} className="border-stone-800 hover:bg-stone-800/30">
                                                        <TableCell className="font-mono text-xs text-amber-500 font-medium align-top pt-4">
                                                            {key}
                                                        </TableCell>
                                                        {selectedLangs.map(langCode => {
                                                            const isEditing = editingCell?.key === key && editingCell?.lang === langCode;
                                                            const value = pivotedData[key][langCode] || '';
                                                            
                                                            return (
                                                                <TableCell key={langCode} className="align-top p-2">
                                                                    {isEditing ? (
                                                                        <div className="flex flex-col gap-2">
                                                                            <Textarea 
                                                                                value={editValue}
                                                                                onChange={(e) => setEditValue(e.target.value)}
                                                                                className="min-h-[80px] bg-stone-950 border-amber-500 focus-visible:ring-0 text-sm"
                                                                                autoFocus
                                                                            />
                                                                            <div className="flex justify-end gap-2">
                                                                                <Button 
                                                                                    size="xs" 
                                                                                    variant="ghost" 
                                                                                    onClick={() => setEditingCell(null)}
                                                                                    className="h-6 text-xs text-stone-400 hover:text-white"
                                                                                >
                                                                                    Annuler
                                                                                </Button>
                                                                                <Button 
                                                                                    size="xs" 
                                                                                    onClick={() => handleSaveCell(key, langCode)}
                                                                                    className="h-6 text-xs bg-amber-600 hover:bg-amber-700"
                                                                                >
                                                                                    OK
                                                                                </Button>
                                                                            </div>
                                                                        </div>
                                                                    ) : (
                                                                        <div 
                                                                            onClick={() => {
                                                                                setEditingCell({ key, lang: langCode });
                                                                                setEditValue(value);
                                                                            }}
                                                                            className={`min-h-[40px] p-2 rounded cursor-text text-sm transition-colors ${!value ? 'bg-red-900/10 border border-red-900/30 text-red-400 italic' : 'hover:bg-stone-800 border border-transparent hover:border-stone-700'}`}
                                                                        >
                                                                            {value || 'Non traduit'}
                                                                        </div>
                                                                    )}
                                                                </TableCell>
                                                            );
                                                        })}
                                                        <TableCell className="align-top pt-3">
                                                            <Button 
                                                                variant="ghost" 
                                                                size="icon" 
                                                                className="h-8 w-8 text-stone-500 hover:text-red-500 hover:bg-red-950/30"
                                                                onClick={() => {
                                                                    setKeyToDelete(key);
                                                                    setDeleteConfirmOpen(true);
                                                                }}
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
                <AlertDialogContent className="bg-stone-900 border-stone-800 text-white">
                    <AlertDialogHeader>
                        <AlertDialogTitle>Supprimer la clé de traduction</AlertDialogTitle>
                        <AlertDialogDescription className="text-stone-400">
                            Êtes-vous sûr de vouloir supprimer la clé "{keyToDelete}" et toutes ses traductions ? Cette action est irréversible.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <div className="flex gap-3 justify-end">
                        <AlertDialogCancel className="bg-stone-800 border-stone-700 text-white hover:bg-stone-700">
                            Annuler
                        </AlertDialogCancel>
                        <AlertDialogAction 
                            onClick={handleDeleteKey}
                            className="bg-red-600 hover:bg-red-700 text-white"
                        >
                            Supprimer
                        </AlertDialogAction>
                    </div>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
};

export default TranslationManagementPage;