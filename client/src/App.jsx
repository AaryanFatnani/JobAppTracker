import { useCallback, useEffect, useState } from 'react';

const STATUSES = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'company', label: 'Company A-Z' },
];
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
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/applications');
      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setApplications(await response.json());
    } catch (requestError) {
      setError(requestError.message || 'Could not load applications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const statusCounts = STATUSES.reduce((counts, status) => {
    counts[status] = applications.filter((application) => application.status === status).length;
    return counts;
  }, {});

  const normalizedSearch = search.trim().toLocaleLowerCase();
  const visibleApplications = applications
    .filter((application) => !filter || application.status === filter)
    .filter((application) => {
      if (!normalizedSearch) {
        return true;
      }

      return [application.company, application.role]
        .some((value) => value?.toLocaleLowerCase().includes(normalizedSearch));
    })
    .sort((first, second) => {
      if (sortOrder === 'company') {
        return (first.company || '').localeCompare(second.company || '', undefined, {
          sensitivity: 'base',
        });
      }

      const getDate = (application) => {
        const date = application.createdAt || application.appliedDate;
        return date ? new Date(date).getTime() : 0;
      };
      const dateDifference = getDate(first) - getDate(second);
      return sortOrder === 'oldest' ? dateDifference : -dateDifference;
    });

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
  }

  function editApplication(application) {
    setEditingId(application._id);
    setForm({
      company: application.company || '',
      role: application.role || '',
      status: application.status || STATUSES[0],
      platform: application.platform || '',
      appliedDate: application.appliedDate
        ? new Date(application.appliedDate).toISOString().slice(0, 10)
        : '',
      jobLink: application.jobLink || '',
      notes: application.notes || '',
    });
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function submitApplication(event) {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      const response = await fetch(
        editingId ? `/api/applications/${editingId}` : '/api/applications',
        {
          method: editingId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...form,
            appliedDate: form.appliedDate || undefined,
            jobLink: form.jobLink || undefined,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      resetForm();
      await loadApplications();
    } catch (requestError) {
      setError(requestError.message || 'Could not save application.');
    } finally {
      setSaving(false);
    }
  }

  async function updateApplicationStatus(application, status) {
    setSaving(true);
    setError('');

    try {
      const response = await fetch(`/api/applications/${application._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      await loadApplications();
    } catch (requestError) {
      setError(requestError.message || 'Could not update application status.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteApplication(application) {
    if (!window.confirm('Delete this application?')) {
      return;
    }

    setSaving(true);
    setError('');

    try {
      const response = await fetch(`/api/applications/${application._id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      if (editingId === application._id) {
        resetForm();
      }
      await loadApplications();
    } catch (requestError) {
      setError(requestError.message || 'Could not delete application.');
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
            <h2 id="add-heading">{editingId ? 'Edit application' : 'Add an application'}</h2>
          </div>
        </div>

        <form className="application-form" onSubmit={submitApplication}>
          <label>
            Company
            <input name="company" value={form.company} onChange={updateForm} disabled={saving} required />
          </label>
          <label>
            Role
            <input name="role" value={form.role} onChange={updateForm} disabled={saving} required />
          </label>
          <label>
            Status
            <select name="status" value={form.status} onChange={updateForm} disabled={saving}>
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
              disabled={saving}
            />
          </label>
          <label>
            Applied date
            <input name="appliedDate" type="date" value={form.appliedDate} onChange={updateForm} disabled={saving} />
          </label>
          <label>
            Job link
            <input
              name="jobLink"
              type="url"
              value={form.jobLink}
              onChange={updateForm}
              placeholder="https://"
              disabled={saving}
            />
          </label>
          <label className="field-wide">
            Notes
            <textarea name="notes" rows="3" value={form.notes} onChange={updateForm} disabled={saving} />
          </label>
          <div className="form-actions field-wide">
            <button type="submit" disabled={saving}>
              {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add application'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn-secondary"
                disabled={saving}
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel" aria-labelledby="list-heading">
        <div className="section-heading list-heading">
          <div>
            <p className="eyebrow">YOUR PIPELINE</p>
            <h2 id="list-heading">Applications</h2>
          </div>
        </div>

        <div className="stats-bar" aria-label="Application counts by status">
          {STATUSES.map((status) => (
            <span
              key={status}
              className={`stat-chip status-badge status-${status.toLowerCase()}`}
            >
              {status} <strong>{statusCounts[status]}</strong>
            </span>
          ))}
        </div>

        <div className="list-controls">
          <label className="search-control">
            <span>Search company or role</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search applications"
            />
          </label>
          <label className="filter-control">
            <span>Filter by status</span>
            <select value={filter} onChange={(event) => setFilter(event.target.value)} disabled={saving}>
              <option value="">All statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </label>
          <label className="sort-control">
            <span>Sort by</span>
            <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
        </div>

        {loading ? (
          <p className="empty-state">Loading applications…</p>
        ) : visibleApplications.length === 0 ? (
          search.trim() || filter
            ? <p className="empty-state">No applications match your search and filters.</p>
            : <p className="empty-state">No applications found. Add one above to get started.</p>
        ) : (
          <div className="application-list">
            {visibleApplications.map((application) => (
              <article className="application-card" key={application._id}>
                <div className="application-card-heading">
                  <div>
                    <h3>{application.role}</h3>
                    <p className="company-name">{application.company}</p>
                  </div>
                  <div className="card-actions">
                    <select
                      className="card-status-select"
                      aria-label={`Status for ${application.company} - ${application.role}`}
                      value={application.status}
                      disabled={saving}
                      onChange={(event) => updateApplicationStatus(application, event.target.value)}
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={saving}
                      onClick={() => editApplication(application)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn-danger"
                      disabled={saving}
                      onClick={() => deleteApplication(application)}
                    >
                      Delete
                    </button>
                  </div>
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
