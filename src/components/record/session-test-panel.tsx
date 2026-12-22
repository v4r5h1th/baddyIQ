import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Pressable } from '@/components/ui/safe-pressable';
import { courtSessionsService, type CourtParticipation } from '@/services/api/court-sessions.service';

export function SessionTestPanel({ courtId }: { courtId: string }) {
  const [participation, setParticipation] = useState<CourtParticipation | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'unknown'>('loading');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    let active = true;
    setStatus('loading');
    setError(null);
    courtSessionsService.listActive().then((items) => {
      if (!active) return;
      setParticipation(items.find((item) => item.court_id === courtId) ?? null);
      setStatus('ready');
    }).catch((err: unknown) => {
      if (!active) return;
      setError(err instanceof Error ? err.message : 'Could not load your test session.');
      setStatus('unknown');
    });
    return () => { active = false; };
  }, [courtId, attempt]);

  async function handleToggle() {
    if (busy || status !== 'ready') return;
    setBusy(true);
    setError(null);
    try {
      if (participation) {
        await courtSessionsService.leave(participation.id);
        if (mounted.current) setParticipation(null);
      } else {
        const joined = await courtSessionsService.join(courtId);
        if (mounted.current) setParticipation(joined);
      }
    } catch (err) {
      if (mounted.current) {
        setError(err instanceof Error ? err.message : 'Could not update your test session.');
        setStatus('unknown');
      }
    } finally {
      if (mounted.current) setBusy(false);
    }
  }

  return (
    <View style={{ marginTop: 16, padding: 16, gap: 10, borderRadius: 16, borderWidth: 1, borderColor: '#506A57' }}>
      <Text style={{ color: '#F2F7F2', fontWeight: '800', fontSize: 16 }}>Development session test</Text>
      <Text style={{ color: '#A9BCAD', fontSize: 13, lineHeight: 19 }}>
        Test session state only. No camera, tracking, or video. Please leave when finished; test sessions do not end automatically.
      </Text>
      {status === 'loading' ? <ActivityIndicator color="#8DD79F" /> : null}
      {status === 'ready' && participation ? (
        <Text selectable style={{ color: '#C3D0C6', fontSize: 12 }}>
          Joined. Session ID: {participation.session_id}
        </Text>
      ) : null}
      {error ? <Text style={{ color: '#FF8A80', fontSize: 13 }}>{error}</Text> : null}
      {status === 'unknown' ? (
        <>
          <Text style={{ color: '#A9BCAD', fontSize: 12 }}>
            Session status is unknown. Refresh before trying again.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setAttempt((value) => value + 1)}
            style={{ paddingVertical: 10, alignItems: 'center' }}
          >
            <Text style={{ color: '#8DD79F', fontWeight: '700' }}>Refresh session status</Text>
          </Pressable>
        </>
      ) : null}
      {status === 'ready' ? (
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={() => { void handleToggle(); }}
          style={({ pressed }) => ({
            paddingVertical: 12,
            borderRadius: 20,
            alignItems: 'center',
            backgroundColor: participation ? '#374B3C' : '#25864D',
            opacity: busy || pressed ? 0.6 : 1,
          })}
        >
          <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>
            {busy ? 'Updating...' : participation ? 'Leave test session' : 'Join test session'}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
