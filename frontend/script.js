/* ===== CONFIG — UPDATE THIS after deploying backend to HF Spaces ===== */
const API = 'https://zakwan2006-student-management-app.hf.space';
const PER_PAGE = 25;
let allStudents = [];
let currentPage = 1;
let editingId = null;
let deletingId = null;

/* ===== DOM REFS ===== */
const $ = s => document.querySelector(s);
const tableBody = $('#table-body');
const tableWrapper = $('#table-wrapper');
const spinner = $('#loading-spinner');
const emptyState = $('#empty-state');
const pagination = $('#pagination');
const pageInfo = $('#page-info');
const prevBtn = $('#prev-btn');
const nextBtn = $('#next-btn');
const searchInput = $('#search-input');
const modalOverlay = $('#modal-overlay');
const deleteOverlay = $('#delete-overlay');
const searchOverlay = $('#search-overlay');
const studentForm = $('#student-form');
const modalTitle = $('#modal-title');
const modalSubmit = $('#modal-submit');
const fStudentID = $('#f-StudentID');

/* ===== TOAST ===== */
function toast(msg, type = 'info') {
    const c = $('#toast-container');
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(() => { el.classList.add('removing'); setTimeout(() => el.remove(), 300); }, 3000);
}

/* ===== MODAL HELPERS ===== */
function openModal(overlay) { overlay.classList.add('active'); }
function closeModal(overlay) { overlay.classList.remove('active'); }

/* ===== FIELD MAP (API alias -> CSV column) ===== */
const FIELDS = [
    { key: 'StudentID', alias: 'StudentID' },
    { key: 'CGPA', alias: 'CGPA' },
    { key: 'Internships', alias: 'Internships' },
    { key: 'Projects', alias: 'Projects' },
    { key: 'Workshops_Certifications', alias: 'Workshops/Certifications' },
    { key: 'AptitudeTestScore', alias: 'Aptitude Test Score' },
    { key: 'SoftSkillsRating', alias: 'Soft Skills Rating' },
    { key: 'ExtracurricularActivities', alias: 'Extracurricular Activities' },
    { key: 'PlacementTraining', alias: 'Placement Training' },
    { key: 'SSC_Marks', alias: 'SSC Marks' },
    { key: 'HSC_Marks', alias: 'HSC Marks' },
    { key: 'PlacementStatus', alias: 'Placement Status' },
];

/* CSV uses these column names */
const COL = {
    id: 'StudentID', cgpa: 'CGPA', intern: 'Internships', proj: 'Projects',
    ws: 'Workshops_Certifications', apt: 'AptitudeTestScore', ss: 'SoftSkillsRating',
    ec: 'ExtracurricularActivities', pt: 'PlacementTraining',
    ssc: 'SSC_Marks', hsc: 'HSC_Marks', status: 'PlacementStatus'
};

/* ===== FETCH ALL STUDENTS ===== */
async function fetchStudents() {
    spinner.style.display = 'flex';
    tableWrapper.style.display = 'none';
    pagination.style.display = 'none';
    emptyState.style.display = 'none';
    try {
        const res = await fetch(`${API}/data`);
        if (!res.ok) throw new Error('Failed to fetch');
        allStudents = await res.json();
        updateStats();
        currentPage = 1;
        renderTable();
    } catch (e) {
        toast('Failed to load students. Is the server running?', 'error');
        emptyState.style.display = 'flex';
    } finally {
        spinner.style.display = 'none';
    }
}

/* ===== STATS ===== */
function updateStats() {
    const total = allStudents.length;
    const placed = allStudents.filter(s => s[COL.status] === 'Placed').length;
    const notPlaced = total - placed;
    const avgCGPA = total ? (allStudents.reduce((a, s) => a + (s[COL.cgpa] || 0), 0) / total).toFixed(2) : '—';
    $('#total-students').textContent = total.toLocaleString();
    $('#placed-students').textContent = placed.toLocaleString();
    $('#not-placed-students').textContent = notPlaced.toLocaleString();
    $('#avg-cgpa').textContent = avgCGPA;
}

