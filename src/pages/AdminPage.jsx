import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShoppingBag, 
  Users, 
  FileText, 
  Settings, 
  Store, 
  Globe, 
  Ticket,
  ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';

const AdminPage = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();

  const adminModules = [
    {
      title: "Produits",
      description: "Gérer le catalogue, les stocks et les prix",
      icon: ShoppingBag,
      href: `/${language}/admin/products`,
      color: "text-blue-500"
    },
    {
      title: "Commandes & Utilisateurs",
      description: "Voir les clients et leurs commandes",
      icon: Users,
      href: `/${language}/admin/users`,
      color: "text-green-500"
    },
    {
      title: "Codes Promo",
      description: "Gérer les réductions et offres spéciales",
      icon: Ticket,
      href: `/${language}/admin/promos`,
      color: "text-purple-500"
    },
    {
      title: "Blog",
      description: "Rédiger et publier des articles",
      icon: FileText,
      href: `/${language}/admin/blog`,
      color: "text-orange-500"
    },
    {
      title: "Revendeurs",
      description: "Gérer la liste des boutiques partenaires",
      icon: Store,
      href: `/${language}/admin/retailers`,
      color: "text-pink-500"
    },
    {
      title: "Traductions",
      description: "Modifier les textes du site (FR/EN)",
      icon: Globe,
      href: `/${language}/admin/translations`,
      color: "text-indigo-500"
    },
    {
      title: "Paramètres",
      description: "Configuration générale, bannières, maintenance",
      icon: Settings,
      href: `/${language}/admin/settings`,
      color: "text-gray-500"
    }
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-serif text-amber-500 mb-2">Administration</h1>
          <p className="text-stone-300">Bienvenue dans votre panneau de gestion.</p>
        </div>
        <Button 
          variant="outline" 
          onClick={() => navigate(`/${language}`)}
          className="border-amber-500/50 text-amber-500 hover:bg-amber-500/10"
        >
          <ExternalLink className="mr-2 h-4 w-4" />
          Voir le site
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {adminModules.map((module, index) => {
          const Icon = module.icon;
          return (
            <Link key={index} to={module.href}>
              <Card className="bg-stone-800 border-stone-700 hover:border-amber-500/50 transition-colors h-full cursor-pointer group">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xl font-medium text-white group-hover:text-amber-400 transition-colors">
                    {module.title}
                  </CardTitle>
                  <Icon className={`h-6 w-6 ${module.color}`} />
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-stone-400">
                    {module.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default AdminPage;