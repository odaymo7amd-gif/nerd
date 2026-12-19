import { useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, Check, Eye, EyeOff, Plus, RotateCcw, Shuffle, Sparkles, Trash2, Users } from 'lucide-react';
import './MafiaCards.css';

type Role = 'mafia' | 'doctor' | 'detective' | 'citizen';
type Player = { id: number; name: string };

const roleInfo: Record<Role, { name: string; hint: string; symbol: string }> = {
  mafia: { name: 'مافيا', hint: 'تخلّص من أهل المدينة دون أن ينكشف أمرك.', symbol: '♠' },
  doctor: { name: 'طبيب', hint: 'احمِ لاعبًا واحدًا كل ليلة.', symbol: '✚' },
  detective: { name: 'محقّق', hint: 'اكشف حقيقة لاعب واحد كل ليلة.', symbol: '⌕' },
  citizen: { name: 'مواطن', hint: 'ساعد المدينة على اكتشاف المافيا.', symbol: '✦' },
};

function makeRoles(count: number): Role[] {
  const mafiaCount = Math.max(1, Math.floor(count / 4));
  const roles: Role[] = Array.from({ length: mafiaCount }, () => 'mafia');
  if (count >= 6) roles.push('doctor');
  if (count >= 7) roles.push('detective');
  while (roles.length < count) roles.push('citizen');
  return roles;
}

