'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, X, Youtube } from 'lucide-react';
import type { Task } from '@/lib/types';
import { ChatGptIcon } from '@/components/common/ChatGptIcon';
import {
  buildChatGptHelpUrl,
  buildChatGptTaskPrompt,
  resolveTaskTutorialVideo,
} from '@/lib/tasks/taskResources';

interface TaskTutorialModalProps {
  task: Task | null;
  domainName?: string;
  isOpen: boolean;
  onClose: () => void;
}

export const TaskTutorialModal: React.FC<TaskTutorialModalProps> = ({
  task,
  domainName,
  isOpen,
  onClose,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [playerInstanceKey, setPlayerInstanceKey] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setIsFullscreen(false);
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let lastDpr = typeof window !== 'undefined' ? window.devicePixelRatio : 1;
    let resizeTimer: number | undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (document.fullscreenElement) {
          void document.exitFullscreen().catch(() => {});
        } else {
          onClose();
        }
      }
    };

    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    // Re-sync the YouTube iframe if DevTools responsive mode or display DPR changes mid-session,
    // preventing Chromium from clipping the cross-origin <video> layer to stale DPR coordinates.
    const handleViewportChange = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const currentDpr = window.devicePixelRatio;
        if (Math.abs(currentDpr - lastDpr) > 0.01) {
          lastDpr = currentDpr;
          setPlayerInstanceKey((prev) => prev + 1);
        }
      }, 150);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleViewportChange);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      window.clearTimeout(resizeTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleViewportChange);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen || !task) return null;

  const video = resolveTaskTutorialVideo(task, domainName);
  const embedSrc = `https://www.youtube.com/embed/${video.videoId}?autoplay=1&playsinline=1&rel=0&modestbranding=1&cc_load_policy=0&iv_load_policy=3&fs=1`;
  const chatGptUrl = buildChatGptHelpUrl(task, domainName);

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        setIsFullscreen((prev) => !prev);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const handleClose = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
    setIsFullscreen(false);
    onClose();
  };

  const handleAskChatGpt = () => {
    const prompt = buildChatGptTaskPrompt(task, domainName);
    try {
      void navigator.clipboard?.writeText(prompt);
    } catch {
      // Clipboard write is a best-effort convenience helper.
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-2 sm:p-5"
      onClick={(event) => event.stopPropagation()}
    >
      {/* Solid dark backdrop without backdrop-filter so embedded YouTube video DPR scaling stays sharp */}
      <div
        className="fixed inset-0 bg-slate-950/85"
        onClick={handleClose}
      />

      {/* Video Popup Dialog (no CSS size transitions so iframe mounts at exact final dimensions) */}
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-tutorial-modal-title"
        className={`relative z-10 flex flex-col overflow-hidden bg-slate-950 text-white shadow-2xl border border-slate-800 ${
          isFullscreen
            ? 'h-full w-full max-w-none max-h-none rounded-none'
            : 'w-full max-w-[min(56rem,calc((100dvh-10rem)*16/9))] max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2.5rem)] rounded-2xl'
        }`}
      >
        {/* Modal Header with Full Screen + Cross Mark Controls */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/95 px-3.5 py-2.5 sm:px-5 sm:py-3">
          <div className="min-w-0 flex items-center gap-2.5 sm:gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-600/20 text-rose-400">
              <Youtube className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="font-sans text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
                {video.domainLabel} · {video.channel} · {video.duration}
              </p>
              <h3
                id="task-tutorial-modal-title"
                className="font-sans truncate text-xs font-extrabold text-white sm:text-sm"
              >
                {video.title}
              </h3>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label={isFullscreen ? 'Exit full screen' : 'Full screen video'}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 sm:px-3 text-xs font-bold text-slate-100 transition hover:bg-slate-700"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Exit Full Screen</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Full Screen</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Close tutorial popup"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 transition hover:bg-rose-600 hover:border-rose-500 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Embedded YouTube Player using intrinsic 16:9 wrapper so iframe always fills 100% */}
        <div
          className={`relative w-full bg-black overflow-hidden ${
            isFullscreen ? 'flex-1 min-h-0' : 'h-0 pb-[56.25%]'
          }`}
        >
          <iframe
            key={`${video.videoId}-${playerInstanceKey}`}
            src={embedSrc}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>

        {/* Compact Footer with Task Info & ChatGPT Help CTA */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-900/95 px-3.5 py-2.5 sm:px-5">
          <p className="min-w-0 flex-1 truncate text-[11px] font-medium text-slate-300">
            Task: <span className="font-bold text-white">{task.title}</span>
          </p>

          <a
            href={chatGptUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleAskChatGpt}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-extrabold text-emerald-300 transition hover:bg-emerald-500/25"
          >
            <ChatGptIcon className="h-3.5 w-3.5" />
            <span>Ask Help with ChatGPT</span>
          </a>
        </div>
      </div>
    </div>
  );
};
