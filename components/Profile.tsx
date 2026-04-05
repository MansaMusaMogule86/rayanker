
import React, { useState, useRef, useEffect } from 'react';
import { INITIAL_PROFILE, MOCK_IMAGES } from '../constants';
import { ImageRole } from '../types';
import { geminiService } from '../services/geminiService';
import { Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

const Profile: React.FC = () => {
  const [videos, setVideos] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<Record<string, string>>({});

  const heroImage = MOCK_IMAGES.find(img => img.role === ImageRole.HERO);
  const faceImage = MOCK_IMAGES.find(img => img.role === ImageRole.FACE);
  const editorialStoryImage = MOCK_IMAGES.find(img => img.role === ImageRole.EDITORIAL);
  const tailoringPortraitImage = MOCK_IMAGES.find(img => img.role === ImageRole.TAILORING);
  const runwayImage = MOCK_IMAGES.find(img => img.role === ImageRole.RUNWAY);
  const abstractImage = MOCK_IMAGES.find(img => img.role === ImageRole.ABSTRACT);

  const fetchAsBase64 = async (url: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (e) {
      console.error("Base64 conversion failed", e);
      return "";
    }
  };

  /**
   * generateIntro - Generates a cinematic video from a portfolio asset using Veo.
   * Explicitly typed aspectRatio to match the expected union in geminiService.
   */
  const generateIntro = async (id: string, prompt: string, imageUrl: string, aspectRatio: '9:16' | '16:9' = '9:16') => {
    if (videos[id] || loading[id]) return;

    // API Key Selection Check for Veo
    try {
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      if (!hasKey) {
        await (window as any).aistudio.openSelectKey();
        // Proceeding assuming success as per guidelines
      }
    } catch (e) {
      console.warn("API Key selection check failed, attempting to proceed anyway", e);
    }

    try {
      setLoading(prev => ({ ...prev, [id]: 'Initializing Narrative...' }));
      const base64 = await fetchAsBase64(imageUrl);
      
      setLoading(prev => ({ ...prev, [id]: 'Synthesizing Cinematic Sequence...' }));
      const videoUrl = await geminiService.generateVideo(prompt, base64, aspectRatio);
      
      setVideos(prev => ({ ...prev, [id]: videoUrl }));
      setLoading(prev => ({ ...prev, [id]: '' }));
    } catch (error: any) {
      console.error("Video generation failed:", error);
      
      // Handle "Requested entity was not found" by prompting for key again
      if (error.message?.includes("Requested entity was not found")) {
        setLoading(prev => ({ ...prev, [id]: 'API Key Required' }));
        await (window as any).aistudio.openSelectKey();
      } else {
        setLoading(prev => ({ ...prev, [id]: 'Generation Failed' }));
      }
      
      setTimeout(() => setLoading(prev => ({ ...prev, [id]: '' })), 3000);
    }
  };

  // Defining explicit interface for MediaWrapper to avoid type widening issues with string literals
  interface MediaWrapperProps {
    id: string;
    image: string;
    prompt: string;
    aspectRatio?: '9:16' | '16:9';
    className: string;
    objectPosition?: string;
    imgScale?: string;
  }

  const MediaWrapper: React.FC<MediaWrapperProps> = ({ 
    id, image, prompt, aspectRatio = '9:16', className, objectPosition = 'center', imgScale = 'scale-100' 
  }) => {
    const isLoading = !!loading[id];
    const videoRef = useRef<HTMLVideoElement>(null);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [progress, setProgress] = useState(0);

    const cinematicMessages = [
      "Initializing Narrative Engine...",
      "Analyzing Visual Composition...",
      "Synthesizing Cinematic Sequence...",
      "Applying Temporal Textures...",
      "Rendering Editorial Motion...",
      "Finalizing Narrative Arc..."
    ];

    useEffect(() => {
      let interval: any;
      if (isLoading) {
        let index = 0;
        setLoadingMessage(cinematicMessages[0]);
        setProgress(5);
        
        interval = setInterval(() => {
          index = (index + 1) % cinematicMessages.length;
          setLoadingMessage(cinematicMessages[index]);
          setProgress(prev => Math.min(prev + 15, 95));
        }, 3000);
      } else {
        setProgress(0);
      }
      return () => clearInterval(interval);
    }, [isLoading]);

    const handleMouseEnter = () => {
      if (videoRef.current) {
        videoRef.current.play().catch(e => console.warn("Playback failed", e));
      }
    };

    const handleMouseLeave = () => {
      if (videoRef.current) {
        videoRef.current.pause();
      }
    };

    return (
      <div 
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`relative group ${className} bg-neutral-900 overflow-hidden cursor-pointer`}
      >
        {videos[id] ? (
          <video 
            ref={videoRef}
            src={videos[id]} 
            className="w-full h-full object-cover" 
            loop 
            muted 
            playsInline 
          />
        ) : (
          <img 
            src={image} 
            className={`w-full h-full object-cover transition-all duration-700 ${objectPosition} ${imgScale}`} 
            alt={id} 
            referrerPolicy="no-referrer"
          />
        )}

        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 z-20 bg-black/90 flex flex-col items-center justify-center p-12 text-center">
            <div className="relative mb-8">
              <div className="w-16 h-16 border-t-2 border-white/20 rounded-full animate-spin"></div>
              <Sparkles className="absolute inset-0 m-auto w-6 h-6 animate-pulse text-white" />
            </div>
            
            <div className="space-y-4 w-full max-w-[200px]">
              <div className="space-y-1">
                <p className="text-[10px] uppercase tracking-[0.4em] font-bold text-white">AI Narrative Engine</p>
                <p className="text-[8px] opacity-40 uppercase tracking-[0.2em] h-4 transition-all duration-500">
                  {loadingMessage || loading[id]}
                </p>
              </div>
              
              <div className="h-[1px] w-full bg-white/10 relative overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 1, ease: "easeInOut" }}
                  className="absolute inset-y-0 left-0 bg-white"
                />
              </div>
              
              <p className="text-[8px] opacity-20 uppercase tracking-widest font-mono">
                {progress}% Processed
              </p>
            </div>
          </div>
        )}

        {/* Trigger Overlay */}
        {!isLoading && !videos[id] && (
          <div className="absolute inset-0 z-10 opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 flex items-center justify-center pointer-events-none">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                // Fixed: Explicitly casting the aspectRatio variable to the union of allowed literals 
                // to prevent TS error about string vs '"16:9" | "9:16"'
                generateIntro(id, prompt, image, aspectRatio as '9:16' | '16:9');
              }}
              className="pointer-events-auto bg-white text-black px-6 py-3 text-[10px] uppercase tracking-[0.3em] font-bold hover:bg-neutral-200 transition-colors shadow-2xl"
            >
              Cinematic Intro
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full bg-[#0a0a0a]">
      {/* Hero Section - Mandatory: Seated black tuxedo, Full Viewport, No Text Overlay */}
      <section className="h-screen w-full relative">
        {heroImage && (
          <MediaWrapper 
            id="hero"
            image={heroImage.url}
            prompt="A slow, atmospheric cinematic zoom into the seated model's focused expression in the dark club, moody lighting, 1080p fashion film style."
            className="w-full h-full"
          />
        )}
      </section>

      {/* Identity Block */}
      <section className="max-w-4xl mx-auto py-32 px-8 text-center fade-in">
        <h2 className="text-7xl font-serif mb-12 tracking-tighter italic">{INITIAL_PROFILE.name}</h2>
        <p className="text-lg max-w-xl mx-auto opacity-70 leading-relaxed font-light mb-16">
          {INITIAL_PROFILE.bio}
        </p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 border-y border-white/10 py-12">
          {Object.entries(INITIAL_PROFILE.stats).slice(0, 4).map(([key, value]) => (
            <div key={key} className="flex flex-col gap-1">
              <span className="text-[10px] uppercase tracking-[0.2em] opacity-40">{key}</span>
              <span className="text-sm font-medium">{value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Luxury Tailoring Portrait - Mandatory: Blue double breasted suit, Crop chest to head */}
      <section className="bg-[#0f0f0f] py-48 px-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-24 items-center">
            {tailoringPortraitImage && (
              <MediaWrapper 
                id="tailoring"
                image={tailoringPortraitImage.url}
                prompt="Micro-motion of the model in the blue suit looking toward the camera, subtle light play on the double-breasted buttons."
                className="aspect-[3/4]"
                objectPosition="object-[center_20%]"
                imgScale="scale-150" // Simulating the chest-to-head crop
              />
            )}
            <div className="space-y-8">
               <span className="text-[10px] uppercase tracking-[0.5em] opacity-30">LUXURY TAILORING</span>
               <h3 className="text-4xl font-serif italic tracking-tight leading-tight">The Sculptural Presence</h3>
               <p className="text-sm leading-relaxed opacity-60 font-sans max-w-sm">
                 Exploring the intersection of architectural form and tailored luxury. Every garment is a structural narrative.
               </p>
               <div className="h-px w-24 bg-white/20"></div>
            </div>
        </div>
      </section>

      {/* Face Section - New Category */}
      <section className="py-48 px-8 border-t border-white/5">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-24 items-center">
            <div className="order-2 md:order-1 space-y-8">
               <span className="text-[10px] uppercase tracking-[0.5em] opacity-30">PORTRAIT FOCUS</span>
               <h3 className="text-4xl font-serif italic tracking-tight leading-tight">The Editorial Gaze</h3>
               <p className="text-sm leading-relaxed opacity-60 font-sans max-w-sm">
                 Capturing the raw intensity and refined features that define Rayaan's presence in high-fashion portraiture.
               </p>
               <div className="h-px w-24 bg-white/20"></div>
            </div>
            {faceImage && (
              <MediaWrapper 
                id="face"
                image={faceImage.url}
                prompt="A high-contrast cinematic close-up of the model's face, subtle eye movement, dramatic shadows, 4k fashion editorial style."
                className="aspect-[3/4] order-1 md:order-2"
              />
            )}
        </div>
      </section>

      {/* About Section */}
      <section className="max-w-5xl mx-auto py-32 px-8 border-t border-white/5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
          <div className="md:col-span-1">
             <h2 className="text-[10px] uppercase tracking-[0.5em] opacity-30 mb-8">SPECIFICATIONS</h2>
             <div className="space-y-4">
              {Object.entries(INITIAL_PROFILE.stats).map(([key, value]) => (
                <div key={key} className="flex justify-between items-end border-b border-white/5 pb-2">
                  <span className="text-[9px] uppercase tracking-[0.2em] opacity-30">{key}</span>
                  <span className="text-xs font-light">{value}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="md:col-span-2">
            <p className="text-3xl font-light leading-snug opacity-90 tracking-tight font-sans mb-12">
               Rayaan Ker bridges the gap between classical beauty and modern, aggressive editorial edge.
            </p>
            <button className="text-[10px] uppercase tracking-[0.3em] py-4 px-10 border border-white/10 hover:bg-white hover:text-black transition-all duration-500 font-sans">
              View Composite Card
            </button>
          </div>
        </div>
      </section>

      {/* Editorial Story Image - Mandatory: Full body black tuxedo (stairs), Full Width */}
      <section className="w-full">
        {editorialStoryImage && (
          <MediaWrapper 
            id="editorial"
            image={editorialStoryImage.url}
            aspectRatio="16:9"
            prompt="Atmospheric motion of the stairs and background architectural elements, a subtle breeze through the suit, slow cinematic motion."
            className="w-full aspect-[21/9]"
          />
        )}
      </section>

      {/* Runway Proof - Mandatory: Runway asset at bottom */}
      <section className="max-w-screen-xl mx-auto py-48 px-8 border-t border-white/5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-24 items-center">
          <div className="flex flex-col items-center">
              <span className="text-[10px] uppercase tracking-[0.5em] mb-12 opacity-30">RUNWAY PROOF</span>
              {runwayImage && (
                <MediaWrapper 
                  id="runway"
                  image={runwayImage.url}
                  prompt="A cinematic runway walk sequence with flashing paparazzi lights, high contrast editorial film grain."
                  className="w-full max-w-sm aspect-[2/3]"
                />
              )}
          </div>
          <div className="flex flex-col items-center">
              <span className="text-[10px] uppercase tracking-[0.5em] mb-12 opacity-30">ABSTRACT FORM</span>
              {abstractImage && (
                <MediaWrapper 
                  id="abstract"
                  image={abstractImage.url}
                  prompt="Experimental cinematic motion, abstract light leaks and shadows dancing across the model's silhouette, avant-garde fashion film."
                  className="w-full max-w-sm aspect-[2/3]"
                />
              )}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="bg-white text-black py-48 px-8 text-center">
         <h4 className="text-[10px] uppercase tracking-[0.5em] mb-8 font-bold">Inquiries</h4>
         <a href="mailto:book@rayaan-ker.com" className="text-4xl md:text-7xl font-serif italic hover:opacity-50 transition-opacity tracking-tighter">
            book@rayaan-ker.com
         </a>
         <p className="mt-16 text-[9px] opacity-40 uppercase tracking-[0.4em] font-sans">Paris | London | Milan | New York</p>
      </section>
    </div>
  );
};

export default Profile;
