'use client';

import { useEffect, useState } from 'react';
import type { JourneyExplorerProps } from '@/types/trip';
import { TopActionBar } from './TopActionBar';
import { StopDetailDrawer } from './StopDetailDrawer';
import { StopTimelineBar } from './StopTimelineBar';
import { SavedTripsDrawer } from './SavedTripsDrawer';
import { PostcardModal } from './PostcardModal';

export function JourneyExplorer(props: JourneyExplorerProps) {
  const { trip, activeStopIndex, isPlayingRoute, onSelectStop, onTogglePlayRoute } = props;
  const [dialog, setDialog] = useState<'saved' | 'postcard' | null>(null);

  useEffect(() => {
    if (!isPlayingRoute) return;
    const timer = window.setTimeout(() => {
      if (activeStopIndex + 1 < trip.stops.length) {
        onSelectStop(activeStopIndex + 1);
        // The parent stops playback on manual selection. Resume for this step.
        onTogglePlayRoute();
      } else {
        onTogglePlayRoute();
      }
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [isPlayingRoute, activeStopIndex, trip.stops.length, onSelectStop, onTogglePlayRoute]);

  useEffect(() => {
    if (!dialog) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDialog(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [dialog]);

  const togglePlayback = () => {
    if (!isPlayingRoute && activeStopIndex >= trip.stops.length - 1 && trip.stops.length) {
      onSelectStop(0);
    }
    onTogglePlayRoute();
  };

  return <div className="pointer-events-none fixed inset-0 z-20">
    <TopActionBar {...props} onSaved={() => setDialog('saved')} onPostcard={() => setDialog('postcard')} />
    <StopDetailDrawer key={trip.id} {...props} />
    <StopTimelineBar {...props} onTogglePlayRoute={togglePlayback} />
    {dialog === 'saved' && <SavedTripsDrawer {...props} onClose={() => setDialog(null)} />}
    {dialog === 'postcard' && <PostcardModal trip={trip} onClose={() => setDialog(null)} />}
  </div>;
}

export default JourneyExplorer;