/* ===== RENDER TABLE ===== */
function renderTable() {
    const total = allStudents.length;
    if (total === 0) {
        tableWrapper.style.display = 'none';
        pagination.style.display = 'none';
        emptyState.style.display = 'flex';
        return;
    }
    emptyState.style.display = 'none';
    tableWrapper.style.display = 'block';

    const totalPages = Math.ceil(total / PER_PAGE);
    if (currentPage > totalPages) currentPage = totalPages;
    const start = (currentPage - 1) * PER_PAGE;
    const pageData = allStudents.slice(start, start + PER_PAGE);

    tableBody.innerHTML = pageData.map(s => {
        const isPlaced = s[COL.status] === 'Placed';
        return `<tr>
            <td>${s[COL.id]}</td>
            <td>${s[COL.cgpa]}</td>
            <td>${s[COL.intern]}</td>
            <td>${s[COL.proj]}</td>
            <td>${s[COL.ws]}</td>
            <td>${s[COL.apt]}</td>
            <td>${s[COL.ss]}</td>
            <td>${s[COL.ec]}</td>
            <td>${s[COL.pt]}</td>
            <td>${s[COL.ssc]}</td>
            <td>${s[COL.hsc]}</td>
            <td><span class="badge ${isPlaced ? 'badge-placed' : 'badge-not-placed'}">${isPlaced ? 'Placed' : 'Not Placed'}</span></td>
            <td><div class="actions-cell">
                <button class="action-btn edit" onclick="openEdit(${s[COL.id]})" title="Edit">✎ Edit</button>
                <button class="action-btn delete" onclick="openDelete(${s[COL.id]})" title="Delete">✕ Delete</button>
            </div></td>
        </tr>`;
    }).join('');

    pagination.style.display = totalPages > 1 ? 'flex' : 'none';
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
    prevBtn.disabled = currentPage <= 1;
    nextBtn.disabled = currentPage >= totalPages;
}

/* ===== PAGINATION ===== */
prevBtn.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderTable(); } });
nextBtn.addEventListener('click', () => { currentPage++; renderTable(); });

/* ===== SEARCH BY ID ===== */
$('#search-btn').addEventListener('click', searchById);
searchInput.addEventListener('keydown', e => { if (e.key === 'Enter') searchById(); });

async function searchById() {
    const id = parseInt(searchInput.value);
    if (!id) { toast('Please enter a valid Student ID', 'error'); return; }
    try {
        const res = await fetch(`${API}/data/${id}`);
        const data = await res.json();
        if (data.detail) { toast(data.detail, 'error'); return; }
        showSearchResult(data);
    } catch { toast('Student not found', 'error'); }
}

function showSearchResult(s) {
    const body = $('#search-result-body');
    const labels = {
        [COL.id]: 'Student ID', [COL.cgpa]: 'CGPA', [COL.intern]: 'Internships',
        [COL.proj]: 'Projects', [COL.ws]: 'Workshops/Certs', [COL.apt]: 'Aptitude Score',
        [COL.ss]: 'Soft Skills', [COL.ec]: 'Extracurricular', [COL.pt]: 'Placement Training',
        [COL.ssc]: 'SSC Marks', [COL.hsc]: 'HSC Marks', [COL.status]: 'Status'
    };
    body.innerHTML = `<div class="search-detail-grid">${Object.entries(labels).map(([k, l]) =>
        `<div class="search-detail-item"><span class="label">${l}</span><span class="value">${s[k] ?? '—'}</span></div>`
    ).join('')}</div>`;
    openModal(searchOverlay);
}

$('#search-close').addEventListener('click', () => closeModal(searchOverlay));
$('#search-result-close').addEventListener('click', () => closeModal(searchOverlay));

/* ===== ADD STUDENT ===== */
$('#add-student-btn').addEventListener('click', () => {
    editingId = null;
    modalTitle.textContent = 'Add New Student';
    modalSubmit.textContent = 'Add Student';
    studentForm.reset();
    fStudentID.disabled = false;
    openModal(modalOverlay);
});

