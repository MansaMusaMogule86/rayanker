
import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { MODELS } from '../constants';

// Helper functions for base64 and audio
// Implementing manual encoding as required by guidelines
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

const LiveAgent: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState('Standby');
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const toggleConnection = async () => {
    if (isActive) {
      if (sessionRef.current) sessionRef.current.close();
      setIsActive(false);
      setStatus('Disconnected');
      return;
    }

    try {
      setStatus('Connecting...');
      // Initialize GoogleGenAI right before use with the correct named parameter
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      
      const sessionPromise = ai.live.connect({
        model: MODELS.AUDIO,
        callbacks: {
          onopen: () => {
            setStatus('Active');
            setIsActive(true);
          },
          onmessage: async (message: LiveServerMessage) => {
            // Processing audio response using property access as per guidelines
            const base64EncodedAudioString = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64EncodedAudioString) {
                console.log("Agent speaking...");
            }
          },
          onerror: (e) => setStatus('Error'),
          onclose: () => {
            setIsActive(false);
            setStatus('Standby');
          }
        },
        config: {
          // Fixed: Use Modality.AUDIO enum instead of string literal
          responseModalities: [Modality.AUDIO],
          systemInstruction: 'You are the editorial booking agent for Rayaan Ker. Speak elegantly and professional.',
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setStatus('Failed');
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-[60]">
      <div className={`p-4 bg-white text-black rounded-full shadow-2xl transition-all flex items-center gap-4 ${isActive ? 'pr-6' : 'w-14 h-14 justify-center'}`}>
        {isActive && (
          <div className="flex flex-col">
            <span className="text-[10px] font-bold uppercase tracking-tighter leading-none opacity-40">Agent</span>
            <span className="text-xs font-medium">{status}</span>
          </div>
        )}
        <button 
          onClick={toggleConnection}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isActive ? 'bg-black text-white' : 'bg-transparent text-black'}`}
        >
          {isActive ? (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 6h12v12H6z"/></svg>
          ) : (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>
          )}
        </button>
      </div>
    </div>
  );
};

export default LiveAgent;
