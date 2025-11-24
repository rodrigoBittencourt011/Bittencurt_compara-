import React, { useState, useEffect, useRef } from 'react';
import { PlusIcon, ScaleIcon } from './IconComponents';
import { generateProductImage, getUnitSuggestion } from '../services/geminiService';
import { Loader } from './Loader';

interface AddItemFormProps {
  onAddItem: (item: { name: string; quantity: number }) => void;
}

const AddItemForm: React.FC<AddItemFormProps> = ({ onAddItem }) => {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState<boolean>(false);
  const [suggestedUnit, setSuggestedUnit] = useState<string | null>(null);
  const debounceTimeout = useRef<number | null>(null);

  useEffect(() => {
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }
    
    if (name.trim().length > 2) {
      debounceTimeout.current = window.setTimeout(() => {
        setIsGeneratingImage(true);
        Promise.all([
          generateProductImage(name.trim()),
          getUnitSuggestion(name.trim())
        ]).then(([imageUrl, unit]) => {
          setImagePreview(imageUrl);
          setSuggestedUnit(unit);
          setIsGeneratingImage(false);
        });
      }, 750);
    } else {
        setImagePreview(null);
        setSuggestedUnit(null);
    }

    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, [name]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      const finalName = suggestedUnit 
        ? `${name.trim()} (${suggestedUnit})` 
        : name.trim();
        
      onAddItem({ name: finalName, quantity });
      setName('');
      setQuantity(1);
      setImagePreview(null);
      setSuggestedUnit(null);
    }
  };

  return (
    <div className="mb-6">
      <form onSubmit={handleSubmit} className="flex gap-3">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Adicionar item..."
          className="flex-grow p-3 bg-slate-100 border border-slate-300 rounded-lg text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm"
          aria-label="Nome do item"
        />
        <div className="relative">
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            min="0.1"
            step="0.1"
            className="w-24 p-3 bg-slate-100 border border-slate-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm"
            aria-label="Quantidade"
          />
          {suggestedUnit && (
              <div className="absolute -right-1 -top-2 bg-blue-500 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1 animate-fade-in-slide-up" style={{ animationDuration: '0.3s' }}>
                <ScaleIcon className="h-3 w-3" />
                {suggestedUnit}
              </div>
          )}
        </div>
        <button
          type="submit"
          className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white p-3 rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all flex items-center justify-center shadow-md hover:shadow-lg transform hover:-translate-y-px"
          aria-label="Adicionar item"
        >
          <PlusIcon className="h-6 w-6" />
        </button>
      </form>

      {(isGeneratingImage || imagePreview) && (
        <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center min-h-[120px]">
          {isGeneratingImage ? (
            <div className="text-center">
              <Loader />
              <p className="text-sm text-gray-500 mt-2">Gerando imagem...</p>
            </div>
          ) : (
            imagePreview && (
              <img 
                src={imagePreview} 
                alt={`Visualização de ${name}`}
                className="w-28 h-28 object-cover rounded-lg shadow-sm animate-fade-in-slide-up"
                style={{ animationDuration: '0.4s' }}
              />
            )
          )}
        </div>
      )}
    </div>
  );
};

export default AddItemForm;