import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Download,
  LayoutDashboard,
  PackageCheck,
  PlusCircle,
  School
} from 'lucide-react';

const MATERIAL_TYPES = [
  'Textbooks',
  'Exercise books',
  'Storybooks and readers',
  'Library books',
  'Teacher guides',
  'Pens and pencils',
  'Rulers and geometry sets',
  'Chalk and whiteboard markers',
  'Teaching aids',
  'Science learning kits',
  'Mathematics manipulatives',
  'Desks and chairs',
  'School bags',
  'Digital learning devices',
  'Assistive learning devices',
  'Sports equipment',
  'Other learning materials'
];

function readStoredArray(key) {
  const stored = localStorage.getItem(key);
  if (!stored) return [];

  try {
    const parsed = JSON.parse(stored);
    if (Array.isArray(parsed)) return parsed;
    console.error(`Saved data for "${key}" is not a list.`);
  } catch (error) {
    console.error(`Could not read saved data for "${key}".`, error);
  }
  return [];
}

function normalizeText(value) {
  return (value || '').trim().toLowerCase();
}

function downloadCSV(filename, rows) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map(row => headers
      .map(header => `"${String(row[header] ?? '').replace(/"/g, '""')}"`)
      .join(',')
    )
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function newSupportForm() {
  return {
    date: new Date().toISOString().slice(0, 10),
    schoolCode: '',
    schoolName: '',
    regionalDirector: '',
    region: '',
    county: '',
    cluster: '',
    contact: '',
    material: '',
    quantity: '',
    studentsReached: '',
    dataAssistant: '',
    comments: ''
  };
}

