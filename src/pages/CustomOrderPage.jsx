import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useForm } from 'react-hook-form';
import { Upload, X, Loader2, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { createCustomOrder, uploadCustomOrderImage } from '@/api/customOrdersApi';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

const CustomOrderPage = () => {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [images, setImages] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      type: 'ring',
      deadline: '',
      budget: '',
      description: '',
    },
  });

  // Surveillance de la valeur 'type' pour forcer la mise à jour du composant Select
  const selectedType = watch('type');

  // Mise à jour des infos utilisateur dès qu'elles sont disponibles
  useEffect(() => {
    if (user) {
      setValue('name', user.user_metadata?.full_name || user.email?.split('@')[0] || '');
      setValue('email', user.email || '');
    }
  }, [user, setValue]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length + images.length > 3) {
      toast({ title: "Limite de 3 images", variant: 'destructive' });
      return;
    }
    const newImages = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...newImages]);
  };

  const removeImage = (index) => {
    setImages((prev) => {
      const newImages = [...prev];
      URL.revokeObjectURL(newImages[index].preview);
      newImages.splice(index, 1);
      return newImages;
    });
  };

  const onSubmit = async (data) => {
    if (!user) {
      toast({ title: "Veuillez vous connecter", variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      const uploadedUrls = [];
      for (const img of images) {
        const { publicUrl, error } = await uploadCustomOrderImage(img.file);
        if (error) throw error;
        uploadedUrls.push(publicUrl);
      }

      const { error: dbError } = await createCustomOrder({
        ...data,
        user_id: user.id,
        image_urls: uploadedUrls,
        status: 'pending',
        created_at: new Date().toISOString()
      });

      if (dbError) throw dbError;

      setIsSuccess(true);
      reset();
      setImages([]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error("Submit Error:", error);
      toast({ title: "Erreur d'envoi", description: "Vérifiez votre connexion.", variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // 1. État de chargement initial (évite le flash blanc ou l'affichage partiel)
  if (authLoading) {
    return (
      <div className="min-h-screen bg-stone-950 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="pt-32 min-h-screen bg-stone-950 flex items-center justify-center p-6 text-white">
        <div className="text-center bg-stone-900 p-8 rounded-2xl border border-stone-800 w-full max-w-md shadow-2xl">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">Demande Envoyée !</h2>
          <p className="text-stone-400 mb-6">Nous reviendrons vers vous par email sous 48h.</p>
          <Button onClick={() => setIsSuccess(false)} className="bg-amber-600 w-full hover:bg-amber-700">Nouvelle demande</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 min-h-screen bg-stone-950 text-white pb-20 w-full overflow-x-hidden">
      <Helmet><title>Création Sur Mesure | Crimson Art</title></Helmet>

      <div className="w-full max-w-2xl mx-auto px-5">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-amber-500 mb-2">Création Sur Mesure</h1>
          <p className="text-stone-400">Décrivez votre projet et téléchargez vos inspirations.</p>
        </div>

        {!user && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3 text-red-200">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <p className="text-sm">Vous devez être connecté pour soumettre ce formulaire.</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 bg-stone-900/60 p-6 rounded-2xl border border-stone-800 shadow-xl">

          <div className="grid grid-cols-1 gap-4">
            <div>
              <Label className="text-stone-400 mb-1 block">Nom complet</Label>
              <Input {...register('name', { required: true })} className="bg-stone-800 border-stone-700 h-12" placeholder="Votre nom" />
            </div>

            <div>
              <Label className="text-stone-400 mb-1 block">Email</Label>
              <Input type="email" {...register('email', { required: true })} className="bg-stone-800 border-stone-700 h-12" placeholder="votre@email.com" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-stone-400 mb-1 block">Type de bijou</Label>
              <Select value={selectedType} onValueChange={(v) => setValue('type', v)}>
                <SelectTrigger className="bg-stone-800 border-stone-700 h-12 text-white">
                  <SelectValue placeholder="Choisir..." />
                </SelectTrigger>
                <SelectContent className="bg-stone-900 border-stone-800 text-white">
                  <SelectItem value="ring">Bague</SelectItem>
                  <SelectItem value="bracelet">Bracelet</SelectItem>
                  <SelectItem value="necklace">Collier</SelectItem>
                  <SelectItem value="earrings">Boucles d'oreilles</SelectItem>
                  <SelectItem value="other">Autre</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-stone-400 mb-1 block">Budget (€)</Label>
              <Input type="number" {...register('budget')} className="bg-stone-800 border-stone-700 h-12" placeholder="Ex: 250" />
            </div>
          </div>

          <div>
            <Label className="text-stone-400 mb-1 block">Description détaillée</Label>
            <Textarea {...register('description', { required: true })} className="bg-stone-800 border-stone-700 min-h-[120px] text-base" placeholder="Précisez la taille, les pierres, les métaux..." />
          </div>

          <div>
            <Label className="text-stone-400 mb-2 block">Inspirations (3 max)</Label>
            <div className="grid grid-cols-3 gap-3">
              {images.map((img, i) => (
                <div key={i} className="relative aspect-square rounded-lg border border-stone-700 overflow-hidden bg-stone-800">
                  <img src={img.preview} className="w-full h-full object-cover" alt="prev" />
                  <button type="button" onClick={() => removeImage(i)} className="absolute top-1 right-1 bg-red-600/90 rounded-full p-1 shadow-lg">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {images.length < 3 && (
                <label className="aspect-square bg-stone-800/40 border-2 border-dashed border-stone-700 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-stone-800 active:bg-stone-700 transition-all">
                  <Upload className="h-6 w-6 text-stone-500" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                </label>
              )}
            </div>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting || !user}
            className="w-full bg-amber-600 hover:bg-amber-700 h-14 text-base font-bold uppercase active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Envoyer mon projet"}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default CustomOrderPage;