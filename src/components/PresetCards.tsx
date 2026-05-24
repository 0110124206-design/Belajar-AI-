import React from "react";
import { PRESET_MATERIALS, PresetMaterial } from "../data/presets";
import { BookOpen, Award, Layers } from "lucide-react";

interface PresetCardsProps {
  onSelect: (material: PresetMaterial) => void;
  selectedTitle?: string;
}

export const PresetCards: React.FC<PresetCardsProps> = ({ onSelect, selectedTitle }) => {
  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <Layers className="w-5 h-5 text-indigo-500" />
        <h3 className="font-bold text-slate-800 text-sm">Atau coba materi kuliah rekomendasi kami:</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PRESET_MATERIALS.map((material) => {
          const isSelected = selectedTitle === material.title;
          return (
            <button
              key={material.title}
              type="button"
              onClick={() => onSelect(material)}
              className={`text-left p-4 rounded-2xl border-2 transition-all duration-300 flex flex-col justify-between h-full group ${
                isSelected
                  ? "border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/20 shadow-md"
                  : "border-slate-100 hover:border-slate-300 hover:shadow-sm bg-white"
              }`}
            >
              <div>
                <span className="text-[10px] uppercase font-extrabold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 tracking-wider">
                  {material.category}
                </span>

                <h4 className="font-extrabold text-slate-800 text-sm mt-3 group-hover:text-indigo-600 transition-colors">
                  {material.title}
                </h4>

                <p className="text-xs text-slate-500 mt-2 font-medium line-clamp-2">
                  {material.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                <span className="flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{material.source}</span>
                </span>
                <span className="text-indigo-600 font-semibold bg-indigo-100/50 px-1.5 py-0.5 rounded">
                  {material.estimatedReadTime}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
