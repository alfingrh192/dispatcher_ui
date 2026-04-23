import { useParticipants, useLocalParticipant } from '@livekit/components-react';
import { ConnectionQuality } from 'livekit-client';
import clsx from 'clsx';
import { format } from 'date-fns';

function QualityDots({ quality }: { quality: ConnectionQuality }) {
  const levels = [
    ConnectionQuality.Poor,
    ConnectionQuality.Good,
    ConnectionQuality.Excellent,
  ];
  const activeIndex = levels.indexOf(quality);

  return (
    <div className="flex gap-[2px] items-end h-3">
      {[0, 1, 2].map(i => (
        <div
          key={i}
          style={{ height: `${(i + 1) * 4}px` }}
          className={clsx(
            'w-[3px] rounded-sm transition-all duration-300',
            i <= activeIndex
              ? quality === ConnectionQuality.Poor
                ? 'bg-red-500'
                : quality === ConnectionQuality.Good
                  ? 'bg-amber-400'
                  : 'bg-green-400'
              : 'bg-slate-600'
          )}
        />
      ))}
    </div>
  );
}

export function MemberList() {
  const participants = useParticipants();
  const { localParticipant } = useLocalParticipant();

  const now = Date.now();

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-700/50">
        <span className="section-label">Talkgroup Members</span>
        <span className="mono text-[10px] text-slate-500">
          {participants.length} / 32
        </span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {participants.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-slate-600">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="section-label text-center">Awaiting members</span>
          </div>
        ) : (
          <ul className="divide-y divide-slate-800/60">
            {participants.map(participant => {
              const isLocal = participant.sid === localParticipant?.sid;
              const speaking = participant.isSpeaking;
              const identity = participant.identity || 'Unknown';
              // Join time from metadata if available
              const joinedAgo = participant.joinedAt
                ? format(new Date(participant.joinedAt), 'HH:mm')
                : '--:--';

              return (
                <li
                  key={participant.sid}
                  className={clsx(
                    'flex items-center gap-3 px-3 py-2.5 transition-all duration-100',
                    speaking && !isLocal && 'bg-green-950/30',
                    isLocal && speaking && 'bg-red-950/30',
                    !speaking && 'hover:bg-slate-800/30'
                  )}
                >
                  {/* Speaking / status indicator */}
                  <div className="relative flex-shrink-0">
                    <div
                      className={clsx(
                        'w-2 h-2 rounded-full',
                        speaking && isLocal && 'bg-red-400 shadow-[0_0_6px_#f87171]',
                        speaking && !isLocal && 'bg-green-400 shadow-[0_0_6px_#4ade80]',
                        !speaking && 'bg-slate-600'
                      )}
                    />
                    {speaking && (
                      <div className={clsx(
                        'absolute inset-0 rounded-full animate-ping',
                        isLocal ? 'bg-red-400/50' : 'bg-green-400/50'
                      )} />
                    )}
                  </div>

                  {/* Identity */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className={clsx(
                        'mono text-xs truncate',
                        speaking ? 'text-slate-100 font-bold' : 'text-slate-300',
                        isLocal && 'text-cyan-400'
                      )}>
                        {identity}
                        {isLocal && (
                          <span className="ml-1.5 text-[9px] font-normal text-cyan-600 uppercase tracking-wider">
                            LOCAL
                          </span>
                        )}
                      </span>
                    </div>
                    {speaking && (
                      <div className="flex items-center gap-1 mt-0.5">
                        {[...Array(5)].map((_, i) => (
                          <div
                            key={i}
                            className={clsx(
                              'rounded-full transition-all',
                              isLocal ? 'bg-red-400' : 'bg-green-400'
                            )}
                            style={{
                              width: '2px',
                              height: `${4 + Math.sin(Date.now() / 120 + i) * 4}px`,
                              animation: `pulse ${0.4 + i * 0.08}s ease-in-out infinite alternate`,
                            }}
                          />
                        ))}
                        <span className={clsx(
                          'text-[9px] ml-1 font-semibold tracking-wide uppercase',
                          isLocal ? 'text-red-400' : 'text-green-400'
                        )}>
                          {isLocal ? 'TX' : 'RX'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Quality + join time */}
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <QualityDots quality={participant.connectionQuality} />
                    <span className="mono text-[9px] text-slate-600">{joinedAgo}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Footer count */}
      <div className="px-3 py-1.5 border-t border-slate-800/60">
        <div className="flex justify-between items-center">
          <span className="section-label">Active</span>
          <span className="mono text-[10px] text-green-500">
            {participants.filter(p => p.isSpeaking).length > 0
              ? `${participants.filter(p => p.isSpeaking).length} SPEAKING`
              : 'STANDBY'}
          </span>
        </div>
      </div>
    </div>
  );
}