function shuffle<T,>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export default function MafiaCards() {
  const [players, setPlayers] = useState<Player[]>([
    { id: 1, name: 'اللاعب ١' }, { id: 2, name: 'اللاعب ٢' }, { id: 3, name: 'اللاعب ٣' },
    { id: 4, name: 'اللاعب ٤' }, { id: 5, name: 'اللاعب ٥' }, { id: 6, name: 'اللاعب ٦' },
  ]);
  const [newName, setNewName] = useState('');
  const [dealt, setDealt] = useState<{ player: Player; role: Role }[] | null>(null);
  const [current, setCurrent] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);

  const counts = useMemo<Record<Role, number>>(() => {
    if (!players.length) return { mafia: 0, doctor: 0, detective: 0, citizen: 0 };
    return makeRoles(players.length).reduce<Record<Role, number>>((acc, role) => {
      acc[role] += 1;
      return acc;
    }, { mafia: 0, doctor: 0, detective: 0, citizen: 0 });
  }, [players.length]);

  function addPlayer(event: FormEvent) {
    event.preventDefault();
    const name = newName.trim();
    if (!name || players.length >= 20) return;
    setPlayers((list) => [...list, { id: Date.now(), name }]);
    setNewName('');
  }

  function startDealing() {
    const roles = shuffle(makeRoles(players.length));
    setDealt(shuffle(players).map((player, index) => ({ player, role: roles[index] })));
    setCurrent(0);
    setRevealed(false);
    setFinished(false);
  }

  function nextPlayer() {
    setRevealed(false);
    if (current + 1 >= (dealt?.length ?? 0)) setFinished(true);
    else setCurrent((n) => n + 1);
  }

  function reset() {
    setDealt(null);
    setCurrent(0);
    setRevealed(false);
    setFinished(false);
  }

  return (
    <div className="mafia-app" dir="rtl">
      <header className="mafia-topbar">
        <a className="mafia-brand" href={window.location.pathname === '/mafia-card' ? '/mafia-card' : '/'} aria-label="مافيا كارد - الرئيسية">
          <span className="mafia-brand-mark">♠</span><span>مافيا <b>كارد</b></span>
        </a>
        <span className="mafia-top-note"><span className="mafia-live-dot" /> لعبة جماعية · على جهاز واحد</span>
      </header>

      <main className="mafia-main">
        {!dealt ? (
          <>
            <section className="mafia-hero">
              <div className="mafia-eyebrow"><Sparkles size={15} /> جهّزوا اللعبة</div>
              <h1>كل سرّ يبدأ<br /><span>بكرت.</span></h1>
              <p>أضفوا أسماء اللاعبين، اخلطوا الأدوار، ومرّروا الجهاز ليكتشف كل لاعب بطاقته بسرّية.</p>
              <div className="mafia-hero-suits" aria-hidden="true"><span>♠</span><span>♦</span><span>♣</span></div>
            </section>

            <section className="mafia-setup">
              <div className="mafia-section-heading">
                <div><span className="mafia-step">١</span><div><h2>اللاعبون</h2><p>من ٤ إلى ٢٠ لاعبًا</p></div></div>
                <span className="mafia-player-count"><Users size={15} /> {players.length} لاعبين</span>
              </div>
              <form className="mafia-add-form" onSubmit={addPlayer}>
                <input value={newName} onChange={(event) => setNewName(event.target.value)} maxLength={24} placeholder="اكتب اسم اللاعب..." aria-label="اسم لاعب جديد" />
                <button type="submit" disabled={!newName.trim() || players.length >= 20}><Plus size={18} /> إضافة</button>
              </form>
              <div className="mafia-player-list">
                {players.map((player, index) => (
                  <div className="mafia-player-row" key={player.id}>
                    <span className="mafia-player-index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="mafia-avatar">{player.name.trim().charAt(0) || '؟'}</span>
                    <span className="mafia-player-name">{player.name}</span>
                    <button className="mafia-remove" type="button" onClick={() => setPlayers((list) => list.filter((item) => item.id !== player.id))} aria-label={`حذف ${player.name}`}><Trash2 size={16} /></button>
                  </div>
                ))}
                {!players.length && <div className="mafia-empty">أضفوا أربعة لاعبين على الأقل للبدء.</div>}
              </div>
            </section>

            <section className="mafia-roles">
              <div className="mafia-section-heading mafia-role-heading">
                <div><span className="mafia-step">٢</span><div><h2>توزيع الأدوار</h2><p>تتوزع تلقائيًا حسب عدد اللاعبين</p></div></div>
                <Shuffle size={18} />
              </div>
              <div className="mafia-role-summary">
                {(Object.keys(roleInfo) as Role[]).filter((role) => counts[role] > 0).map((role) => (
                  <div className={`mafia-role-chip role-${role}`} key={role}>
                    <span>{roleInfo[role].symbol}</span><b>{roleInfo[role].name}</b><em>×{counts[role]}</em>
                  </div>
                ))}
              </div>
            </section>
            <button className="mafia-start" type="button" onClick={startDealing} disabled={players.length < 4}>
              <Shuffle size={18} /> اخلطوا ووزّعوا البطاقات <ArrowLeft size={18} />
            </button>
            {players.length < 4 && <p className="mafia-min-note">تحتاج اللعبة إلى ٤ لاعبين على الأقل.</p>}
            <p className="mafia-privacy-note"><EyeOff size={14} /> كل لاعب يشاهد بطاقته وحده ثم يمرّر الجهاز.</p>
          </>
        ) : finished ? (
          <section className="mafia-finished">
            <div className="mafia-finished-icon"><Check size={34} /></div>
            <div className="mafia-eyebrow">اكتمل التوزيع</div>
            <h1>كل واحد عرف<br /><span>سرّه.</span></h1>
            <p>البطاقات وُزّعت على {dealt.length} لاعبين. حان وقت بدء اللعبة!</p>
            <button className="mafia-start" type="button" onClick={reset}><RotateCcw size={18} /> لعبة جديدة</button>
          </section>
        ) : (
          <section className="mafia-deal-screen">
            <button className="mafia-back" type="button" onClick={reset}><ArrowLeft size={17} /> العودة للإعداد</button>
            <div className="mafia-deal-progress"><span>توزيع البطاقات</span><span>{current + 1} <i>/</i> {dealt.length}</span></div>
            <div className="mafia-progress-track"><span style={{ width: `${((current + 1) / dealt.length) * 100}%` }} /></div>
            <p className="mafia-pass-title">مرّر الجهاز إلى</p>
            <h1 className="mafia-current-player">{dealt[current].player.name}</h1>
            <p className="mafia-pass-subtitle">تأكّد أن لا أحد ينظر، ثم اكشف بطاقتك.</p>
            <button className={`mafia-card ${revealed ? `is-revealed role-${dealt[current].role}` : ''}`} type="button" onClick={() => setRevealed((value) => !value)} aria-label={revealed ? 'إخفاء البطاقة' : 'كشف البطاقة'}>
              {revealed ? (
                <span className="mafia-card-face"><span className="mafia-card-corner">{roleInfo[dealt[current].role].symbol}</span><span className="mafia-card-symbol">{roleInfo[dealt[current].role].symbol}</span><b>{roleInfo[dealt[current].role].name}</b><small>{roleInfo[dealt[current].role].hint}</small><span className="mafia-card-corner bottom">{roleInfo[dealt[current].role].symbol}</span></span>
              ) : (
                <span className="mafia-card-back"><span className="mafia-card-emblem">♠</span><b>مافيا</b><small><Eye size={14} /> اضغط لكشف بطاقتك</small></span>
              )}
            </button>
            {revealed ? <button className="mafia-next" type="button" onClick={nextPlayer}>{current + 1 === dealt.length ? 'إنهاء التوزيع' : 'أخفي البطاقة ومرّر الجهاز'} <ArrowLeft size={17} /></button> : <p className="mafia-keep-secret"><EyeOff size={14} /> تذكّر دورك ولا تُرِ بطاقتك لأحد</p>}
          </section>
        )}
      </main>
      <footer className="mafia-footer"><span>مافيا كارد</span><span>ليلتكم مليئة بالأسرار <b>✦</b></span></footer>
    </div>
  );
}
