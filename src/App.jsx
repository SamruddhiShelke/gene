import React, { useState, useRef } from 'react';
import { Sparkles, Brain, Gift, Moon, Camera, Download, Shuffle, Globe, Check, Loader2, User } from 'lucide-react';

const DEFAULT_PLACEHOLDER = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&h=600&auto=format&fit=crop";

const DESIGN_THEMES = {
  1: "bg-gradient-to-br from-indigo-600 to-violet-700 text-white shadow-xl shadow-indigo-900/20",
  2: "bg-gradient-to-tr from-emerald-600 to-teal-700 text-white shadow-xl shadow-emerald-900/20",
  3: "bg-gradient-to-bl from-rose-500 to-orange-500 text-white shadow-xl shadow-rose-900/20",
  4: "bg-white text-slate-800 shadow-md border border-slate-200"
};

const LAYOUTS = {
  1: "flex-col items-center text-center",
  2: "flex-row items-center text-left gap-8",
  3: "flex-col-reverse items-center text-center gap-6"
};

const LANGUAGES = {
  'EN': 'English', 'HI': 'हिन्दी', 'MR': 'मराठी', 'BN': 'বাংলা', 'TE': 'తెలుగు', 
  'TA': 'தமிழ்', 'GU': 'ગુજરાતી', 'KN': 'ಕನ್ನಡ', 'ML': 'മലയാളം', 'PA': 'ਪੰਜਾਬੀ', 
  'OR': 'ଓଡ଼ିଆ'
};

