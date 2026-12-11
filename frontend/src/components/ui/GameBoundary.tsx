import React, { Component, type ReactNode } from 'react';
import { Brain, ArrowLeft, RefreshCcw } from 'lucide-react';

export function GameLoading({ onBack }: { onBack: () => void }) {
  return (
    <div className="min-h-[100dvh] bg-[#0a0a0c] text-white flex flex-col items-center justify-center px-6 text-center">
      <Brain className="w-12 h-12 text-indigo-400 mb-5 motion-safe:animate-pulse" aria-hidden="true" />
      <div role="status" aria-live="polite">
        <h1 className="text-xl font-bold">Preparing your training</h1>
        <p className="mt-2 text-sm text-white/60">Loading this activity. You’ll be ready to play shortly.</p>
      </div>
      <button onClick={onBack} className="mt-6 flex items-center gap-2 rounded-xl px-4 py-3 text-sm text-white/80 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-indigo-300">
        <ArrowLeft size={16} aria-hidden="true" /> Back to games
      </button>
    </div>
  );
}

export default class GameBoundary extends Component<{ children: ReactNode; onBack: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  componentDidCatch(error: Error) { console.error('Unable to open training activity', error); }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="min-h-[100dvh] bg-[#0a0a0c] text-white flex items-center justify-center px-6">
        <div className="max-w-sm text-center" role="alert">
          <Brain className="w-12 h-12 mx-auto text-indigo-400 mb-5" aria-hidden="true" />
          <h1 className="text-xl font-bold">This activity couldn’t open</h1>
          <p className="mt-3 text-sm text-white/60 leading-relaxed">Check your connection and reload to try again, or return to choose another game.</p>
          <button onClick={() => window.location.reload()} className="mt-6 w-full flex justify-center items-center gap-2 bg-indigo-500 hover:bg-indigo-400 rounded-2xl px-5 py-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-300">
            <RefreshCcw size={16} aria-hidden="true" /> Reload app
          </button>
          <button onClick={this.props.onBack} className="mt-3 w-full rounded-2xl px-5 py-3 text-sm hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-indigo-300">Back to games</button>
        </div>
      </div>
    );
  }
}
