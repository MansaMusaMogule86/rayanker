
import React, { useState, useRef } from 'react';
import { MOCK_IMAGES } from '../constants';
import { ImageRole, ModelImage } from '../types';
import { geminiService } from '../services/geminiService';
import { 
  Plus, 
  Trash2, 
  Upload, 
  Sparkles, 
  Download, 
  Save, 
  X, 
  Loader2, 
  Image as ImageIcon,
  MessageSquare,
  Settings as SettingsIcon,
  FlaskConical
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Admin: React.FC = () => {
  const [images, setImages] = useState<ModelImage[]>(MOCK_IMAGES);
  const [activeTab, setActiveTab] = useState<'images' | 'inquiries' | 'settings' | 'lab'>('images');

  // Lab State
  const [labPreview, setLabPreview] = useState<string | null>(null);
  const [labBase64, setLabBase64] = useState<string | null>(null);
  const [labMimeType, setLabMimeType] = useState<string | null>(null);
  const [labPrompt, setLabPrompt] = useState('');
  const [labResult, setLabResult] = useState<string | null>(null);
  const [isLabLoading, setIsLabLoading] = useState(false);
  const [labError, setLabError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const deleteImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const handleLabFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLabMimeType(file.type);
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setLabPreview(result);
        setLabBase64(result.split(',')[1]);
        setLabResult(null);
        setLabError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyEdit = async () => {
    if (!labBase64 || !labMimeType || !labPrompt) return;

    setIsLabLoading(true);
    setLabError(null);
    try {
      const resultImageUrl = await geminiService.editImage(labBase64, labMimeType, labPrompt);
      setLabResult(resultImageUrl);
    } catch (err: any) {
      console.error(err);
      setLabError(err.message || "Failed to process editorial edit.");
    } finally {
      setIsLabLoading(false);
    }
  };

  const handleDownload = () => {
    if (!labResult) return;
    const link = document.createElement('a');
    link.href = labResult;
    link.download = `editorial-lab-result-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSaveToPortfolio = () => {
    if (!labResult) return;
    const newImage: ModelImage = {
      id: `lab-${Date.now()}`,
      url: labResult,
      role: ImageRole.EDITORIAL,
      display_order: images.length + 1,
      created_at: new Date().toISOString()
    };
    setImages(prev => [newImage, ...prev]);
    setActiveTab('images');
    // Reset lab
    handleClearLab();
  };

  const handleClearLab = () => {
    setLabPreview(null);
    setLabBase64(null);
    setLabMimeType(null);
    setLabPrompt('');
    setLabResult(null);
    setLabError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const tabs = [
    { id: 'images', label: 'Portfolio', icon: ImageIcon },
    { id: 'lab', label: 'Editorial Lab', icon: FlaskConical },
    { id: 'inquiries', label: 'Inquiries', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ] as const;

  return (
    <div className="pt-32 px-8 max-w-7xl mx-auto min-h-screen pb-24">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h2 className="text-4xl font-serif mb-2 tracking-tight">Editorial Control</h2>
          <p className="text-[10px] opacity-40 uppercase tracking-[0.4em] font-bold">Management Panel</p>
        </motion.div>
        
        <div className="flex gap-8 border-b border-white/10 w-full md:w-auto overflow-x-auto no-scrollbar">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-2 py-4 text-[10px] uppercase tracking-widest transition-all relative flex items-center gap-2 whitespace-nowrap ${activeTab === tab.id ? 'text-white' : 'text-white/40 hover:text-white/60'}`}
            >
              <tab.icon className={`w-3.5 h-3.5 ${tab.id === 'lab' ? 'text-purple-400' : ''}`} />
              <span>{tab.label}</span>
              {tab.id === 'lab' && (
                <span className="text-[7px] bg-purple-500/20 text-purple-400 px-1.5 py-0.5 rounded-full font-bold border border-purple-500/30">AI</span>
              )}
              {activeTab === tab.id && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-px bg-white"
                />
              )}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'images' && (
          <motion.div 
            key="images"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            <div className="border-2 border-dashed border-white/10 rounded-lg aspect-[3/4] flex flex-col items-center justify-center p-8 text-center gap-4 hover:border-white/30 transition-colors cursor-pointer group">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Plus className="w-6 h-6 opacity-40" />
              </div>
              <span className="text-[10px] uppercase tracking-widest opacity-40">Add Editorial Asset</span>
            </div>

            {images.map((img, idx) => (
              <motion.div 
                key={img.id} 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="group relative aspect-[3/4] bg-white/5 rounded-lg overflow-hidden border border-white/10"
              >
                <img src={img.url} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Asset" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity p-6 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <span className="text-[8px] bg-white text-black px-2 py-1 uppercase tracking-tighter font-bold">{img.role}</span>
                    <button onClick={() => deleteImage(img.id)} className="text-white/60 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex flex-col gap-2">
                    <p className="text-[10px] opacity-60">Order: {img.display_order}</p>
                    <button className="text-[10px] uppercase tracking-widest text-white border border-white/30 py-2 hover:bg-white hover:text-black transition-colors">Edit Role</button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {activeTab === 'lab' && (
          <motion.div 
            key="lab"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-6xl mx-auto space-y-12"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Input Section */}
              <div className="space-y-8">
                <div className="flex justify-between items-center">
                  <h3 className="text-[10px] uppercase tracking-[0.4em] opacity-40 font-bold">Source Material</h3>
                  {labPreview && (
                    <button 
                      onClick={handleClearLab}
                      className="text-[10px] uppercase tracking-widest text-white/40 hover:text-white flex items-center gap-2 transition-colors"
                    >
                      <X className="w-3 h-3" /> Clear
                    </button>
                  )}
                </div>
                
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed border-white/10 rounded-lg aspect-[3/4] flex flex-col items-center justify-center relative overflow-hidden transition-all hover:border-white/30 cursor-pointer group ${labPreview ? '' : 'bg-white/5'}`}
                >
                  {labPreview ? (
                    <img src={labPreview} className="w-full h-full object-cover" alt="Preview" />
                  ) : (
                    <div className="text-center p-8 space-y-4">
                      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                        <Upload className="w-8 h-8 opacity-20" />
                      </div>
                      <span className="block text-[10px] uppercase tracking-[0.2em] opacity-40">Upload Base Portrait</span>
                    </div>
                  )}
                  <input type="file" ref={fileInputRef} onChange={handleLabFileUpload} className="hidden" accept="image/*" />
                </div>

                <div className="space-y-6">
                  <div className="space-y-4">
                    <label className="text-[10px] uppercase tracking-[0.3em] opacity-40 font-bold flex items-center gap-2">
                      <Sparkles className="w-3 h-3" /> Creative Direction
                    </label>
                    <textarea 
                      value={labPrompt}
                      onChange={(e) => setLabPrompt(e.target.value)}
                      placeholder="E.g., 'Change the background to a rainy Parisian street at night, enhance the contrast on the tuxedo, add cinematic film grain...'"
                      rows={5}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-6 py-4 text-sm focus:border-white outline-none transition-all resize-none font-sans leading-relaxed placeholder:opacity-20"
                    />
                  </div>
                  
                  <button 
                    onClick={handleApplyEdit}
                    disabled={!labPreview || !labPrompt || isLabLoading}
                    className="w-full py-5 bg-white text-black text-[10px] uppercase tracking-[0.4em] font-bold hover:bg-neutral-200 transition-colors disabled:opacity-20 disabled:cursor-not-allowed shadow-2xl flex items-center justify-center gap-3"
                  >
                    {isLabLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Synthesizing Editorial...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Process Editorial Edit
                      </>
                    )}
                  </button>
                  
                  {labError && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg"
                    >
                      <p className="text-red-500 text-[10px] uppercase tracking-widest text-center flex items-center justify-center gap-2">
                        <X className="w-3 h-3" /> {labError}
                      </p>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Result Section */}
              <div className="space-y-8">
                <h3 className="text-[10px] uppercase tracking-[0.4em] opacity-40 font-bold">Synthesized Result</h3>
                
                <div className="border border-white/10 rounded-lg aspect-[3/4] flex flex-col items-center justify-center bg-black/40 overflow-hidden relative shadow-2xl">
                  {isLabLoading && (
                    <div className="absolute inset-0 z-10 bg-black/80 flex flex-col items-center justify-center p-12 text-center gap-6">
                      <div className="relative">
                        <div className="w-16 h-16 border-t-2 border-white rounded-full animate-spin"></div>
                        <Sparkles className="absolute inset-0 m-auto w-6 h-6 animate-pulse" />
                      </div>
                      <div className="space-y-2">
                        <p className="text-[10px] uppercase tracking-[0.4em] font-bold">AI Narrative Engine</p>
                        <p className="text-[8px] opacity-40 uppercase tracking-widest">Applying cinematic textures & lighting...</p>
                      </div>
                    </div>
                  )}
                  
                  {labResult ? (
                    <div className="space-y-6">
                      <div className="w-full h-full relative group border border-white/10 rounded-lg overflow-hidden aspect-[3/4]">
                        <img src={labResult} className="w-full h-full object-cover" alt="Result" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-4">
                           <button 
                             onClick={handleDownload}
                             className="bg-white text-black px-8 py-3 text-[10px] uppercase tracking-widest font-bold flex items-center gap-2 hover:bg-neutral-200 transition-colors"
                           >
                             <Download className="w-4 h-4" /> Download Asset
                           </button>
                           <button 
                             onClick={handleSaveToPortfolio}
                             className="bg-transparent text-white border border-white/30 px-8 py-3 text-[10px] uppercase tracking-widest font-bold flex items-center gap-2 hover:bg-white hover:text-black transition-colors"
                           >
                             <Save className="w-4 h-4" /> Save to Portfolio
                           </button>
                        </div>
                      </div>
                      
                      <div className="flex gap-4">
                        <button 
                          onClick={handleDownload}
                          className="flex-1 py-4 bg-white/10 border border-white/20 text-white text-[10px] uppercase tracking-[0.3em] font-bold hover:bg-white/20 transition-all flex items-center justify-center gap-2"
                        >
                          <Download className="w-4 h-4" /> Download
                        </button>
                        <button 
                          onClick={handleSaveToPortfolio}
                          className="flex-1 py-4 bg-purple-500/20 border border-purple-500/30 text-purple-400 text-[10px] uppercase tracking-[0.3em] font-bold hover:bg-purple-500/30 transition-all flex items-center justify-center gap-2"
                        >
                          <Save className="w-4 h-4" /> Save to Portfolio
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-6 p-12 text-center">
                      <div className="w-px h-16 bg-gradient-to-b from-transparent via-white/10 to-transparent"></div>
                      <span className="text-[10px] uppercase tracking-[0.4em] opacity-20 italic font-light">Awaiting Creative Input</span>
                    </div>
                  )}
                </div>
                
                <div className="p-8 border border-white/5 bg-white/[0.02] rounded-xl space-y-4">
                  <div className="flex items-center gap-3 opacity-40">
                    <FlaskConical className="w-4 h-4" />
                    <h4 className="text-[10px] uppercase tracking-[0.4em]">AI Lab Protocol</h4>
                  </div>
                  <p className="text-[11px] leading-relaxed opacity-40 font-light italic">
                    The Editorial Lab utilizes Gemini 2.5 Flash Image to interpret textual creative direction and apply it directly to Rayaan's portfolio assets. Use descriptive language for textures, lighting, and environmental contexts.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'inquiries' && (
          <motion.div 
            key="inquiries"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white/5 border border-white/10 rounded-lg p-12"
          >
             <table className="w-full text-left">
                <thead>
                   <tr className="text-[10px] uppercase tracking-widest opacity-30 border-b border-white/5">
                      <th className="pb-6 font-normal">Sender</th>
                      <th className="pb-6 font-normal">Details</th>
                      <th className="pb-6 font-normal">Date</th>
                   </tr>
                </thead>
                <tbody className="text-sm font-light">
                   <tr className="border-b border-white/5 group hover:bg-white/5 transition-colors">
                      <td className="py-8 font-medium">Vogue Paris</td>
                      <td className="py-8 opacity-60">Request for September cover shoot...</td>
                      <td className="py-8 opacity-40 text-[10px] uppercase tracking-widest">Oct 24, 2024</td>
                   </tr>
                </tbody>
             </table>
          </motion.div>
        )}

        {activeTab === 'settings' && (
          <motion.div 
            key="settings"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-2xl bg-white/5 border border-white/10 rounded-lg p-12 space-y-10"
          >
            <div className="space-y-4">
              <label className="text-[10px] uppercase tracking-widest opacity-40 font-bold">Model Name</label>
              <input type="text" defaultValue="Rayaan Ker" className="w-full bg-black/40 border border-white/10 rounded-lg px-6 py-4 text-sm focus:border-white outline-none transition-colors" />
            </div>
            <div className="space-y-4">
              <label className="text-[10px] uppercase tracking-widest opacity-40 font-bold">Public Bio</label>
              <textarea rows={6} className="w-full bg-black/40 border border-white/10 rounded-lg px-6 py-4 text-sm focus:border-white outline-none transition-colors resize-none" defaultValue="Defined by a sharp, architectural presence..."></textarea>
            </div>
            <button className="w-full py-5 bg-white text-black text-[10px] uppercase tracking-[0.3em] font-bold hover:bg-gray-200 transition-colors shadow-xl">
              Update Profile
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Admin;