export default function App() {
  const [step, setStep] = useState('INTRO');
  const [category, setCategory] = useState(null);
  const [currentImage, setCurrentImage] = useState(DEFAULT_PLACEHOLDER);
  const [showPhoto, setShowPhoto] = useState(true);
  const [generatedMessage, setGeneratedMessage] = useState('');
  const [fromName, setFromName] = useState('');
  const [selectedDesign, setSelectedDesign] = useState(1);
  const [selectedLayout, setSelectedLayout] = useState(1);
  const [lang, setLang] = useState('EN');
  const [customPrompt, setCustomPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const generatorFileRef = useRef(null);
  const captureRef = useRef(null);
  const [previousMessages, setPreviousMessages] = useState([]);

  const contentData = {
    'THOUGHT': { title: "Thought", icon: <Brain size={24}/>, prompt: "Reflective and deep thought about " },
    'CELEBRATION': { title: "Celebration", icon: <Gift size={24}/>, prompt: "Warm, heartfelt celebration message for " },
    'SYMPATHY': { title: "Sympathy", icon: <Moon size={24}/>, prompt: "Deeply comforting and respectful message for " }
  };

  const generateMessage = async () => {
    if (!customPrompt.trim()) return;
    setIsGenerating(true);
    setGeneratedMessage('');

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
      
      const systemInstruction = `You are a world-class, empathetic message generator. 
      Generate a VERY SHORT, PUNCHY, AND IMPACTFUL ${contentData[category].title} message in ${LANGUAGES[lang]}. 
      Prompt: "${customPrompt}".
      IMPORTANT:
      1. Keep the message under 2 sentences. Be concise.
      2. Do not repeat previous messages: ${JSON.stringify(previousMessages)}.
      3. Focus on the emotional intent of the prompt (e.g., if birthday, celebrate them; if promotion, congratulate career growth).
      4. Avoid generic filler. Do not include quotes.`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: systemInstruction }] }] })
      });

      const data = await response.json();
      const message = data.candidates?.[0]?.content?.parts?.[0]?.text || "Couldn't generate a message.";
      const cleanMessage = message.replace(/^["']|["']$/g, '').trim();
      
      setGeneratedMessage(cleanMessage);
      setPreviousMessages(prev => [cleanMessage, ...prev].slice(0, 5));
    } catch (err) {
      setGeneratedMessage("Error generating message. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (step === 'INTRO') return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-8 flex flex-col justify-center items-center">
      <h1 className="text-6xl md:text-8xl font-black mb-6">GENE</h1>
      <p className="text-2xl text-slate-400 mb-12">Deep messages, instantly.</p>
      <button onClick={() => setStep('DASHBOARD')} className="bg-indigo-600 px-12 py-4 rounded-full font-bold hover:bg-indigo-500 transition">Get Started</button>
      <p className="text-slate-600 text-xs mt-8">Gene can make mistakes.</p>
    </div>
  );

  if (step === 'DASHBOARD') return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12">
      <h2 className="text-3xl font-black mb-10 max-w-5xl mx-auto">Choose your module</h2>
      <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6">
        {Object.entries(contentData).map(([key, val]) => (
          <button key={key} onClick={() => { setCategory(key); setStep('GENERATOR'); }} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:border-indigo-300 transition text-left flex flex-col gap-4">
            <div className="text-indigo-600 bg-indigo-50 w-12 h-12 rounded-2xl flex items-center justify-center">{val.icon}</div>
            <h3 className="font-bold text-xl">{val.title}</h3>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      <header className="max-w-6xl mx-auto mb-8 flex justify-between items-center">
        <h1 className="text-2xl font-black tracking-tight text-slate-900">GENE / <span className="text-indigo-600">{contentData[category].title}</span></h1>
        <button onClick={() => setStep('DASHBOARD')} className="text-slate-400 hover:text-slate-900 font-bold">Back</button>
      </header>

      <main className="max-w-6xl mx-auto grid lg:grid-cols-3 gap-8">
        <section className="bg-white p-6 rounded-3xl border border-slate-100 h-fit space-y-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4 bg-slate-100 p-2 rounded-2xl">
            <Globe size={18} className="text-slate-500 ml-2"/>
            <select className="bg-transparent flex-1 font-bold outline-none cursor-pointer" value={lang} onChange={(e) => setLang(e.target.value)}>
                {Object.entries(LANGUAGES).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
            </select>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => generatorFileRef.current.click()} className="col-span-2 py-4 border-2 border-dashed border-indigo-100 rounded-2xl flex items-center justify-center gap-2 text-indigo-600 hover:bg-indigo-50 transition">
              <Camera size={18} /> Change Photo
            </button>
            <div className="col-span-2 bg-slate-100 rounded-2xl p-1 flex">
              <button onClick={() => setShowPhoto(true)} className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 font-bold text-sm transition-all ${showPhoto ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}>
                {showPhoto && <Check size={16}/>} Show Photo
              </button>
              <button onClick={() => setShowPhoto(false)} className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 font-bold text-sm transition-all ${!showPhoto ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}>
                {!showPhoto && <Check size={16}/>} No Photo
              </button>
            </div>
          </div>
          <input type="file" ref={generatorFileRef} className="hidden" accept="image/*" onChange={(e) => {
            const file = e.target.files[0];
            if(file) { const reader = new FileReader(); reader.onloadend = () => setCurrentImage(reader.result); reader.readAsDataURL(file); }
          }} />

          <textarea 
            rows="3"
            placeholder="Type your prompt here..." 
            className="w-full p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none" 
            onChange={(e) => setCustomPrompt(e.target.value)} 
          />
          
          <div className="flex items-center gap-2 bg-slate-100 p-4 rounded-xl border border-slate-200">
            <User size={18} className="text-slate-400"/>
            <input 
              type="text" 
              placeholder="From (Optional)..." 
              className="bg-transparent flex-1 outline-none" 
              onChange={(e) => setFromName(e.target.value)}
            />
          </div>

          <button onClick={generateMessage} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition" disabled={isGenerating}>
            {isGenerating ? <Loader2 className="animate-spin" /> : <><Sparkles size={20} /> Generate Message</>}
          </button>
          
          <button onClick={() => { setSelectedDesign(prev => (prev % 4) + 1); setSelectedLayout(prev => (prev % 3) + 1); }} className="w-full bg-slate-100 text-slate-600 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-200 transition">
            <Shuffle size={20} /> Shuffle Visuals
          </button>
        </section>

        {}
        <section className="lg:col-span-2 flex flex-col gap-8">
          <div ref={captureRef} className={`bg-white p-6 md:p-10 rounded-3xl border border-slate-100 flex transition-all shadow-sm ${showPhoto ? LAYOUTS[selectedLayout] : "flex-col items-center text-center"}`}>
            {showPhoto && (
              <div className="w-40 h-40 shrink-0 rounded-full overflow-hidden border-4 border-slate-50 shadow-inner">
                <img src={currentImage} alt="Persona" className="w-full h-full object-cover" />
              </div>
            )}
            <div className={`w-full p-8 rounded-3xl transition-all shadow-lg ${DESIGN_THEMES[selectedDesign]}`}>
              <p className="font-serif text-2xl md:text-3xl font-bold leading-tight flex flex-col items-center justify-center text-center">
                {generatedMessage ? (
                  <>
                    <span className="mb-4">{generatedMessage}</span>
                    {fromName && <span className="text-lg md:text-xl font-normal opacity-80 italic">- From {fromName}</span>}
                  </>
                ) : "Your message will appear here after generation."}
              </p>
            </div>
          </div>
            
          <div className="flex gap-4 justify-center">
            <button onClick={async () => {
              setIsCapturing(true);
              const script = document.createElement('script');
              script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
              script.onload = async () => {
                try {
                  const canvas = await window.html2canvas(captureRef.current, { backgroundColor: '#ffffff', scale: 2 });
                  const a = document.createElement('a');
                  a.href = canvas.toDataURL('image/jpeg', 1.0);
                  a.download = `gene-card-${Date.now()}.jpg`;
                  a.click();
                } catch (err) { console.error("Capture failed", err); }
                finally { setIsCapturing(false); }
              };
              document.head.appendChild(script);
            }} className="bg-indigo-600 text-white px-8 py-4 rounded-full font-bold flex items-center gap-2 shadow-lg hover:bg-indigo-700 transition">
              <Download size={18} /> {isCapturing ? 'Generating...' : 'Download JPG'}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}