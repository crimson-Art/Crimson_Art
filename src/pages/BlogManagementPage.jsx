import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { PlusCircle, Edit, Trash2, ArrowLeft, Loader2, Image as ImageIcon } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { 
  getBlogPosts, 
  createBlogPost, 
  updateBlogPost, 
  deleteBlogPost,
  uploadBlogImage
} from '@/api/blogApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const BlogManagementPage = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPost, setCurrentPost] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && (!user || profile?.role !== 'admin')) {
      navigate('/mon-compte');
      return;
    }
    if (!authLoading && user) {
      fetchPosts();
    }
  }, [user, profile, authLoading, navigate]);

  const fetchPosts = async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await getBlogPosts();
    if (error) {
      setError('Erreur lors du chargement des articles de blog.');
      toast({
        title: 'Erreur',
        description: 'Échec du chargement des articles de blog.',
        variant: 'destructive',
      });
    } else {
      setPosts(data || []);
    }
    setLoading(false);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateOrUpdatePost = async (e) => {
    e.preventDefault();
    if (!user) {
        toast({ title: 'Erreur', description: 'Utilisateur non authentifié.', variant: 'destructive' });
        return;
    }
    setIsSubmitting(true);
    const formData = new FormData(e.target);
    
    let imageUrl = currentPost?.image_url || null;

    // Upload image if selected
    if (selectedImage) {
      const { publicUrl, error: uploadError } = await uploadBlogImage(selectedImage);
      if (uploadError) {
        toast({
          title: 'Erreur Image',
          description: `Impossible d'uploader l'image: ${uploadError.message}`,
          variant: 'destructive',
        });
        setIsSubmitting(false);
        return;
      }
      imageUrl = publicUrl;
    }

    const postData = {
      title: formData.get('title'),
      excerpt: formData.get('excerpt'),
      content: formData.get('content'),
      image_url: imageUrl,
    };

    let result;
    if (currentPost) {
      result = await updateBlogPost(currentPost.id, postData);
    } else {
      postData.author_id = user.id;
      result = await createBlogPost(postData);
    }

    if (result.error) {
      toast({
        title: 'Erreur',
        description: `Échec de l'opération: ${result.error.message}`,
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Succès',
        description: currentPost ? 'Article mis à jour avec succès !' : 'Nouvel article créé avec succès !',
      });
      fetchPosts();
      setIsModalOpen(false);
      resetForm();
    }
    setIsSubmitting(false);
  };

  const resetForm = () => {
    setCurrentPost(null);
    setSelectedImage(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDeletePost = async (id) => {
    const { error } = await deleteBlogPost(id);
    if (error) {
      toast({
        title: 'Erreur',
        description: `Échec de la suppression: ${error.message}`,
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Succès',
        description: 'Article supprimé avec succès !',
      });
      fetchPosts();
    }
  };

  const openModalForNew = () => {
    resetForm();
    setIsModalOpen(true);
  };
  
  const openModalForEdit = (post) => {
    resetForm();
    setCurrentPost(post);
    setPreviewUrl(post.image_url);
    setIsModalOpen(true);
  };


  if (authLoading || loading) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center text-center">
        <Loader2 className="h-16 w-16 animate-spin text-amber-500" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Gestion du Blog - Crimson_Art Admin</title>
        <meta name="description" content="Gérez les articles de votre blog Crimson_Art." />
      </Helmet>
      <div className="pt-20 min-h-screen bg-stone-900 text-white p-4 md:p-8">
        <div className="max-w-6xl mx-auto bg-black/50 backdrop-blur-lg border border-white/10 rounded-2xl shadow-2xl p-6 md:p-10">
          <Link to="/admin" className="text-stone-300 hover:text-amber-500 flex items-center mb-6">
            <ArrowLeft className="h-5 w-5 mr-2" /> Retour au Tableau de Bord Admin
          </Link>

          <h1 className="text-4xl font-bold gold-text font-serif mb-8 text-center">Gestion des Articles de Blog</h1>

          <Dialog open={isModalOpen} onOpenChange={(open) => {
            setIsModalOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button onClick={openModalForNew} className="gold-button flex items-center mx-auto mb-8">
                <PlusCircle className="h-5 w-5 mr-2" /> Nouvel Article
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[800px] bg-stone-800 text-white border-white/20 max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="gold-text">{currentPost ? 'Modifier l\'article' : 'Créer un nouvel article'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateOrUpdatePost} className="grid gap-4 py-4">
                <div className="grid grid-cols-1 gap-2">
                  <label htmlFor="title" className="text-stone-300 font-medium">Titre</label>
                  <Input id="title" name="title" defaultValue={currentPost?.title || ''} className="bg-stone-700 border-stone-600 text-white" required />
                </div>
                
                <div className="grid grid-cols-1 gap-2">
                  <label className="text-stone-300 font-medium">Image de couverture</label>
                  <div className="flex flex-col gap-4">
                    {(previewUrl) && (
                      <div className="relative w-full h-48 bg-stone-900 rounded-md overflow-hidden border border-stone-600">
                        <img src={previewUrl} alt="Aperçu" className="w-full h-full object-contain" />
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Input 
                        ref={fileInputRef}
                        id="image" 
                        name="image" 
                        type="file" 
                        accept="image/*"
                        onChange={handleImageChange}
                        className="bg-stone-700 border-stone-600 text-white file:bg-amber-600 file:text-white file:border-0 file:rounded-md file:px-4 file:py-1 file:mr-4 hover:file:bg-amber-700 cursor-pointer" 
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  <label htmlFor="excerpt" className="text-stone-300 font-medium">Extrait (affiché dans la liste)</label>
                  <Textarea id="excerpt" name="excerpt" defaultValue={currentPost?.excerpt || ''} className="bg-stone-700 border-stone-600 text-white" rows="3" required />
                </div>
                <div className="grid grid-cols-1 gap-2">
                  <label htmlFor="content" className="text-stone-300 font-medium">Contenu complet</label>
                  <Textarea id="content" name="content" defaultValue={currentPost?.content || ''} className="bg-stone-700 border-stone-600 text-white font-mono" rows="10" required />
                </div>
                
                <div className="flex justify-end gap-2 mt-4">
                  <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="bg-stone-700 hover:bg-stone-600 text-white border-stone-600">Annuler</Button>
                  <Button type="submit" className="gold-button" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    {currentPost ? 'Enregistrer' : 'Créer'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          {error && <p className="text-red-500 text-center mb-4">{error}</p>}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.length === 0 ? (
              <p className="col-span-full text-center text-stone-400">Aucun article de blog pour le moment. Créez-en un nouveau !</p>
            ) : (
              posts.map((post) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="bg-stone-800 rounded-lg p-5 shadow-md flex flex-col justify-between border border-stone-700"
                >
                  <div>
                    {post.image_url ? (
                      <img src={post.image_url} alt={post.title} className="w-full h-40 object-cover rounded-md mb-4" />
                    ) : (
                      <div className="w-full h-40 bg-stone-700 rounded-md mb-4 flex items-center justify-center text-stone-500">
                        <ImageIcon className="h-10 w-10" />
                      </div>
                    )}
                    <h3 className="text-xl font-semibold gold-text mb-2 line-clamp-2">{post.title}</h3>
                    <p className="text-stone-400 text-sm mb-4 line-clamp-3">{post.excerpt}</p>
                  </div>
                  <div className="flex justify-end space-x-2 mt-4 border-t border-stone-700 pt-4">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => openModalForEdit(post)}
                      className="bg-stone-700 hover:bg-stone-600 text-white border-stone-600"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm" className="bg-red-700 hover:bg-red-600 text-white">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="bg-stone-800 text-white border-white/20">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="gold-text">Êtes-vous absolument sûr ?</AlertDialogTitle>
                          <AlertDialogDescription className="text-stone-300">
                            Cette action est irréversible. Cela supprimera définitivement cet article de blog.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="bg-stone-700 hover:bg-stone-600 text-white border-stone-600">Annuler</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDeletePost(post.id)} className="bg-red-700 hover:bg-red-600 text-white">Supprimer</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default BlogManagementPage;