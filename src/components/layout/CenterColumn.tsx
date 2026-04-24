import { MonitoredTalkgroups } from '../right/MonitoredTalkgroups';
import { TabContentArea } from './TabContentArea';
import type { PTTState, ConnectionState } from '../../types';

interface CenterColumnProps {
  roomName: string;
  pttState: PTTState;
  onPTTStateChange: (state: PTTState) => void;
  connectionState: ConnectionState;
}

export function CenterColumn(props: CenterColumnProps) {
  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
      <MonitoredTalkgroups />
      <TabContentArea {...props} />
    </div>
  );
}