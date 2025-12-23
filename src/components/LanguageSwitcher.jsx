import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Globe, Check } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

const LanguageSwitcher = () => {
  const { language, switchLanguage, languages } = useLanguage();

  const currentLangObj = languages.find(l => l.code === language) || languages[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="w-auto px-2 text-stone-200 hover:text-amber-500 gap-2">
          <span className="text-lg">{currentLangObj.flag}</span>
          <span className="text-xs uppercase font-bold hidden md:inline-block">{currentLangObj.code}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="bg-stone-900 border-stone-800 max-h-[300px] overflow-y-auto">
        <div className="p-2 text-xs font-semibold text-stone-500 uppercase tracking-wider">
          Changer de langue
        </div>
        <DropdownMenuSeparator className="bg-stone-800" />
        {languages.map((lang) => (
          <DropdownMenuItem 
            key={lang.code}
            onClick={() => switchLanguage(lang.code)}
            className={`flex items-center justify-between text-stone-300 hover:bg-stone-800 cursor-pointer py-2 ${language === lang.code ? 'bg-stone-800/50' : ''}`}
          >
            <div className="flex items-center gap-3">
                <span className="text-xl">{lang.flag}</span>
                <span className={`text-sm ${language === lang.code ? 'text-amber-500 font-bold' : ''}`}>
                    {lang.name}
                </span>
            </div>
            {language === lang.code && <Check className="h-3 w-3 text-amber-500" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageSwitcher;