
import React, { useState, useEffect, useRef } from 'react';

// ==========================================
// INTERFACES E TIPAGENS (ESTRUTURA DE DADOS)
// ==========================================

interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

interface Note {
  author: string;
  text: string;
  timestamp: number;
  type?: 'user' | 'system';
}

interface Tag {
  id: string;
  text: string;
  color: string;
}

interface PhaseHistory {
  phaseName: string;
  durationMs: number;
  color: string;
  timestamp: number;
}

interface Card {
  id: string;
  title: string; // Nome da pessoa (Lead)
  phaseName: string;
  createdAt: number;
  phaseUpdatedAt: number; // Controle de quando entrou na fase atual
  data: {
    cpf: string;
    email: string;
    source: string;
    // Validações da Fase Mariana
    jusbrasil: 'nada encontrado' | 'OK!' | 'Problemas' | null;
    hasCertificate: boolean | null;
    // Status Bancários
    banks: {
        pan: 'Bloqueio Interno' | 'Sem bloqueio' | null;
        daycoval: 'Bloqueio Interno' | 'Sem bloqueio' | null;
        c6: 'Bloqueio Interno' | 'Sem bloqueio' | null;
    };
    phone: string;
    marketTime: string;
  };
  checklist: ChecklistItem[];
  notes: Note[];
  tags: Tag[];
  history: PhaseHistory[];
}

// ==========================================
// COMPONENTES AUXILIARES (UI REUTILIZÁVEL)
// ==========================================

// Campo de texto que alterna entre leitura e edição (Read-First)
interface EditableFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (val: string) => void;
  type?: 'text' | 'email' | 'tel';
  validate?: (val: string) => boolean;
  errorMessage?: string;
  isDarkMode: boolean;
}

const EditableField: React.FC<EditableFieldProps> = ({ label, value, placeholder, onChange, type = 'text', validate, errorMessage, isDarkMode }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) inputRef.current.focus();
  }, [isEditing]);

  useEffect(() => { setTempValue(value); }, [value]);

  const handleBlur = () => {
    const isValid = validate ? validate(tempValue) : true;
    if (isValid || !tempValue) {
      setIsEditing(false);
      if (tempValue !== value) onChange(tempValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleBlur();
    if (e.key === 'Escape') { setTempValue(value); setIsEditing(false); }
  };

  const isValid = validate ? validate(tempValue) : true;
  const displayValue = value || placeholder || '—';
  
  const labelColor = isDarkMode ? 'text-slate-400' : 'text-slate-500';
  const textColor = isDarkMode ? 'text-slate-200' : 'text-slate-900';
  const inputBg = isDarkMode ? 'bg-neutral-800' : 'bg-white';
  const hoverBg = isDarkMode ? 'hover:bg-neutral-800' : 'hover:bg-slate-100';
  const borderFocus = isDarkMode ? 'border-[#DD971E]' : 'border-[#233F93]';

  return (
    <div className="group mb-6 last:mb-0">
      <label className={`block text-[10px] font-black ${labelColor} mb-1.5 uppercase tracking-widest`}>{label}</label>
      {isEditing ? (
        <div>
            <input
              ref={inputRef}
              type={type}
              value={tempValue}
              onChange={(e) => setTempValue(e.target.value)}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              className={`w-full ${inputBg} text-sm font-semibold ${textColor} border-b ${!isValid && tempValue ? 'border-red-500' : borderFocus} py-1.5 px-0 outline-none transition-all`}
              placeholder={placeholder}
            />
             {!isValid && tempValue && errorMessage && (
                <span className="text-[9px] text-red-500 mt-1 block font-medium">{errorMessage}</span>
             )}
        </div>
      ) : (
        <div 
          onClick={() => setIsEditing(true)}
          className={`text-[13px] py-1.5 -ml-2 pl-2 rounded-lg border border-transparent ${hoverBg} cursor-pointer transition-all truncate flex items-center justify-between group/val ${!value ? 'text-slate-500 italic' : `${textColor} font-semibold`}`}
        >
          <span>{displayValue}</span>
          <i className={`fas fa-pencil-alt text-[9px] opacity-0 group-hover/val:opacity-40 transition-opacity ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}></i>
        </div>
      )}
    </div>
  );
};

// Seletor dropdown editável
interface EditableSelectProps {
  label: string;
  value: string;
  options: string[];
  onChange: (val: string) => void;
  isDarkMode: boolean;
}

const EditableSelect: React.FC<EditableSelectProps> = ({ label, value, options, onChange, isDarkMode }) => {
    const labelColor = isDarkMode ? 'text-slate-400' : 'text-slate-500';
    const textColor = isDarkMode ? 'text-slate-200' : 'text-slate-700';
    const hoverBg = isDarkMode ? 'hover:bg-neutral-800 hover:border-neutral-700' : 'hover:bg-slate-100 hover:border-slate-200';
    const optionBg = isDarkMode ? 'bg-neutral-800 text-slate-200' : 'bg-white text-slate-700';

    return (
        <div className="group mb-6 last:mb-0">
            <label className={`block text-[10px] font-black ${labelColor} mb-1.5 uppercase tracking-widest`}>{label}</label>
            <div className="relative">
                <select 
                    value={value} 
                    onChange={(e) => onChange(e.target.value)}
                    className={`w-full bg-transparent text-[13px] font-semibold ${textColor} py-1.5 pl-2 -ml-2 border border-transparent ${hoverBg} rounded-lg cursor-pointer appearance-none outline-none transition-all pr-8`}
                >
                    {options.map(opt => (
                        <option key={opt} value={opt} className={optionBg}>{opt}</option>
                    ))}
                </select>
                <i className={`fas fa-chevron-down absolute right-2 top-1/2 -translate-y-1/2 text-[8px] pointer-events-none ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}></i>
            </div>
        </div>
    );
};

// ==========================================
// COMPONENTE PRINCIPAL (APP)
// ==========================================

const App: React.FC = () => {
  // --- Estados de Controle Global ---
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<'kanban' | 'dashboard'>('kanban'); 
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [dropTargetPhase, setDropTargetPhase] = useState<string | null>(null);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [newNote, setNewNote] = useState('');
  const [newTagText, setNewTagText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreatingLead, setIsCreatingLead] = useState(false);
  
  // --- Estado do Formulário de Novo Lead ---
  const [newLeadData, setNewLeadData] = useState({
      title: '',
      cpf: '',
      email: '',
      phone: '',
      marketTime: '',
      source: 'Instagram'
  });

  const currentUser = "Consultor Master";

  // --- Definições de Identidade Visual ---
  const BRAND_BLUE = '#233F93';
  const BRAND_YELLOW = '#DD971E';
  
  // Configuração das Fases do Kanban
  const phases = [
    { name: 'FASE DA MARIANA', color: '#DB2777' }, 
    { name: 'CONSULTA AOS BANCOS', color: '#6366F1' },
    { name: 'ENTREVISTA', color: '#F59E0B' },
    { name: 'ENVIAR CONTRATO', color: '#8B5CF6' },
    { name: 'CONTRATO ENVIADO', color: '#3B82F6' },
    { name: 'CONTRATO ASSINADO', color: '#10B981' },
    { name: 'FINALIZADO', color: '#10B981' }, 
    { name: 'RECUSADO', color: '#EF4444' }
  ];

  const trackedPhases = ["FASE DA MARIANA", "CONSULTA AOS BANCOS", "ENTREVISTA", "ENVIAR CONTRATO"];

  // Opções de selects
  const sourceOptions = ["Instagram", "Facebook", "Pesquisa Google", "Anuncio Google", "TikTok", "Linkedin", "Indicação"];
  const jusbrasilOptions = ["nada encontrado", "OK!", "Problemas"];
  const bankStatusOptions = ["Sem bloqueio", "Bloqueio Interno"];

  // --- Banco de Dados Local (Cards) ---
  const [cards, setCards] = useState<Card[]>([]);

  useEffect(() => {
    if (cards.length === 0) {
      setCards([
        {
          id: 'ID-882',
          title: 'Ricardo Alcantara',
          phaseName: 'FASE DA MARIANA',
          createdAt: Date.now() - 172800000,
          phaseUpdatedAt: Date.now() - 3600000,
          data: {
            cpf: '123.456.789-00',
            email: 'ricardo@exemplo.com',
            source: 'Anuncio Google',
            jusbrasil: 'OK!',
            hasCertificate: true,
            phone: '(11) 98877-6655',
            marketTime: '5 anos',
            banks: { pan: 'Sem bloqueio', daycoval: 'Bloqueio Interno', c6: 'Sem bloqueio' }
          },
          checklist: [],
          notes: [
            { author: 'Sistema', text: 'Lead criado via integração Webhook.', timestamp: Date.now() - 172800000, type: 'system' },
            { author: 'Consultor Master', text: 'Perfil promissor, verificar pendências judiciais.', timestamp: Date.now() - 86400000, type: 'user' }
          ],
          tags: [{ id: 't1', text: 'Hot Lead', color: 'indigo' }],
          history: []
        }
      ]);
    }
  }, []);

  // --- Funções Utilitárias ---
  const toggleTheme = () => setIsDarkMode(!isDarkMode);
  
  // Algoritmo de Validação de CPF
  const validateCPF = (cpf: string) => {
    const cleanCPF = cpf.replace(/\D/g, '');
    if (cleanCPF.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(cleanCPF)) return false;

    let sum = 0;
    let remainder;

    for (let i = 1; i <= 9; i++) sum = sum + parseInt(cleanCPF.substring(i - 1, i)) * (11 - i);
    remainder = (sum * 10) % 11;
    if ((remainder === 10) || (remainder === 11)) remainder = 0;
    if (remainder !== parseInt(cleanCPF.substring(9, 10))) return false;

    sum = 0;
    for (let i = 1; i <= 10; i++) sum = sum + parseInt(cleanCPF.substring(i - 1, i)) * (12 - i);
    remainder = (sum * 10) % 11;
    if ((remainder === 10) || (remainder === 11)) remainder = 0;
    if (remainder !== parseInt(cleanCPF.substring(10, 11))) return false;

    return true;
  };

  // Máscara de CPF
  const formatCPF = (v: string) => {
    let value = v.replace(/\D/g, '');
    if (value.length > 11) value = value.slice(0, 11);
    return value
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2');
  };

  // Máscara de Telefone
  const formatPhone = (v: string) => {
    let value = v.replace(/\D/g, '');
    if (value.length > 11) value = value.slice(0, 11);
    return value
      .replace(/^(\d{2})(\d)/g, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2');
  };

  const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  
  const getPhaseIcon = (p: string) => {
    if (p.includes('MARIANA')) return 'fa-clipboard-user';
    if (p.includes('BANCOS')) return 'fa-building-columns';
    if (p.includes('ENTREVISTA')) return 'fa-comments';
    if (p.includes('CONTRATO')) return 'fa-file-signature';
    return 'fa-circle-nodes';
  };

  const formatDuration = (ms: number) => {
    const min = Math.floor(ms / 60000);
    const hrs = Math.floor(min / 60);
    const days = Math.floor(hrs / 24);
    if (days > 0) return `${days}d ${hrs % 24}h`;
    if (hrs > 0) return `${hrs}h ${min % 60}m`;
    return `${min}m`;
  };

  const getTimeInPhase = (t: number) => formatDuration(Date.now() - t);

  const filteredCards = cards.filter(card => {
    if (activeTab !== 'kanban') return false; 
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return card.title.toLowerCase().includes(q) || card.data.cpf.includes(q) || card.id.includes(q);
  });

  const handleUpdateCardField = (id: string, field: string, value: any) => {
    setCards(prev => prev.map(c => {
      if (c.id === id) {
        const updated = { ...c, data: { ...c.data, [field]: value } };
        if (selectedCard?.id === id) setSelectedCard(updated);
        return updated;
      }
      return c;
    }));
  };

  const handleUpdateBankStatus = (id: string, bank: keyof Card['data']['banks'], value: any) => {
    setCards(prev => prev.map(c => {
        if (c.id === id) {
            const updated = { ...c, data: { ...c.data, banks: { ...c.data.banks, [bank]: value } } };
            if (selectedCard?.id === id) setSelectedCard(updated);
            return updated;
        }
        return c;
    }));
  };

  const handleUpdateCardStatus = (id: string, newStatus: string) => {
    setCards(prev => prev.map(c => {
      if (c.id === id && c.phaseName !== newStatus) {
        const now = Date.now();
        const historyItem = { phaseName: c.phaseName, durationMs: now - c.phaseUpdatedAt, color: phases.find(p => p.name === c.phaseName)?.color || '#94a3b8', timestamp: c.phaseUpdatedAt };
        const updated = { ...c, phaseName: newStatus, phaseUpdatedAt: now, notes: [{ author: 'Sistema', text: `Movido para "${newStatus}"`, timestamp: now, type: 'system' as const }, ...c.notes], history: [...c.history, historyItem] };
        if (selectedCard?.id === id) setSelectedCard(updated);
        return updated;
      }
      return c;
    }));
  };

  const addNote = () => {
    if (!newNote.trim() || !selectedCard) return;
    const note = { author: currentUser, text: newNote, timestamp: Date.now(), type: 'user' as const };
    const updated = { ...selectedCard, notes: [note, ...selectedCard.notes] };
    setCards(prev => prev.map(c => c.id === selectedCard.id ? updated : c));
    setSelectedCard(updated);
    setNewNote('');
  };

  const handleDragStart = (e: React.DragEvent, id: string) => { e.dataTransfer.setData('cardId', id); setDraggedCardId(id); };
  const handleDrop = (e: React.DragEvent, targetPhase: string) => {
    e.preventDefault();
    handleUpdateCardStatus(e.dataTransfer.getData('cardId'), targetPhase);
    setDraggedCardId(null); setDropTargetPhase(null);
  };

  const confirmCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    const { title, cpf, email, phone, source } = newLeadData;
    if (!title || !cpf || !email || !phone || !source) {
        alert("Por favor, preencha todos os campos obrigatórios (*).");
        return;
    }
    if (!validateCPF(cpf)) {
        alert("O CPF informado é inválido. Por favor, verifique os números.");
        return;
    }
    if (!isValidEmail(email)) {
        alert("Por favor, insira um e-mail válido.");
        return;
    }
    const now = Date.now();
    const newCard: Card = {
      id: `ID-${Math.floor(Math.random() * 9000) + 1000}`, 
      title: newLeadData.title, 
      phaseName: phases[0].name, 
      createdAt: now, 
      phaseUpdatedAt: now,
      data: { ...newLeadData, jusbrasil: null, hasCertificate: null, banks: { pan: null, daycoval: null, c6: null } },
      checklist: [], 
      notes: [{ author: 'Sistema', text: 'Lead criado manualmente.', timestamp: now, type: 'system' }], 
      tags: [], 
      history: []
    };
    setCards([newCard, ...cards]);
    setIsCreatingLead(false);
    setSelectedCard(newCard); 
    setNewLeadData({ title: '', cpf: '', email: '', phone: '', marketTime: '', source: 'Instagram' });
  };

  const getBankStatus = (banks: Card['data']['banks']) => {
      if (banks.daycoval === 'Bloqueio Interno' || banks.c6 === 'Bloqueio Interno') return { label: 'Bloqueio', color: 'red' };
      if (!banks.pan && !banks.daycoval && !banks.c6) return { label: 'Em Análise', color: 'slate' };
      return { label: 'Liberado', color: 'emerald' };
  };

  const bgMain = isDarkMode ? 'bg-[#121212]' : 'bg-[#F8FAFC]';
  const bgCard = isDarkMode ? 'bg-[#1E1E1E]' : 'bg-white';
  const borderSubtle = isDarkMode ? 'border-neutral-800' : 'border-slate-200';
  const textMuted = isDarkMode ? 'text-slate-400' : 'text-slate-500';
  const bgBrand = isDarkMode ? `bg-[${BRAND_YELLOW}]` : `bg-[${BRAND_BLUE}]`;
  const textBrand = isDarkMode ? `text-[${BRAND_YELLOW}]` : `text-[${BRAND_BLUE}]`;

  return (
    <div className={`min-h-screen flex flex-col font-sans overflow-hidden transition-colors duration-300 ${bgMain} ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
      
      {/* 1. CABEÇALHO (NAVBAR) */}
      <nav className={`${bgCard} border-b ${borderSubtle} px-6 py-2 flex items-center justify-between sticky top-0 z-40 h-[50px]`}>
        <div className="flex items-center gap-3">
          <div className={`w-6 h-6 rounded flex items-center justify-center shadow-sm ${bgBrand} ${isDarkMode ? 'text-black' : 'text-white'}`}><i className="fas fa-check text-[10px]"></i></div>
          <span className="text-xs font-bold tracking-tight">OKfy <span className={`${textMuted} font-normal`}>| Workspace A</span></span>
        </div>
        
        <div className="flex-1 max-w-lg mx-auto px-6 hidden md:block">
           <div className="relative group">
              <i className={`fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-[10px] ${textMuted}`}></i>
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Buscar leads..." className={`w-full ${isDarkMode ? 'bg-neutral-800' : 'bg-slate-50'} border ${borderSubtle} rounded-full py-1.5 pl-8 pr-4 text-[10px] outline-none transition-all focus:border-opacity-50`} />
           </div>
        </div>

        <div className="flex items-center gap-3">
            <button onClick={toggleTheme} className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-500/10"><i className={`fas ${isDarkMode ? 'fa-sun text-yellow-400' : 'fa-moon'}`}></i></button>
            <div className={`hidden lg:flex p-0.5 rounded-lg border ${borderSubtle} ${isDarkMode ? 'bg-neutral-800' : 'bg-slate-50'}`}>
                <button onClick={() => setActiveTab('dashboard')} className={`px-3 py-1 rounded-md text-[10px] font-bold ${activeTab === 'dashboard' ? `${bgCard} ${textBrand} shadow-sm` : `${textMuted}`}`}>Dashboard</button>
                <button onClick={() => setActiveTab('kanban')} className={`px-3 py-1 rounded-md text-[10px] font-bold ${activeTab === 'kanban' ? `${bgCard} ${textBrand} shadow-sm` : `${textMuted}`}`}>Kanban</button>
            </div>
            <button onClick={() => setIsCreatingLead(true)} className={`px-3 py-1.5 rounded-md text-[10px] font-bold shadow-md ${bgBrand} ${isDarkMode ? 'text-black' : 'text-white'}`}>+ Novo Lead</button>
        </div>
      </nav>

      {/* 2. CONTEÚDO PRINCIPAL */}
      <main className="flex-1 overflow-hidden flex relative">
        {activeTab === 'dashboard' ? (
           <div className="w-full flex items-center justify-center p-8 text-center opacity-40"><i className="fas fa-chart-pie text-6xl mb-4"></i></div>
        ) : (
          <div className="flex-1 flex gap-6 overflow-x-auto p-6 items-start scrollbar-thin">
            {phases.map((phase, idx) => (
              <div key={idx} className={`min-w-[280px] w-[280px] flex flex-col h-full rounded-2xl border p-1 ${isDarkMode ? 'bg-neutral-900/50 border-neutral-800' : 'bg-slate-100/50 border-slate-200'}`} onDragOver={(e) => { e.preventDefault(); setDropTargetPhase(phase.name); }} onDrop={(e) => handleDrop(e, phase.name)}>
                <div className="flex items-center justify-between px-3 py-2 border-b border-transparent">
                  <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full" style={{ backgroundColor: phase.color }}></div><span className="text-[10px] font-black uppercase tracking-wider">{phase.name}</span></div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${isDarkMode ? 'bg-neutral-800' : 'bg-white'}`}>{filteredCards.filter(c => c.phaseName === phase.name).length}</span>
                </div>
                <div className={`flex-1 overflow-y-auto px-2 pb-2 rounded-xl ${dropTargetPhase === phase.name ? 'ring-2 ring-indigo-300 ring-dashed' : ''}`}>
                  <div className="space-y-3 mt-2">
                    {filteredCards.filter(c => c.phaseName === phase.name).map(card => (
                      <div key={card.id} draggable onDragStart={(e) => handleDragStart(e, card.id)} onClick={() => setSelectedCard(card)} className={`${bgCard} p-3 rounded-lg border ${borderSubtle} shadow-sm cursor-pointer hover:shadow-md transition-all`}>
                        <h4 className="font-bold text-sm mb-1">{card.title}</h4>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-50/5 mt-2">
                           <div className={`text-[10px] ${textMuted}`}><i className="far fa-clock mr-1"></i>{getTimeInPhase(card.phaseUpdatedAt)}</div>
                           <span className="text-[9px] font-bold opacity-60">{card.data.source}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* 3. MODAL DE CADASTRO */}
      {isCreatingLead && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsCreatingLead(false)}></div>
              <div className={`${bgCard} w-full max-w-lg rounded-xl shadow-2xl relative overflow-hidden border ${borderSubtle} flex flex-col animate-in zoom-in-95 duration-200`}>
                  <div className={`p-4 border-b ${borderSubtle} flex justify-between items-center bg-inherit`}>
                      <h2 className="text-sm font-black uppercase tracking-widest">Adicionar Novo Lead</h2>
                      <button onClick={() => setIsCreatingLead(false)} className={`${textMuted} hover:text-slate-200 transition-colors`}><i className="fas fa-times"></i></button>
                  </div>
                  
                  <form onSubmit={confirmCreateLead} className="p-6 space-y-5 overflow-y-auto max-h-[80vh]">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="md:col-span-2">
                              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Nome Completo *</label>
                              <input type="text" required value={newLeadData.title} onChange={e => setNewLeadData({...newLeadData, title: e.target.value})} className={`w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500 ${isDarkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-slate-300'}`} placeholder="Ex: João Silva" />
                          </div>
                          
                          <div>
                              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">CPF *</label>
                              <input type="text" required value={newLeadData.cpf} onChange={e => setNewLeadData({...newLeadData, cpf: formatCPF(e.target.value)})} className={`w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500 ${isDarkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-slate-300'} ${newLeadData.cpf && !validateCPF(newLeadData.cpf) ? 'border-red-500' : ''}`} placeholder="000.000.000-00" />
                          </div>

                          <div>
                              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Telefone *</label>
                              <input type="tel" required value={newLeadData.phone} onChange={e => setNewLeadData({...newLeadData, phone: formatPhone(e.target.value)})} className={`w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500 ${isDarkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-slate-300'}`} placeholder="(00) 00000-0000" />
                          </div>

                          <div className="md:col-span-2">
                              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">E-mail *</label>
                              <input type="email" required value={newLeadData.email} onChange={e => setNewLeadData({...newLeadData, email: e.target.value})} className={`w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500 ${isDarkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-slate-300'}`} placeholder="email@exemplo.com" />
                          </div>

                          <div>
                              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Origem do Lead *</label>
                              <select required value={newLeadData.source} onChange={e => setNewLeadData({...newLeadData, source: e.target.value})} className={`w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500 ${isDarkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-slate-300'}`}>
                                  {sourceOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                              </select>
                          </div>

                          <div>
                              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Tempo de Mercado (Opcional)</label>
                              <input type="text" value={newLeadData.marketTime} onChange={e => setNewLeadData({...newLeadData, marketTime: e.target.value})} className={`w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500 ${isDarkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-slate-300'}`} placeholder="Ex: 2 anos" />
                          </div>
                      </div>

                      <div className="flex justify-end gap-3 pt-4">
                          <button type="button" onClick={() => setIsCreatingLead(false)} className={`px-4 py-2 text-xs font-bold ${textMuted} hover:text-slate-200 transition-colors`}>Descartar</button>
                          <button type="submit" className={`px-8 py-2.5 rounded-lg text-xs font-black uppercase tracking-widest shadow-lg hover:opacity-90 transition-opacity ${bgBrand} ${isDarkMode ? 'text-black' : 'text-white'}`}>Criar Lead</button>
                      </div>
                  </form>
              </div>
          </div>
      )}

      {/* 4. MODAL EXPANDIDO (DETALHES DO CARD) */}
      {selectedCard && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 md:p-6">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setSelectedCard(null)}></div>
          
          <div className={`${bgCard} w-full h-full md:h-[80vh] lg:max-w-[1200px] md:rounded-2xl shadow-2xl relative overflow-hidden flex flex-col border ${borderSubtle}`}>
             
            <header className={`h-16 shrink-0 border-b ${borderSubtle} flex items-center justify-between px-8 bg-inherit`}>
               <input type="text" value={selectedCard.title} onChange={(e) => {const t = e.target.value; setCards(prev => prev.map(c => c.id === selectedCard.id ? {...c, title: t} : c)); setSelectedCard({...selectedCard, title: t})}} className="text-2xl font-black bg-transparent outline-none flex-1 tracking-tight" />
               <button onClick={() => setSelectedCard(null)} className="w-9 h-9 rounded-full hover:bg-slate-100/10 flex items-center justify-center transition-colors"><i className="fas fa-times text-slate-400"></i></button>
            </header>

            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
                
                {/* COLUNA ESQUERDA: INFORMAÇÕES DO LEAD (REFATORADA) */}
                <div className={`w-full lg:w-[320px] p-8 overflow-y-auto border-r ${borderSubtle} flex flex-col`}>
                   
                   {/* Lista de Campos - Design Limpo sem títulos de seção */}
                   <div className="flex-1">
                        <EditableField label="E-mail Principal" value={selectedCard.data.email} onChange={(v) => handleUpdateCardField(selectedCard.id, 'email', v)} type="email" placeholder="E-mail não informado" validate={isValidEmail} isDarkMode={isDarkMode} />
                        <EditableField label="Telefone para Contato" value={selectedCard.data.phone} onChange={(v) => handleUpdateCardField(selectedCard.id, 'phone', formatPhone(v))} type="tel" placeholder="Telefone não informado" isDarkMode={isDarkMode} />
                        <EditableField 
                            label="Documento (CPF)" 
                            value={selectedCard.data.cpf} 
                            onChange={(v) => handleUpdateCardField(selectedCard.id, 'cpf', formatCPF(v))} 
                            placeholder="CPF não informado" 
                            validate={validateCPF}
                            errorMessage="CPF inválido"
                            isDarkMode={isDarkMode} 
                        />
                        <EditableField label="Experiência de Mercado" value={selectedCard.data.marketTime} onChange={(v) => handleUpdateCardField(selectedCard.id, 'marketTime', v)} placeholder="Não informado" isDarkMode={isDarkMode} />
                        <EditableSelect label="Canal de Origem" value={selectedCard.data.source} options={sourceOptions} onChange={(v) => handleUpdateCardField(selectedCard.id, 'source', v)} isDarkMode={isDarkMode} />
                   </div>

                   {/* Resumo de Validações - Rodapé da Coluna */}
                   <div className={`mt-10 pt-8 border-t ${borderSubtle}`}>
                       <h3 className={`text-[11px] font-black uppercase tracking-[0.2em] mb-5 flex items-center gap-2 ${textMuted}`}><i className="fas fa-fingerprint text-[10px]"></i> Verificações</h3>
                       <div className={`space-y-4 p-5 rounded-2xl border ${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-slate-50 border-slate-100 shadow-inner'}`}>
                           <div className="flex items-center justify-between text-[11px] font-bold"><span className={textMuted}>Jusbrasil</span><span className={`${selectedCard.data.jusbrasil === 'OK!' ? 'text-emerald-500' : 'text-rose-500'}`}>{selectedCard.data.jusbrasil || 'Pendente'}</span></div>
                           <div className="flex items-center justify-between text-[11px] font-bold"><span className={textMuted}>Score Bancário</span>{(() => { const s = getBankStatus(selectedCard.data.banks); return <span className={`text-${s.color}-500`}>{s.label}</span> })()}</div>
                       </div>
                   </div>
                </div>

                {/* COLUNA CENTRAL */}
                <div className={`flex-1 flex flex-col border-r ${borderSubtle} ${isDarkMode ? 'bg-neutral-900/20' : 'bg-slate-50/50'}`}>
                   <div className={`px-6 py-4 border-b ${borderSubtle} ${bgCard} flex items-center gap-3 shadow-sm z-10`}>
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-[10px] shadow-sm" style={{ backgroundColor: phases.find(p => p.name === selectedCard.phaseName)?.color }}><i className={`fas ${getPhaseIcon(selectedCard.phaseName)}`}></i></div>
                      <span className="text-[12px] font-black uppercase tracking-widest">{selectedCard.phaseName}</span>
                   </div>

                   <div className={`${bgCard} border-b ${borderSubtle} p-8`}>
                        {selectedCard.phaseName === 'FASE DA MARIANA' ? (
                            <div className="space-y-8">
                                <div className="space-y-4">
                                    <h4 className={`text-[10px] font-black uppercase tracking-widest ${textMuted}`}>1. Consulta Jurídica</h4>
                                    <div className="flex flex-wrap gap-3">
                                        {jusbrasilOptions.map(opt => (
                                            <button key={opt} onClick={() => handleUpdateCardField(selectedCard.id, 'jusbrasil', opt)} className={`px-5 py-2.5 rounded-xl text-xs font-black border transition-all ${selectedCard.data.jusbrasil === opt ? (opt === 'OK!' ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-rose-500 border-rose-500 text-white shadow-lg shadow-rose-500/20') : `bg-transparent border-slate-200 ${isDarkMode ? 'hover:border-slate-600' : 'hover:border-slate-400'}`}`}>{opt}</button>
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-4 pt-6 border-t border-slate-100/10">
                                    <h4 className={`text-[10px] font-black uppercase tracking-widest ${textMuted}`}>2. Certificado Profissional</h4>
                                    <button onClick={() => handleUpdateCardField(selectedCard.id, 'hasCertificate', !selectedCard.data.hasCertificate)} className={`flex items-center gap-3 px-5 py-2.5 rounded-xl text-xs font-black border transition-all ${selectedCard.data.hasCertificate ? 'bg-indigo-500 border-indigo-500 text-white shadow-lg shadow-indigo-500/20' : `border-slate-200 ${isDarkMode ? 'hover:border-slate-600' : 'hover:border-slate-400'}`}`}><i className="fas fa-graduation-cap"></i> {selectedCard.data.hasCertificate ? 'Certificado Validado' : 'Validar Certificado'}</button>
                                </div>
                            </div>
                        ) : selectedCard.phaseName === 'CONSULTA AOS BANCOS' ? (
                             <div className="space-y-4">
                                 {['pan', 'daycoval', 'c6'].map(bank => (
                                     <div key={bank} className={`flex items-center justify-between p-4 rounded-2xl border ${isDarkMode ? 'border-neutral-800 bg-neutral-800/50' : 'border-slate-100 bg-white shadow-sm'}`}>
                                         <span className="text-xs font-black uppercase tracking-widest">{bank}</span>
                                         <div className="flex gap-2">
                                            {bankStatusOptions.map(opt => (
                                                <button key={opt} onClick={() => handleUpdateBankStatus(selectedCard.id, bank as any, opt)} className={`px-4 py-1.5 rounded-lg text-[10px] font-black border transition-all ${selectedCard.data.banks[bank as any] === opt ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-slate-200'}`}>{opt}</button>
                                            ))}
                                         </div>
                                     </div>
                                 ))}
                             </div>
                        ) : <div className="text-center py-10 text-xs italic opacity-30 tracking-widest uppercase">Processamento Padrão</div>}
                   </div>

                   <div className="flex-1 overflow-y-auto p-8 space-y-6">
                       {selectedCard.notes.map((note, idx) => (
                          <div key={idx} className={`flex ${note.type === 'system' ? 'justify-center' : 'justify-start gap-4'}`}>
                             {note.type === 'system' ? (
                                <span className={`text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full border ${borderSubtle} ${textMuted} bg-inherit`}>{note.text}</span>
                             ) : (
                                <>
                                   <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-black shadow-md shrink-0 ${bgBrand} ${isDarkMode ? 'text-black' : 'text-white'}`}>{note.author[0]}</div>
                                   <div className={`max-w-[85%] p-4 rounded-3xl rounded-tl-none border ${borderSubtle} ${bgCard} shadow-sm`}>
                                      <div className="flex justify-between gap-6 mb-2"><span className="text-[11px] font-black uppercase tracking-wider">{note.author}</span><span className={`text-[10px] ${textMuted} font-medium`}>{new Date(note.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span></div>
                                      <p className="text-[13px] leading-relaxed font-medium">{note.text}</p>
                                   </div>
                                </>
                             )}
                          </div>
                       ))}
                   </div>
                   
                   <div className={`p-6 border-t ${borderSubtle} flex gap-3 bg-inherit`}>
                       <input type="text" value={newNote} onChange={(e) => setNewNote(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addNote()} placeholder="Adicionar nota interna..." className={`flex-1 text-[13px] font-medium bg-transparent outline-none px-4 border ${borderSubtle} rounded-2xl focus:ring-1 focus:ring-indigo-500/50 transition-all`} />
                       <button onClick={addNote} className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform active:scale-95 ${bgBrand} ${isDarkMode ? 'text-black' : 'text-white'}`}><i className="fas fa-paper-plane text-sm"></i></button>
                   </div>
                </div>

                {/* COLUNA DIREITA */}
                <div className={`w-full lg:w-[280px] p-8 flex flex-col gap-8 ${isDarkMode ? 'bg-[#121212]' : 'bg-slate-50'}`}>
                   <div className={`p-6 rounded-3xl border shadow-sm space-y-5 ${bgCard} ${borderSubtle}`}>
                       <div className="space-y-2">
                           <label className={`text-[10px] font-black uppercase tracking-widest ${textMuted}`}>Fluxo de Trabalho</label>
                           <div className="relative">
                               <select value={selectedCard.phaseName} onChange={(e) => handleUpdateCardStatus(selectedCard.id, e.target.value)} className="w-full bg-transparent border border-slate-200/50 rounded-xl px-3 py-2.5 text-xs font-bold outline-none appearance-none pr-8">
                                   {phases.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}
                               </select>
                               <i className="fas fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-[9px] opacity-40"></i>
                           </div>
                       </div>
                       <button onClick={() => { const idx = phases.findIndex(p => p.name === selectedCard.phaseName); if(idx < phases.length - 1) handleUpdateCardStatus(selectedCard.id, phases[idx+1].name); }} className={`w-full py-3 rounded-xl text-xs font-black uppercase tracking-widest shadow-xl transition-all hover:translate-y-[-1px] active:translate-y-[1px] ${bgBrand} ${isDarkMode ? 'text-black' : 'text-white'}`}><span>Próxima Etapa</span><i className="fas fa-arrow-right ml-2"></i></button>
                   </div>

                   <div className={`border-t pt-8 ${borderSubtle}`}>
                        <span className={`block text-[10px] font-black uppercase tracking-widest mb-4 ${textMuted}`}>Métricas de Tempo</span>
                        <div className={`flex w-full h-2 rounded-full overflow-hidden mb-5 ${isDarkMode ? 'bg-neutral-800' : 'bg-slate-200 shadow-inner'}`}>
                            {selectedCard.history.filter(h => trackedPhases.includes(h.phaseName)).map((h, i) => (
                                <div key={i} className="h-full" style={{ width: '25%', backgroundColor: h.color }} title={`${h.phaseName}: ${formatDuration(h.durationMs)}`}></div>
                            ))}
                            {trackedPhases.includes(selectedCard.phaseName) && <div className="h-full flex-1 animate-pulse" style={{ backgroundColor: phases.find(p => p.name === selectedCard.phaseName)?.color }}></div>}
                        </div>
                        <div className="space-y-3">
                            {selectedCard.history.filter(h => trackedPhases.includes(h.phaseName)).map((h, i) => (
                                <div key={i} className="flex justify-between text-[11px] font-bold opacity-50"><span>{h.phaseName}</span><span className="font-mono">{formatDuration(h.durationMs)}</span></div>
                            ))}
                            <div className={`flex justify-between text-[11px] font-black p-3 rounded-xl ${isDarkMode ? 'bg-neutral-800' : 'bg-white shadow-sm'}`}><span>Total na Fase</span><span className="font-mono">{getTimeInPhase(selectedCard.phaseUpdatedAt)}</span></div>
                        </div>
                   </div>

                   <div className={`border-t pt-8 mt-auto ${borderSubtle}`}>
                        <span className={`block text-[10px] font-black uppercase tracking-widest mb-3 ${textMuted}`}>Categorias</span>
                        <div className="flex flex-wrap gap-2 mb-4">
                            {selectedCard.tags.map(tag => <span key={tag.id} className="px-3 py-1 text-[10px] font-black rounded-lg bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 uppercase tracking-wider">{tag.text}</span>)}
                        </div>
                        <div className="relative">
                            <input type="text" value={newTagText} onChange={e => setNewTagText(e.target.value)} onKeyDown={e => {if(e.key === 'Enter' && newTagText.trim() && selectedCard) { const t = {id: Date.now().toString(), text: newTagText, color: 'indigo'}; setSelectedCard({...selectedCard, tags: [...selectedCard.tags, t]}); setCards(prev => prev.map(c => c.id === selectedCard.id ? {...c, tags: [...c.tags, t]} : c)); setNewTagText(''); }}} placeholder="Nova tag..." className={`w-full text-[11px] font-bold bg-transparent border ${borderSubtle} rounded-xl px-3 py-2 outline-none focus:border-indigo-500/50 transition-all`} />
                            <i className="fas fa-plus absolute right-3 top-1/2 -translate-y-1/2 text-[10px] opacity-30"></i>
                        </div>
                   </div>
                </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
