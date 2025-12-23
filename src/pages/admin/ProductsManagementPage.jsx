import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, ArrowLeft, Loader2, Package, Upload, X, Save, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { 
  getProducts, 
  getProductById,
  createProduct, 
  updateProduct, 
  deleteProduct, 
  uploadProductImage,
  createProductOption,
  updateProductOption,
  deleteProductOption,
  createProductOptionValue,
  updateProductOptionValue,
  deleteProductOptionValue
} from '@/api/productsApi';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from '@/contexts/LanguageContext';
import { useSettings } from '@/contexts/SettingsContext';
import AdminBackgroundManager from '@/components/AdminBackgroundManager';

const ProductsManagementPage = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form States
  const [seriesType, setSeriesType] = useState('small_series');
  const [category, setCategory] = useState('accessory');
  
  // Image Gallery State
  const [galleryImages, setGalleryImages] = useState([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  
  // Options State
  const [options, setOptions] = useState([]);
  const [deletedOptionIds, setDeletedOptionIds] = useState([]);
  const [deletedValueIds, setDeletedValueIds] = useState([]);

  const { toast } = useToast();
  const { language } = useLanguage();
  const { settings } = useSettings();
  const bgImage = settings['admin_bg_products'];

  useEffect(() => {
    fetchProducts();
  }, []);

  // Reset or Load form state
  useEffect(() => {
    if (!isModalOpen) {
      setGalleryImages([]);
      setNewImageUrl('');
      setSeriesType('small_series');
      setCategory('accessory');
      setOptions([]);
      setDeletedOptionIds([]);
      setDeletedValueIds([]);
    } else if (currentProduct) {
      loadProductDetails(currentProduct.id);
      setSeriesType(currentProduct.series_type || 'small_series');
      setCategory(currentProduct.category || 'accessory');
      
      // Initialize gallery from current product data
      if (Array.isArray(currentProduct.images) && currentProduct.images.length > 0) {
        setGalleryImages(currentProduct.images);
      } else if (currentProduct.image_url) {
        setGalleryImages([currentProduct.image_url]);
      } else {
        setGalleryImages([]);
      }
    }
  }, [isModalOpen, currentProduct]);

  const loadProductDetails = async (id) => {
    const { data, error } = await getProductById(id);
    if (!error && data) {
      setOptions(data.product_options || []);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    const { data, error } = await getProducts();
    if (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les produits.',
        variant: 'destructive',
      });
    } else {
      setProducts(data || []);
    }
    setLoading(false);
  };

  // Gallery Management Handlers
  const handleAddImageUrl = () => {
    if (!newImageUrl.trim()) return;
    setGalleryImages([...galleryImages, newImageUrl.trim()]);
    setNewImageUrl('');
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const { publicUrl, error: uploadError } = await uploadProductImage(file);
      if (uploadError) throw uploadError;
      
      setGalleryImages([...galleryImages, publicUrl]);
      toast({ title: 'Image ajoutée', description: 'Upload réussi.' });
    } catch (err) {
      toast({ title: 'Erreur Upload', description: "L'upload a échoué.", variant: 'destructive' });
    } finally {
      e.target.value = ''; // Reset input
    }
  };

  const handleRemoveImage = (index) => {
    setGalleryImages(galleryImages.filter((_, i) => i !== index));
  };

  // Option Management Handlers
  const addOption = () => {
    setOptions([...options, { 
      id: `temp-${Date.now()}`, 
      name: '', 
      product_option_values: [] 
    }]);
  };

  const removeOption = (index, optionId) => {
    if (!optionId.startsWith('temp-')) {
      setDeletedOptionIds([...deletedOptionIds, optionId]);
    }
    const newOptions = options.filter((_, i) => i !== index);
    setOptions(newOptions);
  };

  const updateOptionName = (index, name) => {
    const newOptions = [...options];
    newOptions[index].name = name;
    setOptions(newOptions);
  };

  const addOptionValue = (optionIndex) => {
    const newOptions = [...options];
    newOptions[optionIndex].product_option_values.push({
      id: `temp-val-${Date.now()}`,
      label: '',
      extra_price: 0
    });
    setOptions(newOptions);
  };

  const removeOptionValue = (optionIndex, valueIndex, valueId) => {
    if (!valueId.startsWith('temp-')) {
      setDeletedValueIds([...deletedValueIds, valueId]);
    }
    const newOptions = [...options];
    newOptions[optionIndex].product_option_values = newOptions[optionIndex].product_option_values.filter((_, i) => i !== valueIndex);
    setOptions(newOptions);
  };

  const updateOptionValue = (optionIndex, valueIndex, field, value) => {
    const newOptions = [...options];
    newOptions[optionIndex].product_option_values[valueIndex][field] = value;
    setOptions(newOptions);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.target);
    
    // Logic for backwards compatibility:
    // 1. Save full array to 'images' column.
    // 2. Save first image of array to 'image_url' (legacy column) so standard lists still work.
    const primaryImage = galleryImages.length > 0 ? galleryImages[0] : '';
    
    const productData = {
      name: formData.get('name'),
      description: formData.get('description'),
      price: parseFloat(formData.get('price')),
      stock: parseInt(formData.get('stock')),
      category: category,
      series_type: seriesType,
      image_url: primaryImage, 
      images: galleryImages 
    };

    let productId = currentProduct?.id;
    let productError = null;

    // 1. Save Product
    if (currentProduct) {
      const { error } = await updateProduct(currentProduct.id, productData);
      productError = error;
    } else {
      const { data, error } = await createProduct(productData);
      if (data) productId = data.id;
      productError = error;
    }

    if (productError) {
      toast({ title: 'Erreur', description: productError.message, variant: 'destructive' });
      setIsSubmitting(false);
      return;
    }

    // 2. Handle Deletions
    for (const id of deletedValueIds) await deleteProductOptionValue(id);
    for (const id of deletedOptionIds) await deleteProductOption(id);

    // 3. Handle Options & Values
    for (const opt of options) {
      let optionId = opt.id;
      
      // Upsert Option
      if (opt.id.startsWith('temp-')) {
        const { data } = await createProductOption({ product_id: productId, name: opt.name });
        if (data) optionId = data.id;
      } else {
        await updateProductOption(opt.id, { name: opt.name });
      }

      // Upsert Values
      for (const val of opt.product_option_values || []) {
        const valueData = { 
          option_id: optionId, 
          label: val.label, 
          extra_price: parseFloat(val.extra_price || 0) 
        };

        if (val.id.startsWith('temp-')) {
          await createProductOptionValue(valueData);
        } else {
          await updateProductOptionValue(val.id, valueData);
        }
      }
    }

    toast({
      title: 'Succès',
      description: currentProduct ? 'Produit mis à jour.' : 'Produit créé.',
    });
    setIsModalOpen(false);
    fetchProducts();
    setIsSubmitting(false);
  };

  const handleDelete = async (id) => {
    const { error } = await deleteProduct(id);
    if (error) {
      toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Succès', description: 'Produit supprimé.' });
      fetchProducts();
    }
  };

  const openNew = () => {
    setCurrentProduct(null);
    setIsModalOpen(true);
  };

  const openEdit = (product) => {
    setCurrentProduct(product);
    setIsModalOpen(true);
  };

  if (loading) return <div className="flex justify-center items-center min-h-screen pt-20 bg-stone-900"><Loader2 className="animate-spin h-10 w-10 text-amber-500" /></div>;

  return (
    <>
      <Helmet>
        <title>Gestion Produits - Admin</title>
      </Helmet>
      <div 
        className="pt-20 min-h-screen bg-stone-900 text-white p-6 relative bg-cover bg-center bg-fixed"
        style={{ backgroundImage: bgImage ? `url(${bgImage})` : undefined }}
      >
        {bgImage && <div className="absolute inset-0 bg-stone-900/90 pointer-events-none" />}
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <Link to={`/${language}/admin`}>
                <Button variant="ghost" className="text-stone-400 hover:text-white"><ArrowLeft className="h-5 w-5" /></Button>
              </Link>
              <h1 className="text-3xl font-serif font-bold text-amber-500">Produits</h1>
            </div>
            
            <div className="flex items-center gap-3">
              <AdminBackgroundManager settingKey="admin_bg_products" />
              <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openNew} className="bg-amber-500 hover:bg-amber-600 text-black font-bold">
                    <Plus className="h-5 w-5 mr-2" /> Ajouter un produit
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-stone-800 border-stone-700 text-white sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{currentProduct ? 'Modifier le produit' : 'Nouveau produit'}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-6 pt-4">
                    
                    {/* Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                           {/* Gallery Manager */}
                          <div className="space-y-2">
                              <label className="text-sm text-stone-400 flex items-center justify-between">
                                  <span>Galerie d'images</span>
                                  <span className="text-xs text-stone-500">{galleryImages.length} image(s)</span>
                              </label>
                              
                              <div className="border border-stone-700 rounded-md p-3 bg-stone-900/50">
                                  {/* List of current images */}
                                  <div className="grid grid-cols-3 gap-2 mb-3 max-h-40 overflow-y-auto scrollbar-thin">
                                      {galleryImages.map((url, idx) => (
                                          <div key={idx} className="relative group aspect-square bg-stone-800 rounded overflow-hidden border border-stone-600">
                                              <img src={url} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                                              <button
                                                  type="button"
                                                  onClick={() => handleRemoveImage(idx)}
                                                  className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                              >
                                                  <X className="h-3 w-3" />
                                              </button>
                                              {idx === 0 && <span className="absolute bottom-0 left-0 right-0 bg-black/60 text-[10px] text-center text-white py-0.5">Principale</span>}
                                          </div>
                                      ))}
                                      {galleryImages.length === 0 && (
                                          <div className="col-span-3 py-4 text-center text-stone-500 text-sm">
                                              Aucune image. Ajoutez-en une ci-dessous.
                                          </div>
                                      )}
                                  </div>

                                  {/* Add Image Controls */}
                                  <div className="space-y-2">
                                      <div className="flex gap-2">
                                          <Input 
                                              placeholder="https://..." 
                                              value={newImageUrl} 
                                              onChange={(e) => setNewImageUrl(e.target.value)}
                                              className="bg-stone-800 border-stone-600 h-8 text-xs"
                                          />
                                          <Button type="button" onClick={handleAddImageUrl} size="sm" variant="secondary" className="h-8">
                                              <Plus className="h-3 w-3" />
                                          </Button>
                                      </div>
                                      <div className="relative">
                                          <label className="flex items-center justify-center gap-2 w-full h-8 bg-stone-800 border border-dashed border-stone-600 rounded text-xs text-stone-400 cursor-pointer hover:bg-stone-700 hover:text-white transition-colors">
                                              <Upload className="h-3 w-3" /> Uploader une image
                                              <Input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                                          </label>
                                      </div>
                                  </div>
                              </div>
                          </div>

                           <div className="space-y-2">
                              <label className="text-sm text-stone-400">Nom</label>
                              <Input name="name" defaultValue={currentProduct?.name} required className="bg-stone-900 border-stone-700" />
                          </div>
                      </div>

                      <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                  <label className="text-sm text-stone-400">Prix (€)</label>
                                  <Input type="number" step="0.01" name="price" defaultValue={currentProduct?.price} required className="bg-stone-900 border-stone-700" />
                              </div>
                              <div className="space-y-2">
                                  <label className="text-sm text-stone-400">Stock</label>
                                  <Input type="number" name="stock" defaultValue={currentProduct?.stock ?? 0} required className="bg-stone-900 border-stone-700" />
                              </div>
                          </div>
                           <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                  <label className="text-sm text-stone-400">Type de Série</label>
                                  <Select value={seriesType} onValueChange={setSeriesType}>
                                      <SelectTrigger className="bg-stone-900 border-stone-700"><SelectValue /></SelectTrigger>
                                      <SelectContent className="bg-stone-900 border-stone-800 text-stone-300">
                                      <SelectItem value="small_series">Petite Série</SelectItem>
                                      <SelectItem value="medium_large_series">Moyenne/Grande</SelectItem>
                                      <SelectItem value="partnership">Partenariat</SelectItem>
                                      </SelectContent>
                                  </Select>
                              </div>
                              <div className="space-y-2">
                                  <label className="text-sm text-stone-400">Catégorie</label>
                                  <Select value={category} onValueChange={setCategory}>
                                      <SelectTrigger className="bg-stone-900 border-stone-700"><SelectValue /></SelectTrigger>
                                      <SelectContent className="bg-stone-900 border-stone-800 text-stone-300">
                                      <SelectItem value="ring">Bague</SelectItem>
                                      <SelectItem value="bracelet">Bracelet</SelectItem>
                                      <SelectItem value="necklace">Collier</SelectItem>
                                      <SelectItem value="accessory">Accessoire</SelectItem>
                                      </SelectContent>
                                  </Select>
                              </div>
                          </div>
                          <div className="space-y-2">
                              <label className="text-sm text-stone-400">Description</label>
                              <Textarea name="description" defaultValue={currentProduct?.description} className="bg-stone-900 border-stone-700 h-20" />
                          </div>
                      </div>
                    </div>

                    {/* Options Management */}
                    <div className="border-t border-stone-700 pt-6">
                      <div className="flex justify-between items-center mb-4">
                          <h3 className="text-lg font-semibold text-white">Variantes & Options</h3>
                          <Button type="button" size="sm" onClick={addOption} variant="outline" className="border-amber-500 text-amber-500 hover:bg-amber-500 hover:text-black">
                              <Plus className="h-4 w-4 mr-2" /> Ajouter une option
                          </Button>
                      </div>

                      <div className="space-y-4">
                          {options.length === 0 && (
                              <p className="text-stone-500 text-sm text-center italic py-2">Aucune option configurée (taille, couleur...).</p>
                          )}
                          {options.map((option, optIdx) => (
                              <div key={option.id} className="bg-stone-900/50 border border-stone-700 rounded-lg p-4">
                                  <div className="flex items-center gap-3 mb-3">
                                      <Input 
                                          placeholder="Nom de l'option (ex: Taille)" 
                                          value={option.name} 
                                          onChange={(e) => updateOptionName(optIdx, e.target.value)}
                                          className="bg-stone-800 border-stone-600 font-bold"
                                      />
                                      <Button type="button" size="icon" variant="ghost" onClick={() => removeOption(optIdx, option.id)} className="text-red-400 hover:text-red-500 hover:bg-red-900/20">
                                          <Trash2 className="h-4 w-4" />
                                      </Button>
                                  </div>
                                  <div className="pl-4 border-l-2 border-stone-700 space-y-2">
                                      {option.product_option_values.map((val, valIdx) => (
                                          <div key={val.id} className="grid grid-cols-[1fr_100px_auto] gap-2 items-center">
                                              <Input 
                                                  placeholder="Valeur (ex: 52)" 
                                                  value={val.label}
                                                  onChange={(e) => updateOptionValue(optIdx, valIdx, 'label', e.target.value)}
                                                  className="bg-stone-800 border-stone-600 h-8 text-sm"
                                              />
                                              <Input 
                                                  type="number" 
                                                  placeholder="+Prix" 
                                                  value={val.extra_price}
                                                  onChange={(e) => updateOptionValue(optIdx, valIdx, 'extra_price', e.target.value)}
                                                  className="bg-stone-800 border-stone-600 h-8 text-sm"
                                                  step="0.01"
                                              />
                                              <Button type="button" size="icon" variant="ghost" onClick={() => removeOptionValue(optIdx, valIdx, val.id)} className="h-8 w-8 text-stone-500 hover:text-red-400">
                                                  <X className="h-3 w-3" />
                                              </Button>
                                          </div>
                                      ))}
                                      <Button type="button" size="sm" variant="link" onClick={() => addOptionValue(optIdx)} className="text-stone-400 hover:text-amber-500 p-0 h-auto text-xs">
                                          + Ajouter une valeur
                                      </Button>
                                  </div>
                              </div>
                          ))}
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-stone-700">
                       <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="border-stone-600 text-stone-300 hover:bg-stone-700">Annuler</Button>
                       <Button type="submit" disabled={isSubmitting} className="bg-amber-500 text-black hover:bg-amber-600">
                         {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                         Enregistrer le produit
                       </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Table of Products */}
          <div className="bg-stone-800/80 backdrop-blur-md rounded-xl border border-stone-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-stone-900/50 text-stone-400 uppercase font-medium">
                  <tr>
                    <th className="px-6 py-4">Produit</th>
                    <th className="px-6 py-4">Série / Cat.</th>
                    <th className="px-6 py-4">Prix</th>
                    <th className="px-6 py-4">Stock</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-700">
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-8 text-center text-stone-500">
                        <Package className="h-12 w-12 mx-auto mb-2 opacity-20" />
                        Aucun produit trouvé
                      </td>
                    </tr>
                  ) : (
                    products.map((product) => (
                      <tr key={product.id} className="hover:bg-stone-800/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-white flex items-center gap-3">
                          {product.image_url ? (
                            <img src={product.image_url} alt={product.name} className="h-10 w-10 rounded object-cover bg-stone-700" />
                          ) : (
                            <div className="h-10 w-10 rounded bg-stone-700 flex items-center justify-center text-stone-500 text-xs">
                               No Img
                            </div>
                          )}
                          {product.name}
                        </td>
                        <td className="px-6 py-4 text-stone-300">
                            <div className="flex flex-col">
                                <span className="text-xs text-amber-500 font-bold">{product.series_type}</span>
                                <span>{product.category}</span>
                            </div>
                        </td>
                        <td className="px-6 py-4 text-amber-500 font-mono">{product.price} €</td>
                        <td className="px-6 py-4 text-stone-300">{product.stock}</td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <Button size="sm" variant="ghost" onClick={() => openEdit(product)} className="h-8 w-8 p-0 text-stone-400 hover:text-amber-500">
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
                                <AlertDialogTitle>Supprimer le produit ?</AlertDialogTitle>
                                <AlertDialogDescription className="text-stone-400">
                                  Cette action est irréversible.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="bg-transparent border-stone-600 text-white hover:bg-stone-700">Annuler</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(product.id)} className="bg-red-600 hover:bg-red-700 text-white">Supprimer</AlertDialogAction>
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

export default ProductsManagementPage;