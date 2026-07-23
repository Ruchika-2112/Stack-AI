import React from 'react';
import { X, Star, MapPin, Trash2, ArrowRight } from 'lucide-react';
import { GeoLocation } from '../types/weather';

interface FavoritesModalProps {
  isOpen: boolean;
  onClose: () => void;
  favorites: GeoLocation[];
  onSelectFavorite: (location: GeoLocation) => void;
  onRemoveFavorite: (location: GeoLocation) => void;
}

export const FavoritesModal: React.FC<FavoritesModalProps> = ({
  isOpen,
  onClose,
  favorites,
  onSelectFavorite,
  onRemoveFavorite
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400">
              <Star className="w-5 h-5 fill-amber-500" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                Favorite Cities
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Quick access to your saved locations ({favorites.length})
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content List */}
        <div className="p-4 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 flex-1">
          {favorites.length === 0 ? (
            <div className="py-12 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
              <Star className="w-10 h-10 stroke-slate-300 dark:stroke-slate-700" />
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                No favorite cities saved yet.
              </p>
              <p className="text-xs max-w-xs">
                Search for any city and click the star icon in the search bar to save it here.
              </p>
            </div>
          ) : (
            favorites.map((city) => (
              <div
                key={city.id || `${city.latitude}-${city.longitude}`}
                className="py-3.5 flex items-center justify-between gap-3 group hover:bg-slate-50 dark:hover:bg-slate-800/50 px-3 rounded-2xl transition-colors"
              >
                <button
                  onClick={() => {
                    onSelectFavorite(city);
                    onClose();
                  }}
                  className="flex items-center gap-3 text-left flex-1 cursor-pointer"
                >
                  <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sky-500">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400 block text-base">
                      {city.name}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      {[city.admin1, city.country].filter(Boolean).join(', ')}
                    </span>
                  </div>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      onSelectFavorite(city);
                      onClose();
                    }}
                    className="p-2 text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/60 rounded-xl transition-colors cursor-pointer"
                    title="View weather"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => onRemoveFavorite(city)}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/60 rounded-xl transition-colors cursor-pointer"
                    title="Remove from favorites"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
