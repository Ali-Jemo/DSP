
import React, { useState, useRef, useEffect, useCallback } from 'react';
// Correct import for Gemini API
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality, Blob } from '@google/genai';
import { MicrophoneIcon, WaveformIcon } from './icons';

// As per documentation, these helper functions must be implemented.
// DO NOT use external libraries for encoding/decoding.
function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function createBlob(data: Float32Array): Blob {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    // The supported audio MIME type is 'audio/pcm'. Do not use other types.
    mimeType: 'audio/pcm;rate=16000',
  };
}

enum RecordingState {
  IDLE = 'Idle',
  CONNECTING = 'Connecting...',
  RECORDING = 'Recording',
  ERROR = 'Error',
}

const SpeechDemo: React.FC = () => {
  const [recordingState, setRecordingState] = useState<RecordingState>(RecordingState.IDLE);
  const [currentInputTranscription, setCurrentInputTranscription] = useState('');
  const [currentOutputTranscription, setCurrentOutputTranscription] = useState('');
  const [transcriptionHistory, setTranscriptionHistory] = useState<Array<{ user: string, model: string }>>([]);
  const [error, setError] = useState<string | null>(null);

  const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  // Using refs for transcriptions to avoid stale closures in onmessage, then syncing to state
  const inputTranscriptionRef = useRef('');
  const outputTranscriptionRef = useRef('');

  const stopRecording = useCallback(() => {
    if (sessionPromiseRef.current) {
      sessionPromiseRef.current.then(session => session.close());
      sessionPromiseRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    if (mediaStreamSourceRef.current) {
        mediaStreamSourceRef.current.disconnect();
        mediaStreamSourceRef.current = null;
    }
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current.onaudioprocess = null;
      scriptProcessorRef.current = null;
    }
    if (inputAudioContextRef.current && inputAudioContextRef.current.state !== 'closed') {
      inputAudioContextRef.current.close();
      inputAudioContextRef.current = null;
    }
    setRecordingState(RecordingState.IDLE);
    setCurrentInputTranscription('');
    setCurrentOutputTranscription('');
    inputTranscriptionRef.current = '';
    outputTranscriptionRef.current = '';
  }, []);

  const startRecording = async () => {
    setRecordingState(RecordingState.CONNECTING);
    setError(null);
    setCurrentInputTranscription('');
    setCurrentOutputTranscription('');
    inputTranscriptionRef.current = '';
    outputTranscriptionRef.current = '';
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
      mediaStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      sessionPromiseRef.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setRecordingState(RecordingState.RECORDING);
            // Fix for webkitAudioContext TypeScript error for older Safari compatibility
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
            inputAudioContextRef.current = new AudioContext({ sampleRate: 16000 });
            const source = inputAudioContextRef.current.createMediaStreamSource(mediaStreamRef.current!);
            mediaStreamSourceRef.current = source;
            const scriptProcessor = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
            scriptProcessorRef.current = scriptProcessor;

            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              // CRITICAL: Solely rely on sessionPromise resolves and then call session.sendRealtimeInput
              sessionPromiseRef.current?.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContextRef.current.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
              const text = message.serverContent.inputTranscription.text;
              inputTranscriptionRef.current += text;
              setCurrentInputTranscription(inputTranscriptionRef.current);
            }
             if (message.serverContent?.outputTranscription) {
                const text = message.serverContent.outputTranscription.text;
                outputTranscriptionRef.current += text;
                setCurrentOutputTranscription(outputTranscriptionRef.current);
            }
            if (message.serverContent?.turnComplete) {
              const fullInput = inputTranscriptionRef.current;
              const fullOutput = outputTranscriptionRef.current;

              if(fullInput.trim() || fullOutput.trim()) {
                setTranscriptionHistory(prev => [...prev, { user: fullInput, model: fullOutput }]);
              }

              inputTranscriptionRef.current = '';
              outputTranscriptionRef.current = '';
              setCurrentInputTranscription('');
              setCurrentOutputTranscription('');
            }
          },
          onerror: (e: ErrorEvent) => {
            console.error('API Error:', e);
            setError(`An API error occurred. Please check the console and try again.`);
            setRecordingState(RecordingState.ERROR);
            stopRecording();
          },
          onclose: (e: CloseEvent) => {
            console.debug('Session closed.', e);
          },
        },
        config: {
          // The responseModalities values are mutually exclusive.
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
      });

    } catch (err) {
        console.error('Error starting recording:', err);
        let message = 'An unknown error occurred.';
        if (err instanceof Error) {
            message = err.message;
        }
        setError(`Failed to start recording: ${message}. Please ensure microphone permissions are granted.`);
        setRecordingState(RecordingState.ERROR);
        stopRecording();
    }
  };


  const handleToggleRecording = () => {
    if (recordingState === RecordingState.RECORDING || recordingState === RecordingState.CONNECTING) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  useEffect(() => {
    // Cleanup on component unmount
    return () => {
      stopRecording();
    };
  }, [stopRecording]);

  const getButtonState = () => {
    switch (recordingState) {
        case RecordingState.IDLE:
        case RecordingState.ERROR:
            return { text: 'Start Conversation', icon: <MicrophoneIcon className="w-6 h-6" />, disabled: false, style: 'bg-cyan-600 hover:bg-cyan-500' };
        case RecordingState.CONNECTING:
            return { text: 'Connecting...', icon: <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>, disabled: true, style: 'bg-cyan-700 cursor-not-allowed' };
        case RecordingState.RECORDING:
            return { text: 'Stop Conversation', icon: <div className="w-6 h-6 bg-red-500 rounded-sm"></div>, disabled: false, style: 'bg-red-600 hover:bg-red-500' };
    }
  }
  const buttonState = getButtonState();

  return (
    <section>
      <h2 className="text-3xl font-bold text-center text-white mb-2">Live Speech Recognition Demo</h2>
      <p className="text-center text-slate-400 mb-8 max-w-2xl mx-auto">Click "Start Conversation" and speak into your microphone. The Gemini API will transcribe your speech and respond in real-time.</p>
      
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 max-w-4xl mx-auto">
        <div className="flex flex-col items-center mb-6">
          <button
            onClick={handleToggleRecording}
            disabled={buttonState.disabled}
            className={`inline-flex items-center gap-3 px-8 py-4 text-white rounded-lg font-semibold transition-colors shadow-lg text-lg ${buttonState.style}`}
          >
            {buttonState.icon}
            {buttonState.text}
          </button>
          {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
          {recordingState === RecordingState.RECORDING && <p className="text-green-400 mt-4 flex items-center gap-2"><WaveformIcon className="w-5 h-5 animate-pulse" /> Listening...</p>}
        </div>
        
        <div className="space-y-6">
            {(currentInputTranscription || currentOutputTranscription || transcriptionHistory.length > 0) ? (
                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700 min-h-[200px]">
                    <h3 className="text-lg font-semibold text-white mb-4">Live Conversation</h3>
                    
                    <div className="space-y-4 mb-4">
                        {transcriptionHistory.map((turn, index) => (
                            <React.Fragment key={index}>
                                {turn.user && <div className="text-right"><span className="bg-blue-900/50 text-blue-300 px-3 py-1.5 rounded-lg inline-block max-w-full break-words">{turn.user}</span></div>}
                                {turn.model && <div className="text-left mt-2"><span className="bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg inline-block max-w-full break-words">{turn.model}</span></div>}
                            </React.Fragment>
                        ))}
                    </div>

                    {recordingState === RecordingState.RECORDING && (
                        <div>
                            {currentInputTranscription && (
                                <div className="text-right">
                                    <span className="bg-blue-800/70 text-blue-200 px-3 py-1.5 rounded-lg inline-block animate-pulse max-w-full break-words">
                                        {currentInputTranscription}
                                    </span>
                                </div>
                            )}
                             {currentOutputTranscription && (
                                <div className="text-left mt-2">
                                    <span className="bg-slate-600/70 text-slate-200 px-3 py-1.5 rounded-lg inline-block animate-pulse max-w-full break-words">
                                        {currentOutputTranscription}
                                    </span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            ) : (
                 <div className="text-center text-slate-500 py-12 min-h-[200px] flex items-center justify-center">
                    <p>Your conversation will appear here.</p>
                 </div>
            )}
        </div>
      </div>
    </section>
  );
};

export default SpeechDemo;