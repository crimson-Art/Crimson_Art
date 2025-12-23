import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Loader2, Save, Power, Type, Layout, ShoppingBag,
  Users, Shield, Mail, Globe, Palette, Trash2, Search, Settings, Home
} from 'lucide-react';

import { getSettings, updateSetting, uploadFile } from '@/api/settingsApi';
import { useSettings } from '@/contexts/SettingsContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AdminBackgroundManager from '@/components/AdminBackgroundManager';

const SettingSection = ({ title, description, children, icon: Icon }) => (
  <Card className="mb-6 bg-stone-900/80 backdrop-blur-md border-stone-800 text-white">
    <CardHeader className="flex flex-row items-center gap-3 border-b border-stone-800 pb-4">
      {Icon && <div className="p-2 bg-stone-800 rounded-md"><Icon className="h-5 w-5 text-amber-500" /></div>}
      <div>
        <CardTitle className="text-lg">{title}</CardTitle>
        {description && <CardDescription className="text-stone-400 text-xs">{description}</CardDescription>}
      </div>
    </CardHeader>
    <CardContent className="pt-6">{children}</CardContent>
  </Card>
);

const SettingsManagementPage = () => {
  const { toast } = useToast();
  const { settings, refreshSettings } = useSettings();

  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState(null);
  const [localSettings, setLocalSettings] = useState({});
  const [fonts, setFonts] = useState([]);
  const [activeTab, setActiveTab] = useState('general');

  // Initialisation des données locales
  useEffect(() => {
    if (settings) {
      setLocalSettings(settings);
      try {
        const fontsData = settings.fonts_json || "[]";
        setFonts(typeof fontsData === 'string' ? JSON.parse(fontsData) : fontsData);
      } catch (e) {
        setFonts([]);
      }
      setLoading(false);
    }
  }, [settings]);

  const handleChange = (key, value) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async (key, valueOverride) => {
    const value = valueOverride !== undefined ? valueOverride : localSettings[key] || '';
    try {
      setSavingKey(key);
      const { error } = await updateSetting(key, value);
      if (error) throw error;
      if (refreshSettings) await refreshSettings();
      toast({ title: 'Enregistré avec succès' });
    } catch (err) {
      console.error(err);
      toast({ title: 'Erreur lors de l\'enregistrement', variant: 'destructive' });
    } finally {
      setSavingKey(null);
    }
  };

  const handleFontUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setSavingKey('fonts_upload');
      const path = `fonts/${Date.now()}_${file.name.replace(/\s/g, '_')}`;
      const { data, error } = await uploadFile('products', path, file);
      if (error) throw error;

      const newFont = {
        name: file.name.split('.')[0],
        url: data.publicUrl,
        format: file.name.split('.').pop()
      };

      const updatedFonts = [...fonts, newFont];
      setFonts(updatedFonts);
      await handleSave('fonts_json', JSON.stringify(updatedFonts));
      toast({ title: 'Police ajoutée' });
    } catch (err) {
      toast({ title: 'Erreur upload', variant: 'destructive' });
    } finally {
      setSavingKey(null);
    }
  };

  const handleDeleteFont = async (index) => {
    const updated = fonts.filter((_, i) => i !== index);
    setFonts(updated);
    await handleSave('fonts_json', JSON.stringify(updated));
  };

  const renderSaveBtn = (key) => (
    <Button size="sm" onClick={() => handleSave(key)} disabled={savingKey === key} className="bg-amber-600 hover:bg-amber-700">
      {savingKey === key ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-4 w-4" />}
    </Button>
  );

  if (loading) return <div className="h-screen flex items-center justify-center bg-stone-950"><Loader2 className="animate-spin text-amber-500 h-10 w-10" /></div>;

  return (
    <div className="min-h-screen bg-stone-950 text-white p-4 md:p-8 pt-24 relative overflow-hidden">
      <Helmet><title>Paramètres du site</title></Helmet>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Link to="/admin"><Button variant="ghost" size="icon" className="text-stone-400"><ArrowLeft /></Button></Link>
            <h1 className="text-3xl font-bold text-amber-500">Configuration</h1>
          </div>
          <AdminBackgroundManager settingKey="admin_bg_settings" />
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col lg:flex-row gap-8">
          <TabsList className="flex flex-col h-auto bg-stone-900/50 p-2 lg:w-72 shrink-0 border border-stone-800">
            <TabsTrigger value="general" className="w-full justify-start py-3"><Globe className="mr-2 h-4 w-4" /> Général</TabsTrigger>
            <TabsTrigger value="branding" className="w-full justify-start py-3"><Palette className="mr-2 h-4 w-4" /> Marque & Design</TabsTrigger>
            <TabsTrigger value="home" className="w-full justify-start py-3"><Home className="mr-2 h-4 w-4" /> Page d'accueil</TabsTrigger>
            <TabsTrigger value="shop" className="w-full justify-start py-3"><ShoppingBag className="mr-2 h-4 w-4" /> Boutique</TabsTrigger>
            <TabsTrigger value="users" className="w-full justify-start py-3"><Users className="mr-2 h-4 w-4" /> Utilisateurs</TabsTrigger>
            <TabsTrigger value="emails" className="w-full justify-start py-3"><Mail className="mr-2 h-4 w-4" /> Emails</TabsTrigger>
            <TabsTrigger value="seo" className="w-full justify-start py-3"><Search className="mr-2 h-4 w-4" /> SEO & Avancé</TabsTrigger>
            <TabsTrigger value="maintenance" className="w-full justify-start py-3"><Power className="mr-2 h-4 w-4" /> Maintenance</TabsTrigger>
            <TabsTrigger value="fonts" className="w-full justify-start py-3"><Type className="mr-2 h-4 w-4" /> Polices</TabsTrigger>
          </TabsList>

          <div className="flex-grow min-w-0">
            {/* 1. GÉNÉRAL */}
            <TabsContent value="general">
              <SettingSection title="Général" icon={Globe}>
                <Label>Nom du site</Label>
                <div className="flex gap-2 mt-2">
                  <Input value={localSettings.site_name || ''} onChange={(e) => handleChange('site_name', e.target.value)} className="bg-stone-800 border-stone-700 text-white" />
                  {renderSaveBtn('site_name')}
                </div>
              </SettingSection>
            </TabsContent>

            {/* 2. MARQUE & DESIGN */}
            <TabsContent value="branding">
              <SettingSection title="Couleurs & Identité" icon={Palette}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Couleur Primaire</Label>
                    <div className="flex gap-2">
                      <Input type="color" value={localSettings.primary_color || '#f59e0b'} onChange={(e) => handleChange('primary_color', e.target.value)} className="w-12 h-10 p-1" />
                      <Input value={localSettings.primary_color || '#f59e0b'} onChange={(e) => handleChange('primary_color', e.target.value)} className="bg-stone-800 border-stone-700 text-white" />
                      {renderSaveBtn('primary_color')}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Fond des Cartes</Label>
                    <div className="flex gap-2">
                      <Input type="color" value={localSettings.card_bg_color || '#1c1917'} onChange={(e) => handleChange('card_bg_color', e.target.value)} className="w-12 h-10 p-1" />
                      <Input value={localSettings.card_bg_color || '#1c1917'} onChange={(e) => handleChange('card_bg_color', e.target.value)} className="bg-stone-800 border-stone-700 text-white" />
                      {renderSaveBtn('card_bg_color')}
                    </div>
                  </div>
                </div>
              </SettingSection>
            </TabsContent>

            {/* 3. PAGE D'ACCUEIL */}
            <TabsContent value="home">
              <SettingSection title="Page d'accueil" icon={Home}>
                <div className="space-y-4">
                  <Label>Titre Principal (Hero)</Label>
                  <div className="flex gap-2">
                    <Input value={localSettings.hero_title || ''} onChange={(e) => handleChange('hero_title', e.target.value)} className="bg-stone-800 border-stone-700 text-white" />
                    {renderSaveBtn('hero_title')}
                  </div>
                </div>
              </SettingSection>
            </TabsContent>

            {/* 4. BOUTIQUE */}
            <TabsContent value="shop">
              <SettingSection title="Boutique" icon={ShoppingBag}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Couleur des Prix</Label>
                    <div className="flex gap-2">
                      <Input type="color" value={localSettings.product_price_color || '#f59e0b'} onChange={(e) => handleChange('product_price_color', e.target.value)} className="w-12 h-10 p-1" />
                      {renderSaveBtn('product_price_color')}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Fond Bouton Panier</Label>
                    <div className="flex gap-2">
                      <Input type="color" value={localSettings.cart_btn_bg_color || '#f59e0b'} onChange={(e) => handleChange('cart_btn_bg_color', e.target.value)} className="w-12 h-10 p-1" />
                      {renderSaveBtn('cart_btn_bg_color')}
                    </div>
                  </div>
                </div>
              </SettingSection>
            </TabsContent>

            {/* 5. UTILISATEURS */}
            <TabsContent value="users">
              <SettingSection title="Utilisateurs" icon={Users}>
                <div className="flex items-center justify-between p-4 bg-stone-900 border border-stone-800 rounded-lg">
                  <Label>Autoriser l'inscription</Label>
                  <Switch checked={localSettings.allow_registration === 'true'} onCheckedChange={(v) => { handleChange('allow_registration', v ? 'true' : 'false'); handleSave('allow_registration', v ? 'true' : 'false'); }} />
                </div>
              </SettingSection>
            </TabsContent>

            {/* 6. EMAILS */}
            <TabsContent value="emails">
              <SettingSection title="Emails" icon={Mail}>
                <div className="space-y-4">
                  <Label>Email de support</Label>
                  <div className="flex gap-2">
                    <Input value={localSettings.support_email || ''} onChange={(e) => handleChange('support_email', e.target.value)} className="bg-stone-800 border-stone-700 text-white" />
                    {renderSaveBtn('support_email')}
                  </div>
                </div>
              </SettingSection>
            </TabsContent>

            {/* 7. SEO & AVANCÉ */}
            <TabsContent value="seo">
              <SettingSection title="SEO" icon={Search}>
                <div className="space-y-4">
                  <Label>ID Google Analytics</Label>
                  <div className="flex gap-2">
                    <Input value={localSettings.ga_id || ''} onChange={(e) => handleChange('ga_id', e.target.value)} className="bg-stone-800 border-stone-700 text-white" />
                    {renderSaveBtn('ga_id')}
                  </div>
                </div>
              </SettingSection>
            </TabsContent>

            {/* 8. MAINTENANCE */}
            <TabsContent value="maintenance">
              <SettingSection title="Maintenance" icon={Power}>
                <div className="flex items-center justify-between p-4 bg-stone-900 border border-stone-800 rounded-lg">
                  <div>
                    <Label className="text-amber-500 font-bold">Activer le mode maintenance</Label>
                    <p className="text-sm text-stone-500">Le site sera inaccessible au public.</p>
                  </div>
                  <Switch checked={localSettings.maintenance_mode === 'true'} onCheckedChange={(v) => { handleChange('maintenance_mode', v ? 'true' : 'false'); handleSave('maintenance_mode', v ? 'true' : 'false'); }} />
                </div>
              </SettingSection>
            </TabsContent>

            {/* 9. POLICES */}
            <TabsContent value="fonts">
              <SettingSection title="Gestion des Polices" icon={Type}>
                <div className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-stone-900 border border-stone-800 rounded-lg">
                    <div className="space-y-2">
                      <Label>Police des Titres</Label>
                      <Select value={localSettings.font_heading || 'serif'} onValueChange={(val) => { handleChange('font_heading', val); handleSave('font_heading', val); }}>
                        <SelectTrigger className="bg-stone-800 border-stone-700 text-white">
                          <SelectValue placeholder="Choisir" />
                        </SelectTrigger>
                        <SelectContent className="bg-stone-900 text-white border-stone-700">
                          <SelectItem value="serif">Serif (Par défaut)</SelectItem>
                          <SelectItem value="sans-serif">Sans-Serif (Par défaut)</SelectItem>
                          {fonts.map((f, i) => <SelectItem key={i} value={f.name}>{f.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Police du Texte</Label>
                      <Select value={localSettings.font_body || 'sans-serif'} onValueChange={(val) => { handleChange('font_body', val); handleSave('font_body', val); }}>
                        <SelectTrigger className="bg-stone-800 border-stone-700 text-white">
                          <SelectValue placeholder="Choisir" />
                        </SelectTrigger>
                        <SelectContent className="bg-stone-900 text-white border-stone-700">
                          <SelectItem value="serif">Serif</SelectItem>
                          <SelectItem value="sans-serif">Sans-Serif</SelectItem>
                          {fonts.map((f, i) => <SelectItem key={i} value={f.name}>{f.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-stone-800">
                    <Label className="text-amber-500">Uploader une police (.woff2, .ttf)</Label>
                    <Input type="file" accept=".woff,.woff2,.ttf" onChange={handleFontUpload} className="mt-2 bg-stone-800 border-stone-700 text-white cursor-pointer" />

                    <div className="mt-4 space-y-2">
                      {fonts.map((font, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-stone-900 border border-stone-800 rounded-md">
                          <span className="text-sm">{font.name}</span>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteFont(idx)} className="text-red-500 hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </SettingSection>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
};

export default SettingsManagementPage;