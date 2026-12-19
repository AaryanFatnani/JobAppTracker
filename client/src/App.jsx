import { useCallback, useEffect, useState } from 'react';

const STATUSES = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];
const EMPTY_FORM = {
  company: '',
  role: '',
  status: 'Wishlist',
  platform: '',
  appliedDate: '',
  jobLink: '',
  notes: '',
};

async function getErrorMessage(response) {
  try {
    const body = await response.json();
    return body.error || `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}

function App() {
  const [applications, setApplications] = useState([]);
  const [filter, setFilter] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const query = filter ? `?status=${encodeURIComponent(filter)}` : '';
      const response = await fetch(`/api/applications${query}`);
      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setApplications(await response.json());
    } catch (requestError) {
      setError(requestError.message || 'Could not load applications.');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submitApplication(event) {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          appliedDate: form.appliedDate || undefined,
          jobLink: form.jobLink || undefined,
        }),
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setForm(EMPTY_FORM);
      await loadApplications();
    } catch (requestError) {
      setError(requestError.message || 'Could not save application.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="app-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">JOB SEARCH</p>
          <h1>Application tracker</h1>
          <p className="subtitle">Keep every opportunity in one place.</p>
        </div>
        <span className="application-count">
          {applications.length} {applications.length === 1 ? 'application' : 'applications'}
        </span>
      </header>

      {error && (
        <div className="message message-error" role="alert">
          {error}
        </div>
      )}

      <section className="panel" aria-labelledby="add-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">NEW ENTRY</p>
            <h2 id="add-heading">Add an application</h2>
          </div>
        </div>

        <form className="application-form" onSubmit={submitApplication}>
          <label>
            Company
            <input name="company" value={form.company} onChange={updateForm} required />
          </label>
          <label>
            Role
            <input name="role" value={form.role} onChange={updateForm} required />
          </label>
          <label>
            Status
            <select name="status" value={form.status} onChange={updateForm}>
              {STATUSES.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </label>
          <label>
            Platform
            <input
              name="platform"
              value={form.platform}
              onChange={updateForm}
              placeholder="e.g. LinkedIn, referral"
            />
          </label>
          <label>
            Applied date
            <input name="appliedDate" type="date" value={form.appliedDate} onChange={updateForm} />
          </label>
          <label>
            Job link
            <input
              name="jobLink"
              type="url"
              value={form.jobLink}
              onChange={updateForm}
              placeholder="https://"
            />
          </label>
          <label className="field-wide">
            Notes
            <textarea name="notes" rows="3" value={form.notes} onChange={updateForm} />
          </label>
          <div className="form-actions field-wide">
            <button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Add application'}
            </button>
          </div>
        </form>
      </section>

      <section className="panel" aria-labelledby="list-heading">
        <div className="section-heading list-heading">
          <div>
            <p className="eyebrow">YOUR PIPELINE</p>
            <h2 id="list-heading">Applications</h2>
          </div>
          <label className="filter-control">
            <span>Filter by status</span>
            <select value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option value="">All statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </label>
        </div>

        {loading ? (
          <p className="empty-state">Loading applications…</p>
        ) : applications.length === 0 ? (
          <p className="empty-state">No applications found. Add one above to get started.</p>
        ) : (
          <div className="application-list">
            {applications.map((application) => (
              <article className="application-card" key={application._id}>
                <div className="application-card-heading">
                  <div>
                    <h3>{application.role}</h3>
                    <p className="company-name">{application.company}</p>
                  </div>
                  <span className={`status-badge status-${application.status.toLowerCase()}`}>
                    {application.status}
                  </span>
                </div>
                <div className="application-meta">
                  {application.platform && <span>{application.platform}</span>}
                  {application.appliedDate && (
                    <span>{new Date(application.appliedDate).toLocaleDateString()}</span>
                  )}
                  {application.jobLink && (
                    <a href={application.jobLink} target="_blank" rel="noreferrer">Job posting</a>
                  )}
                </div>
                {application.notes && <p className="application-notes">{application.notes}</p>}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