/* ===== EDIT STUDENT ===== */
function openEdit(id) {
    const s = allStudents.find(x => x[COL.id] === id);
    if (!s) return;
    editingId = id;
    modalTitle.textContent = `Edit Student #${id}`;
    modalSubmit.textContent = 'Save Changes';
    fStudentID.value = s[COL.id]; fStudentID.disabled = true;
    $('#f-CGPA').value = s[COL.cgpa];
    $('#f-Internships').value = s[COL.intern];
    $('#f-Projects').value = s[COL.proj];
    $('#f-Workshops').value = s[COL.ws];
    $('#f-Aptitude').value = s[COL.apt];
    $('#f-SoftSkills').value = s[COL.ss];
    $('#f-ExtraCurricular').value = s[COL.ec];
    $('#f-PlacementTraining').value = s[COL.pt];
    $('#f-SSC').value = s[COL.ssc];
    $('#f-HSC').value = s[COL.hsc];
    $('#f-PlacementStatus').value = s[COL.status] === 'Placed' ? 'Placed' : 'Not Placed';
    openModal(modalOverlay);
}

/* ===== FORM SUBMIT (ADD / UPDATE) ===== */
studentForm.addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(studentForm);
    if (editingId !== null) {
        /* PUT update */
        const body = {};
        FIELDS.forEach(f => {
            if (f.key === 'StudentID') return;
            const v = fd.get(f.alias);
            if (v !== '' && v !== null) {
                if (['CGPA', 'SoftSkillsRating'].includes(f.key)) body[f.alias] = parseFloat(v);
                else if (['Internships', 'Projects', 'Workshops_Certifications', 'AptitudeTestScore', 'SSC_Marks', 'HSC_Marks'].includes(f.key)) body[f.alias] = parseInt(v);
                else body[f.alias] = v;
            }
        });
        try {
            const res = await fetch(`${API}/data/update/${editingId}`, {
                method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
            });
            const data = await res.json();
            if (data.detail) { toast(data.detail, 'error'); return; }
            toast('Student updated successfully!', 'success');
            closeModal(modalOverlay);
            fetchStudents();
        } catch { toast('Update failed', 'error'); }
    } else {
        /* POST add */
        const body = {};
        FIELDS.forEach(f => {
            const v = fd.get(f.alias);
            if (['CGPA', 'SoftSkillsRating'].includes(f.key)) body[f.alias] = parseFloat(v);
            else if (['StudentID', 'Internships', 'Projects', 'Workshops_Certifications', 'AptitudeTestScore', 'SSC_Marks', 'HSC_Marks'].includes(f.key)) body[f.alias] = parseInt(v);
            else body[f.alias] = v;
        });
        try {
            const res = await fetch(`${API}/data/add`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
            });
            const data = await res.json();
            if (data.detail) { toast(data.detail, 'error'); return; }
            toast('Student added successfully!', 'success');
            closeModal(modalOverlay);
            fetchStudents();
        } catch { toast('Add failed', 'error'); }
    }
});

/* ===== DELETE ===== */
function openDelete(id) {
    deletingId = id;
    $('#delete-id').textContent = `#${id}`;
    openModal(deleteOverlay);
}
$('#delete-confirm').addEventListener('click', async () => {
    if (!deletingId) return;
    try {
        const res = await fetch(`${API}/data/delete/${deletingId}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.detail) { toast(data.detail, 'error'); return; }
        toast('Student deleted successfully!', 'success');
        closeModal(deleteOverlay);
        fetchStudents();
    } catch { toast('Delete failed', 'error'); }
});

/* ===== MODAL CLOSE HANDLERS ===== */
$('#modal-close').addEventListener('click', () => closeModal(modalOverlay));
$('#modal-cancel').addEventListener('click', () => closeModal(modalOverlay));
$('#delete-close').addEventListener('click', () => closeModal(deleteOverlay));
$('#delete-cancel').addEventListener('click', () => closeModal(deleteOverlay));

/* close on overlay click */
[modalOverlay, deleteOverlay, searchOverlay].forEach(ov => {
    ov.addEventListener('click', e => { if (e.target === ov) closeModal(ov); });
});

/* ===== REFRESH ===== */
$('#refresh-btn').addEventListener('click', () => { toast('Refreshing...', 'info'); fetchStudents(); });

/* ===== INIT ===== */
fetchStudents();
