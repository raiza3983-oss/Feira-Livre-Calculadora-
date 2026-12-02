import React, { useState } from 'react';
import { Waves, Layers3, Apple, Sprout } from 'lucide-react';
import { CURSO_DB, buscarTermoCurso } from '../cursoDatabase';

import IdentificarSolo from './IdentificarSolo';
import { FruitPostharvestScreen } from './FruitPostharvestScreen';
import IdentificarOrganico from './IdentificarOrganico';
import { IdentificarMarinha } from './IdentificarMarinha';

const traduzirTermoCurso = (termo: string) => buscarTermoCurso(termo)?.significado || termo;

interface SpeciesIdentifierScreenProps {
  onSelectSpeciesForPricing?: (speciesName: string, avgPrice: number) => void;
}

export const SpeciesIdentifierScreen: React.FC<SpeciesIdentifierScreenProps> = () => {
  const [moduloAtivo, setModuloAtivo] = useState<'marinha' | 'solo' | 'frutas' | 'organico'>('marinha');

  return (
    <div
      className="space-y-5 pb-12"
      data-curso-nome={CURSO_DB.nome}
      data-curso-termo={traduzirTermoCurso('component')}
    >
      {/* Cabeçalho Principal com Seletor de Módulos */}
      <div
        className={`rounded-3xl p-5 sm:p-6 shadow-xl border text-white transition-colors ${
          moduloAtivo === 'marinha'
            ? 'bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 border-sky-800/60'
            : moduloAtivo === 'solo'
              ? 'bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 border-amber-800/60'
              : moduloAtivo === 'frutas'
                ? 'bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-900 border-emerald-800/60'
                : 'bg-gradient-to-br from-lime-950 via-emerald-950 to-slate-900 border-lime-800/60'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <div
                className={`p-1.5 rounded-lg border ${
                  moduloAtivo === 'marinha'
                    ? 'bg-sky-500/20 text-sky-400 border-sky-400/30'
                    : moduloAtivo === 'solo'
                      ? 'bg-amber-500/20 text-amber-400 border-amber-400/30'
                      : moduloAtivo === 'frutas'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                        : 'bg-lime-500/20 text-lime-300 border-lime-400/30'
                }`}
              >
                {moduloAtivo === 'marinha' ? (
                  <Waves size={22} />
                ) : moduloAtivo === 'solo' ? (
                  <Layers3 size={22} />
                ) : moduloAtivo === 'frutas' ? (
                  <Apple size={22} />
                ) : (
                  <Sprout size={22} />
                )}
              </div>
              <h2 className="text-xl font-black tracking-tight text-white">
                {moduloAtivo === 'marinha'
                  ? 'Identificar Marinha'
                  : moduloAtivo === 'solo'
                    ? 'Identificação de Solos Brasileiros (SiBCS)'
                    : moduloAtivo === 'frutas'
                      ? 'Identificação de Frutas & Guia de Pós-Colheita'
                      : 'Identificar Orgânico'}
              </h2>
            </div>
            <p className="text-xs text-slate-200/80 max-w-2xl leading-relaxed">
              {moduloAtivo === 'marinha'
                ? 'Espaço dedicado à identificação marinha, pronto para receber suas colunas e conteúdos.'
                : moduloAtivo === 'solo'
                  ? 'Visão computacional offline para perfis de solo, tabela de frações granulométricas (Matacão à Argila), 13 ordens do SiBCS e histórico local.'
                  : moduloAtivo === 'frutas'
                    ? 'Reconhecimento visual offline com TensorFlow.js para frutas brasileiras e cultivares, temperaturas (°C), umidade relativa (%), prazos de conservação e guia pós-colheita validados.'
                    : 'Guia interativo de cultivo orgânico com seleção por menus temáticos, orientações de manejo, colheita, compostagem e registro de reflexões salvo localmente.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex flex-wrap p-1 bg-black/40 backdrop-blur-md rounded-2xl border border-white/20 w-full sm:w-auto shadow-inner gap-1">
              <button
                type="button"
                id="btn-selecionar-marinha"
                onClick={() => setModuloAtivo('marinha')}
                className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer ${
                  moduloAtivo === 'marinha'
                    ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/40 ring-2 ring-sky-300/40'
                    : 'text-sky-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <Waves size={15} />
                Identificar Marinha
              </button>

              <button
                type="button"
                id="btn-selecionar-solo"
                onClick={() => setModuloAtivo('solo')}
                className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer ${
                  moduloAtivo === 'solo'
                    ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/40 ring-2 ring-amber-400/40'
                    : 'text-amber-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <Layers3 size={15} />
                Identificar Solo
              </button>

              <button
                type="button"
                id="btn-selecionar-frutas"
                onClick={() => setModuloAtivo('frutas')}
                className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer ${
                  moduloAtivo === 'frutas'
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/40 ring-2 ring-emerald-400/40'
                    : 'text-emerald-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <Apple size={15} />
                Identificar Fruta
              </button>

              <button
                type="button"
                id="btn-selecionar-organico"
                onClick={() => setModuloAtivo('organico')}
                className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer ${
                  moduloAtivo === 'organico'
                    ? 'bg-lime-600 text-white shadow-lg shadow-lime-600/40 ring-2 ring-lime-400/40'
                    : 'text-lime-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <Sprout size={15} />
                Identificar Orgânico
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* PÁGINA 1: IDENTIFICAR MARINHA */}
      {moduloAtivo === 'marinha' && <IdentificarMarinha />}

      {/* PÁGINA 2: IDENTIFICAR SOLO */}
      {moduloAtivo === 'solo' && <IdentificarSolo />}

      {/* PÁGINA 3: IDENTIFICAR FRUTA */}
      {moduloAtivo === 'frutas' && <FruitPostharvestScreen />}

      {/* PÁGINA 4: IDENTIFICAR ORGÂNICO */}
      {moduloAtivo === 'organico' && <IdentificarOrganico />}
    </div>
  );
};
