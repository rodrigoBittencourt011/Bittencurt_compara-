import React from 'react';
import { ShoppingListItem } from '../types';
import { ImageIcon, TrashIcon } from './IconComponents';

interface ShoppingListProps {
  items: ShoppingListItem[];
  onRemove: (id: number) => void;
  onToggle: (id: number) => void;
}

const ShoppingList: React.FC<ShoppingListProps> = ({ items, onRemove, onToggle }) => {
  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <ImageIcon className="h-20 w-20 mx-auto text-gray-400" />
        <p className="mt-4 text-gray-600 font-medium">Sua lista está vazia.</p>
        <p className="text-gray-500">Adicione um item para começar!</p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li
          key={item.id}
          className={`flex items-center justify-between p-3 rounded-xl transition-all duration-300 shadow-sm border animate-fade-in-slide-up ${
            item.completed 
              ? 'bg-slate-100 text-gray-400 border-slate-200' 
              : 'bg-white hover:bg-blue-50/50 border-transparent hover:border-blue-200'
          }`}
          style={{ animationDelay: `${index * 50}ms`, opacity: 0 }}
        >
          <div className="flex items-center gap-4 flex-grow cursor-pointer" onClick={() => onToggle(item.id)}>
            <div className="flex-shrink-0 bg-slate-200 rounded-lg h-12 w-12 flex items-center justify-center">
              <ImageIcon className="h-6 w-6 text-gray-500" />
            </div>
            <div className="flex-grow">
              <span className={`font-medium ${item.completed ? 'line-through' : 'text-gray-800'}`}>
                {item.name}
              </span>
              <span className="block text-sm text-gray-500">Quantidade: {item.quantity}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 ml-4">
            <input
              type="checkbox"
              checked={item.completed}
              onChange={() => onToggle(item.id)}
              className="h-6 w-6 rounded-md border-gray-300 bg-slate-200 text-blue-600 focus:ring-2 focus:ring-offset-1 focus:ring-offset-white focus:ring-blue-500 cursor-pointer"
            />
            <button
              onClick={() => onRemove(item.id)}
              className="text-gray-400 hover:text-red-500 p-2 rounded-full hover:bg-red-100 transition-colors"
              aria-label={`Remover ${item.name}`}
            >
              <TrashIcon className="h-5 w-5" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default ShoppingList;