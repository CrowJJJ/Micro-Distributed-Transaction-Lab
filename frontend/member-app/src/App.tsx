import { useEffect, useMemo, useState } from 'react';
import { useMemberStore } from './store/memberStore';
import { getMembers } from './api/client';
import type { Member } from './types';
import { MemberCard } from './components/MemberCard';

interface AppProps {
  baseUrl?: string;
  eventBus?: { select?: (topic: string) => { subscribe: (fn: (payload: unknown) => void) => { unsubscribe: () => void } } };
}

const FALLBACK_API = 'http://localhost:5001';

function App({ baseUrl, eventBus }: AppProps) {
  const apiBase = useMemo(() => baseUrl ?? FALLBACK_API, [baseUrl]);
  const { members, loading, error, setLoading, setMembers, setError } = useMemberStore();
  const [lastEvent, setLastEvent] = useState<string>('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getMembers(apiBase);
        setMembers(result);
        setError(undefined);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [apiBase, setLoading, setMembers, setError]);

  useEffect(() => {
    if (!eventBus?.select) return;
    const subscription = eventBus.select('transaction')?.subscribe?.((payload: unknown) => {
      if (!payload) return;
      setLastEvent(JSON.stringify(payload));
    });

    return () => subscription?.unsubscribe?.();
  }, [eventBus]);

  const renderList = () => {
    if (loading) return <p>載入中...</p>;
    if (error) return <p className="error">{error}</p>;
    if (!members.length) return <p>尚無會員資料</p>;
    return members.map((member: Member) => <MemberCard key={member.id} member={member} />);
  };

  return (
    <div className="member-app">
      <header>
        <h2>會員中心</h2>
        <span>API: {apiBase}</span>
      </header>
      {lastEvent && <small className="event-log">最新事件：{lastEvent}</small>}
      <section className="member-list">{renderList()}</section>
    </div>
  );
}

export default App;