export default function App() {
  const [tab, setTab] = useState('dashboard');
  const [schools, setSchools] = useState(() => readStoredArray('meal_schools'));
  const [supportEntries, setSupportEntries] = useState(() => readStoredArray('meal_support_entries'));
  const [searchQuery, setSearchQuery] = useState('');
  const [formError, setFormError] = useState('');
  const [supportForm, setSupportForm] = useState(newSupportForm);

  useEffect(() => {
    localStorage.setItem('meal_schools', JSON.stringify(schools));
  }, [schools]);

  useEffect(() => {
    localStorage.setItem('meal_support_entries', JSON.stringify(supportEntries));
  }, [supportEntries]);

  const schoolByCode = useMemo(() => {
    const code = supportForm.schoolCode.trim().toUpperCase();
    return code ? schools.find(school => school.schoolCode.toUpperCase() === code) : null;
  }, [supportForm.schoolCode, schools]);

  const handleSchoolCodeChange = (rawCode) => {
    const schoolCode = rawCode.trimStart().toUpperCase();
    const match = schools.find(school => school.schoolCode.toUpperCase() === schoolCode.trim());
    setFormError('');
    setSupportForm(previous => {
      const wasRegisteredSchool = schools.some(
        school => school.schoolCode.toUpperCase() === previous.schoolCode.trim().toUpperCase()
      );
      return {
        ...previous,
        schoolCode,
        ...(match ? {
          schoolName: match.schoolName,
          regionalDirector: match.regionalDirector,
          region: match.region,
          county: match.county,
          cluster: match.cluster,
          contact: match.contact
        } : wasRegisteredSchool ? {
          schoolName: '',
          regionalDirector: '',
          region: '',
          county: '',
          cluster: '',
          contact: ''
        } : {})
      };
    });
  };

  const handleSchoolNameChange = (rawName) => {
    const match = schools.find(
      school => normalizeText(school.schoolName) === normalizeText(rawName)
    );
    setFormError('');
    setSupportForm(previous => {
      const wasRegisteredSchool = schools.some(
        school => school.schoolCode.toUpperCase() === previous.schoolCode.trim().toUpperCase()
      );
      return {
        ...previous,
        schoolName: rawName,
        ...(match ? {
          schoolCode: match.schoolCode,
          regionalDirector: match.regionalDirector,
          region: match.region,
          county: match.county,
          cluster: match.cluster,
          contact: match.contact
        } : wasRegisteredSchool ? {
          schoolCode: '',
          regionalDirector: '',
          region: '',
          county: '',
          cluster: '',
          contact: ''
        } : {})
      };
    });
  };

  const handleRegionChange = (region) => {
    const regionalRecords = schools.filter(
      school => normalizeText(school.region) === normalizeText(region)
    );
    const directors = [...new Set(regionalRecords.map(school => school.regionalDirector).filter(Boolean))];
    setSupportForm(previous => ({
      ...previous,
      region,
      regionalDirector: directors.length === 1 ? directors[0] : ''
    }));
  };

  const handleSupportSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    const requiredFields = [
      ['date', 'Support date'],
      ['schoolCode', 'School ID'],
      ['schoolName', 'School name'],
      ['regionalDirector', 'Regional director'],
      ['region', 'Region'],
      ['county', 'County / district'],
      ['cluster', 'School group / cluster'],
      ['contact', 'School contact'],
      ['material', 'Learning material'],
      ['quantity', 'Quantity delivered'],
      ['studentsReached', 'Students reached'],
      ['dataAssistant', 'Recorded by'],
      ['comments', 'Notes']
    ];
    const missingFields = requiredFields
      .filter(([field]) => !String(supportForm[field]).trim())
      .map(([, label]) => label);

    if (missingFields.length) {
      setFormError(`Complete all fields before saving: ${missingFields.join(', ')}.`);
      return;
    }

    const schoolCode = supportForm.schoolCode.trim().toUpperCase();
    const duplicateName = schools.find(school =>
      normalizeText(school.schoolName) === normalizeText(supportForm.schoolName) &&
      school.schoolCode.toUpperCase() !== schoolCode
    );
    if (duplicateName) {
      setFormError(`This school name is already registered under School ID ${duplicateName.schoolCode}.`);
      return;
    }

    const schoolRecord = {
      schoolCode,
      schoolName: supportForm.schoolName.trim(),
      regionalDirector: supportForm.regionalDirector.trim(),
      region: supportForm.region.trim(),
      county: supportForm.county.trim(),
      cluster: supportForm.cluster.trim(),
      contact: supportForm.contact.trim()
    };
    const entry = {
      ...supportForm,
      ...schoolRecord,
      quantity: Number(supportForm.quantity),
      studentsReached: Number(supportForm.studentsReached),
      dataAssistant: supportForm.dataAssistant.trim(),
      comments: supportForm.comments.trim(),
      timestamp: new Date().toISOString()
    };

    setSchools(previous => {
      const exists = previous.some(school => school.schoolCode.toUpperCase() === schoolCode);
      return exists
        ? previous.map(school => school.schoolCode.toUpperCase() === schoolCode ? schoolRecord : school)
        : [schoolRecord, ...previous];
    });
    setSupportEntries(previous => [entry, ...previous]);
    setSupportForm(newSupportForm());
  };

  const filteredSchools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return schools;
    return schools.filter(school =>
      `${school.schoolCode} ${school.schoolName} ${school.regionalDirector} ${school.region} ${school.county} ${school.cluster}`
        .toLowerCase()
        .includes(query)
    );
  }, [schools, searchQuery]);

  const totalMaterials = supportEntries.reduce((sum, entry) => sum + Number(entry.quantity || 0), 0);
  const totalStudentsReached = supportEntries.reduce(
    (sum, entry) => sum + Number(entry.studentsReached || 0),
    0
  );

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <BookOpen size={22} color="#00ced1" />
          <h1>MEAL NGO <span>School Support</span></h1>
        </div>
        <nav className="nav" aria-label="Main navigation">
          <button className={tab === 'dashboard' ? 'active' : ''} onClick={() => setTab('dashboard')}>
            <LayoutDashboard size={14} /> Dashboard
          </button>
          <button className={tab === 'schools' ? 'active' : ''} onClick={() => setTab('schools')}>
            <School size={14} /> Schools
          </button>
          <button className={tab === 'support' ? 'active' : ''} onClick={() => setTab('support')}>
            <PlusCircle size={14} /> Record Support
          </button>
          <button className={tab === 'materials' ? 'active' : ''} onClick={() => setTab('materials')}>
            <PackageCheck size={14} /> Materials Tracker
          </button>
        </nav>
      </header>

      <main className="main">
        {tab === 'dashboard' && (
          <>
            <div className="grid-4">
              <div className="card">
                <div className="kpi-label">Schools in the Register</div>
                <div className="kpi-value">{schools.length}</div>
              </div>
              <div className="card">
                <div className="kpi-label">School Support Records</div>
                <div className="kpi-value">{supportEntries.length}</div>
              </div>
              <div className="card">
                <div className="kpi-label">Learning Materials Delivered</div>
                <div className="kpi-value">{totalMaterials}</div>
              </div>
              <div className="card">
                <div className="kpi-label">Students Reached</div>
                <div className="kpi-value">{totalStudentsReached}</div>
              </div>
            </div>
            <div className="card">
              <h2>Export MEAL Data</h2>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <button className="btn" onClick={() => downloadCSV('meal_schools.csv', schools)}>
                  <Download size={16} /> Export School Register
                </button>
                <button className="btn btn-secondary" onClick={() => downloadCSV('meal_school_support.csv', supportEntries)}>
                  <Download size={16} /> Export Support Records
                </button>
              </div>
            </div>
          </>
        )}

        {tab === 'schools' && (
          <div className="card">
            <h2>School Register & Regional Coverage</h2>
            <p>Regional directors can oversee multiple school groups. Each school is listed under its region, director, and cluster.</p>
            <div className="field" style={{ maxWidth: 520, margin: '16px 0' }}>
              <label htmlFor="school-search">Search schools, regional directors, or locations</label>
              <input
                id="school-search"
                placeholder="School ID, school name, regional director, region..."
                value={searchQuery}
                onChange={event => setSearchQuery(event.target.value)}
              />
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>School ID</th>
                    <th>School Name</th>
                    <th>Regional Director</th>
                    <th>Region</th>
                    <th>County / District</th>
                    <th>School Group / Cluster</th>
                    <th>Contact</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSchools.map(school => (
                    <tr key={school.schoolCode}>
                      <td><span className="badge">{school.schoolCode}</span></td>
                      <td>{school.schoolName}</td>
                      <td>{school.regionalDirector}</td>
                      <td>{school.region}</td>
                      <td>{school.county}</td>
                      <td>{school.cluster}</td>
                      <td>{school.contact}</td>
                    </tr>
                  ))}
                  {filteredSchools.length === 0 && (
                    <tr><td colSpan="7">No schools found. Record school support to add a school to the register.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'support' && (
          <>
            <div className="card">
              <h2>Record Learning Materials for a School</h2>
              <p>Enter a School ID or school name to auto-fill details already in the register. Regional directors may oversee many schools.</p>

              {formError && (
                <div className="alert alert-danger" role="alert">
                  <strong>Cannot save:</strong> {formError}
                </div>
              )}
              {schoolByCode && (
                <div className="alert alert-success">
                  <strong>School found:</strong> Details were filled from the school register.
                </div>
              )}

              <form onSubmit={handleSupportSubmit}>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="support-date">Support Date</label>
                    <input id="support-date" type="date" value={supportForm.date}
                      onChange={event => setSupportForm({ ...supportForm, date: event.target.value })} required />
                  </div>
                  <div className="field">
                    <label htmlFor="school-code">School ID (auto-fills a registered school)</label>
                    <input id="school-code" value={supportForm.schoolCode}
                      onChange={event => handleSchoolCodeChange(event.target.value)} required />
                  </div>
                  <div className="field">
                    <label htmlFor="school-name">School Name</label>
                    <input id="school-name" value={supportForm.schoolName}
                      onChange={event => handleSchoolNameChange(event.target.value)} required />
                  </div>
                  <div className="field">
                    <label htmlFor="regional-director">Regional Director</label>
                    <input id="regional-director" value={supportForm.regionalDirector}
                      onChange={event => setSupportForm({ ...supportForm, regionalDirector: event.target.value })} required />
                  </div>
                  <div className="field">
                    <label htmlFor="region">Region</label>
                    <input id="region" value={supportForm.region}
                      onChange={event => handleRegionChange(event.target.value)} required />
                  </div>
                  <div className="field">
                    <label htmlFor="county">County / District</label>
                    <input id="county" value={supportForm.county}
                      onChange={event => setSupportForm({ ...supportForm, county: event.target.value })} required />
                  </div>
                  <div className="field">
                    <label htmlFor="cluster">School Group / Cluster</label>
                    <input id="cluster" value={supportForm.cluster}
                      onChange={event => setSupportForm({ ...supportForm, cluster: event.target.value })} required />
                  </div>
                  <div className="field">
                    <label htmlFor="contact">School Contact</label>
                    <input id="contact" value={supportForm.contact}
                      onChange={event => setSupportForm({ ...supportForm, contact: event.target.value })} required />
                  </div>
                  <div className="field">
                    <label htmlFor="material">Learning Material</label>
                    <select id="material" value={supportForm.material}
                      onChange={event => setSupportForm({ ...supportForm, material: event.target.value })} required>
                      <option value="">Select a material</option>
                      {MATERIAL_TYPES.map(material => <option key={material} value={material}>{material}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="quantity">Quantity Delivered</label>
                    <input id="quantity" type="number" min="1" step="1" value={supportForm.quantity}
                      onChange={event => setSupportForm({ ...supportForm, quantity: event.target.value })} required />
                  </div>
                  <div className="field">
                    <label htmlFor="students-reached">Students Reached</label>
                    <input id="students-reached" type="number" min="0" step="1" value={supportForm.studentsReached}
                      onChange={event => setSupportForm({ ...supportForm, studentsReached: event.target.value })} required />
                  </div>
                  <div className="field">
                    <label htmlFor="data-assistant">Recorded By</label>
                    <input id="data-assistant" value={supportForm.dataAssistant}
                      onChange={event => setSupportForm({ ...supportForm, dataAssistant: event.target.value })} required />
                  </div>
                  <div className="field" style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor="support-comments">Notes</label>
                    <textarea id="support-comments" rows="3" value={supportForm.comments}
                      onChange={event => setSupportForm({ ...supportForm, comments: event.target.value })} required />
                  </div>
                </div>
                <button type="submit" className="btn" style={{ marginTop: 16 }}>
                  <PlusCircle size={16} /> Save School Support
                </button>
              </form>
            </div>
          </>
        )}

        {tab === 'materials' && (
          <div className="card">
            <h2>School Materials Tracker</h2>
            <p>Each row records one material delivery to a school, including the number of students reached.</p>
            <div className="table-wrap" style={{ marginTop: 16 }}>
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>School ID</th>
                    <th>School Name</th>
                    <th>Regional Director</th>
                    <th>Region / County</th>
                    <th>School Group</th>
                    <th>Material</th>
                    <th>Quantity</th>
                    <th>Students Reached</th>
                    <th>Recorded By</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {supportEntries.map((entry, index) => (
                    <tr key={`${entry.schoolCode}-${entry.timestamp}-${index}`}>
                      <td>{entry.date}</td>
                      <td>{entry.schoolCode}</td>
                      <td>{entry.schoolName}</td>
                      <td>{entry.regionalDirector}</td>
                      <td>{entry.region} / {entry.county}</td>
                      <td>{entry.cluster}</td>
                      <td>{entry.material}</td>
                      <td>{entry.quantity}</td>
                      <td>{entry.studentsReached}</td>
                      <td>{entry.dataAssistant}</td>
                      <td>{entry.comments}</td>
                    </tr>
                  ))}
                  {supportEntries.length === 0 && (
                    <tr><td colSpan="11">No material deliveries recorded yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
