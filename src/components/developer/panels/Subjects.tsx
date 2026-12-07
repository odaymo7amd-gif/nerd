import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { BookOpen, Plus, Power } from 'lucide-react';
import { DevError, DevHeader, EmptyBlock, LoadingBlock, Panel, StatusBadge } from '../ui.tsx';
import { api, ApiError } from '../../../lib/api.ts';
import type { AdminSubject } from '../../../lib/types.ts';
import { number } from '../format.ts';

export function DeveloperSubjects() {
  const [subjects, setSubjects] = useState<AdminSubject[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: '', code: '', curriculumId: '' });

  const load = useCallback(async () => {
    try {
      const payload = await api.get<{ subjects: AdminSubject[] }>('/admin/subjects');
      setSubjects(payload.subjects);
      setForm((current) => ({
        ...current,
        curriculumId: current.curriculumId || String(payload.subjects[0]?.curriculumId ?? ''),
      }));
      setError(null);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'تعذّر تحميل المواد.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const curricula = Array.from(
    new Map((subjects ?? []).map((subject) => [subject.curriculumId, subject.curriculumName])).entries(),
  );

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const curriculumId = Number(form.curriculumId);
    if (!form.name.trim() || !form.code.trim() || !curriculumId) {
      setError('اسم المادة والرمز والمنهاج مطلوبة.');
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await api.post('/admin/subjects', {
        name: form.name.trim(),
        code: form.code.trim(),
        curriculumId,
      });
      setNotice('تمت إضافة المادة إلى المنهاج المحدد.');
      setForm((current) => ({ ...current, name: '', code: '' }));
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'تعذّر إضافة المادة.');
    } finally {
      setBusy(false);
    }
  }

  async function toggle(subject: AdminSubject) {
    if (busy) return;
    if (!window.confirm(subject.isActive ? `تعطيل مادة «${subject.name}»؟` : `إعادة تفعيل «${subject.name}»؟`)) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await api.patch(`/admin/subjects/${subject.id}`, { isActive: !subject.isActive });
      setNotice(subject.isActive ? 'تم تعطيل المادة. الكتب المرتبطة محفوظة.' : 'تم تفعيل المادة.');
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'تعذّر تحديث المادة.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="dev-stack">
      <DevHeader
        eyebrow="المحتوى الدراسي"
        title="المواد والمناهج"
        subtitle="إدارة المواد المتاحة للطلاب، مرتبطة بالمنهاج والوحدات في قاعدة البيانات."
      />

      {error && <DevError>{error}</DevError>}
      {notice && <div className="dev-success">{notice}</div>}

      <Panel title="إضافة مادة" subtitle="تُضاف إلى المنهاج المحدد وتظهر فورًا في إعداد الحساب والمحتوى">
        <form className="dev-form" onSubmit={submit}>
          <div className="dev-form-grid">
            <label>
              <span>اسم المادة</span>
              <input
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                placeholder="مثال: الرياضيات"
                maxLength={60}
                required
              />
            </label>
            <label>
              <span>الرمز</span>
              <input
                value={form.code}
                onChange={(event) => setForm((current) => ({ ...current, code: event.target.value }))}
                placeholder="MATH"
                dir="ltr"
                maxLength={10}
                required
              />
            </label>
          </div>
          <label>
            <span>المنهاج</span>
            <select
              value={form.curriculumId}
              onChange={(event) => setForm((current) => ({ ...current, curriculumId: event.target.value }))}
              required
            >
              <option value="">اختر المنهاج…</option>
              {curricula.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <div className="dev-form-actions">
            <button type="submit" className="dev-btn dev-btn-primary" disabled={busy}>
              <Plus size={15} /> {busy ? 'جار الحفظ…' : 'إضافة المادة'}
            </button>
          </div>
        </form>
      </Panel>

      <Panel title="المواد المسجلة" subtitle={`${number(subjects?.length ?? 0)} مادة مرتبطة بالمناهج`}>
        {!subjects ? (
          <LoadingBlock label="جار تحميل المواد…" />
        ) : subjects.length === 0 ? (
          <EmptyBlock title="لا مواد" body="أضف أول مادة من النموذج أعلاه." icon={<BookOpen size={22} />} />
        ) : (
          <div className="dev-table-wrap">
            <table className="dev-table">
              <thead>
                <tr>
                  <th>المادة</th>
                  <th>الرمز</th>
                  <th>المنهاج</th>
                  <th>الوحدات</th>
                  <th>الحالة</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {subjects.map((subject) => (
                  <tr key={subject.id} className={subject.isActive ? '' : 'is-muted'}>
                    <td data-label="المادة"><strong>{subject.name}</strong></td>
                    <td data-label="الرمز"><code dir="ltr">{subject.code}</code></td>
                    <td data-label="المنهاج">{subject.curriculumName}</td>
                    <td data-label="الوحدات">{number(subject.unitsCount)}</td>
                    <td data-label="الحالة">
                      <StatusBadge tone={subject.isActive ? 'ok' : 'bad'} dot>
                        {subject.isActive ? 'مفعّلة' : 'معطّلة'}
                      </StatusBadge>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`dev-btn dev-btn-tiny ${subject.isActive ? 'dev-btn-danger' : 'dev-btn-soft'}`}
                        disabled={busy}
                        onClick={() => void toggle(subject)}
                      >
                        <Power size={13} /> {subject.isActive ? 'تعطيل' : 'تفعيل'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="dev-muted-note">
          تعطيل المادة لا يحذفها ولا يحذف الكتب المرتبطة بها؛ يوقف ظهورها للاختيار فقط.
        </p>
      </Panel>
    </div>
  );
}
