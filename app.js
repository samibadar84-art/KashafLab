// State Management
let visitors = JSON.parse(localStorage.getItem('kashaf_visitors')) || [];

// Initialize Icons
lucide.createIcons();

// DOM Elements
const tabs = document.querySelectorAll('.nav-item');
const tabContents = document.querySelectorAll('.tab-content');
const themeToggle = document.getElementById('themeToggle');
const registrationForm = document.getElementById('registrationForm');
const globalSearch = document.getElementById('globalSearch');
const logSearch = document.getElementById('logSearch');
const filterType = document.getElementById('filterType');

// Current Date
document.getElementById('currentDate').innerText = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
});

// --- Navigation ---
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-tab');
        switchTab(target);
    });
});

function switchTab(target) {
    tabs.forEach(t => t.classList.remove('active'));
    tabContents.forEach(c => c.classList.remove('active'));

    document.querySelector(`[data-tab="${target}"]`).classList.add('active');
    document.getElementById(`${target}Tab`).classList.add('active');
    
    if (target === 'visitors' || target === 'dashboard') {
        renderVisitors();
    }
    if (target === 'remarks') {
        renderRemarks();
    }
    if (target === 'addresses') {
        renderAddresses();
    }
}

// --- Theme Toggle ---
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
    document.body.classList.toggle('light-theme');
    const isDark = document.body.classList.contains('dark-theme');
    themeToggle.querySelector('span').innerText = isDark ? 'Light Mode' : 'Dark Mode';
    themeToggle.querySelector('i').setAttribute('data-lucide', isDark ? 'sun' : 'moon');
    lucide.createIcons();
});

// --- Registration Logic ---
function setDefaultTime() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    document.getElementById('inTime').value = `${hours}:${minutes}`;
}

// Set default time on load and tab switch
setDefaultTime();

registrationForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const newVisitor = {
        id: Date.now(),
        name: document.getElementById('visitorName').value,
        age: document.getElementById('visitorAge').value,
        gender: document.getElementById('visitorGender').value,
        cnic: document.getElementById('visitorCNIC').value,
        contact: document.getElementById('visitorContact').value,
        purpose: document.getElementById('visitorPurpose').value,
        address: document.getElementById('visitorAddress').value,
        inTime: document.getElementById('inTime').value,
        outTime: document.getElementById('outTime').value,
        remarks: document.getElementById('visitorRemarks').value,
        date: new Date().toISOString(),
        status: 'Active'
    };

    visitors.unshift(newVisitor);
    saveData();
    registrationForm.reset();
    setDefaultTime();
    alert('Visitor Registered Successfully!');
    updateDashboard();
    switchTab('dashboard');
});

function saveData() {
    localStorage.setItem('kashaf_visitors', JSON.stringify(visitors));
}

// --- Rendering Logic ---
function renderVisitors(filter = '') {
    const tableBody = document.getElementById('visitorLogBody');
    const recentTableBody = document.querySelector('#recentVisitorsTable tbody');
    const type = filterType.value;
    
    let filtered = visitors.filter(v => {
        const term = filter.toLowerCase();
        if (type === 'name') return v.name.toLowerCase().includes(term);
        if (type === 'cnic') return (v.cnic || '').toLowerCase().includes(term);
        if (type === 'contact') return v.contact.toLowerCase().includes(term);
        
        // All fields search
        return v.name.toLowerCase().includes(term) || 
               (v.cnic || '').toLowerCase().includes(term) || 
               v.contact.toLowerCase().includes(term) ||
               v.purpose.toLowerCase().includes(term) ||
               (v.remarks || '').toLowerCase().includes(term);
    });

    // Render Log Table
    if (tableBody) {
        tableBody.innerHTML = filtered.map(v => `
            <tr>
                <td><strong>${v.name}</strong><br><small>${v.age}y, ${v.gender}</small></td>
                <td>${v.cnic || 'N/A'}<br>${v.contact}</td>
                <td>${v.purpose}</td>
                <td><i data-lucide="arrow-right" class="icon-sm"></i> ${v.inTime}<br><i data-lucide="arrow-left" class="icon-sm"></i> ${v.outTime || '--:--'}</td>
                <td><p class="truncate">${v.remarks || 'No remarks'}</p></td>
                <td>
                    <div class="action-btns">
                        <button class="btn-icon btn-whatsapp" onclick="contactWhatsApp('${v.contact}')" title="WhatsApp">
                            <i data-lucide="message-circle"></i>
                        </button>
                        <button class="btn-icon btn-view" onclick="viewDetails(${v.id})" title="View Details">
                            <i data-lucide="eye"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    // Render Recent Table (Dashboard)
    if (recentTableBody) {
        recentTableBody.innerHTML = visitors.slice(0, 5).map(v => `
            <tr>
                <td>${v.name}</td>
                <td>${v.purpose}</td>
                <td>${v.inTime}</td>
                <td><span class="status-pill ${v.status.toLowerCase()}">${v.status}</span></td>
                <td>
                    <button class="btn-icon btn-view" onclick="viewDetails(${v.id})">
                        <i data-lucide="eye"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }
    
    lucide.createIcons();
    updateDashboard();
}

function renderRemarks() {
    const grid = document.getElementById('remarksGrid');
    const visitorsWithRemarks = visitors.filter(v => v.remarks && v.remarks.trim() !== '');
    
    grid.innerHTML = visitorsWithRemarks.map(v => `
        <div class="remark-card">
            <div class="remark-header">
                <span class="remark-author">${v.name}</span>
                <span class="remark-date">${new Date(v.date).toLocaleDateString()}</span>
            </div>
            <p class="remark-text">"${v.remarks}"</p>
            <div class="remark-actions">
                <button class="btn-icon btn-whatsapp" onclick="contactWhatsApp('${v.contact}')" title="Contact on WhatsApp">
                    <i data-lucide="message-circle"></i> WhatsApp
                </button>
                <button class="btn-link" onclick="viewDetails(${v.id})">Details</button>
            </div>
        </div>
    `).join('');
    
    if (visitorsWithRemarks.length === 0) {
        grid.innerHTML = '<p style="grid-column: span 3; text-align: center; opacity: 0.5;">No remarks found.</p>';
    }
}

function renderAddresses() {
    const grid = document.getElementById('addressGrid');
    const visitorsWithAddress = visitors.filter(v => v.address && v.address.trim() !== '');
    
    grid.innerHTML = visitorsWithAddress.map(v => `
        <div class="remark-card address-card" style="border-left-color: var(--primary-red)">
            <div class="remark-header">
                <span class="remark-author">${v.name}</span>
                <span class="remark-date">${v.contact}</span>
            </div>
            <p class="remark-text" style="font-style: normal; margin-top: 1rem;">
                <i data-lucide="map-pin" class="icon-sm" style="color: var(--primary-red)"></i> 
                ${v.address}
            </p>
            <div class="remark-actions" style="margin-top: 1.5rem;">
                <button class="btn-icon btn-whatsapp" onclick="contactWhatsApp('${v.contact}')" title="Contact on WhatsApp">
                    <i data-lucide="message-circle"></i> WhatsApp
                </button>
                <button class="btn-link" onclick="viewDetails(${v.id})">Details</button>
            </div>
        </div>
    `).join('');
    
    if (visitorsWithAddress.length === 0) {
        grid.innerHTML = '<p style="grid-column: span 3; text-align: center; opacity: 0.5;">No address guidelines found.</p>';
    }
    lucide.createIcons();
}

// --- Dashboard Logic ---
function updateDashboard() {
    document.getElementById('totalVisitors').innerText = visitors.length;
    document.getElementById('activeVisitors').innerText = visitors.filter(v => v.status === 'Active').length;
    document.getElementById('completedVisits').innerText = visitors.filter(v => v.status === 'Completed').length;
}

// --- Search Logic ---
globalSearch.addEventListener('input', (e) => {
    const term = e.target.value;
    if (term.length > 0) {
        switchTab('visitors');
        logSearch.value = term;
        renderVisitors(term);
    }
});

logSearch.addEventListener('input', (e) => {
    renderVisitors(e.target.value);
});

// --- Export Data ---
function exportData() {
    if (visitors.length === 0) {
        alert('No data to export.');
        return;
    }
    
    const headers = ['Name', 'Age', 'Gender', 'CNIC', 'Contact', 'Purpose', 'In Time', 'Out Time', 'Remarks', 'Date'];
    const csvRows = [headers.join(',')];
    
    visitors.forEach(v => {
        const row = [
            `"${v.name}"`,
            v.age,
            v.gender,
            `"${v.cnic || ''}"`,
            `"${v.contact}"`,
            `"${v.purpose}"`,
            v.inTime,
            v.outTime || '',
            `"${v.remarks || ''}"`,
            new Date(v.date).toLocaleDateString()
        ];
        csvRows.push(row.join(','));
    });
    
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `Kashaf_Lab_Visitors_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

// --- WhatsApp Integration ---
function contactWhatsApp(number) {
    // Clean number (remove non-digits, handle local format)
    let cleanNumber = number.replace(/\D/g, '');
    if (cleanNumber.startsWith('0')) {
        cleanNumber = '92' + cleanNumber.substring(1); // Default to Pakistan country code for Kashaf Lab
    }
    const url = `https://wa.me/${cleanNumber}?text=Hello, this is Kashaf Diagnostic Lab.`;
    window.open(url, '_blank');
}

// --- Details Modal ---
function viewDetails(id) {
    const v = visitors.find(v => v.id === id);
    if (!v) return;

    const modal = document.getElementById('visitorModal');
    const content = document.getElementById('modalDetails');
    
    content.innerHTML = `
        <h2 style="margin-bottom: 1.5rem; color: var(--primary-blue)">Visitor Details</h2>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div><strong>Name:</strong> ${v.name}</div>
            <div><strong>Age:</strong> ${v.age}</div>
            <div><strong>Gender:</strong> ${v.gender}</div>
            <div><strong>CNIC:</strong> ${v.cnic || 'N/A'}</div>
            <div><strong>Contact:</strong> ${v.contact}</div>
            <div><strong>Purpose:</strong> ${v.purpose}</div>
            <div style="grid-column: span 2"><strong>Address:</strong> ${v.address || 'N/A'}</div>
            <div><strong>In Time:</strong> ${v.inTime}</div>
            <div><strong>Out Time:</strong> ${v.outTime || 'N/A'}</div>
            <div style="grid-column: span 2"><strong>Remarks:</strong><br>${v.remarks || 'No remarks provided.'}</div>
        </div>
        <div class="form-actions">
            <button class="btn-primary" onclick="closeModal()">Close</button>
            <button class="btn-secondary" onclick="markAsCompleted(${v.id})">Mark as Completed</button>
        </div>
    `;
    
    modal.style.display = 'block';
}

function closeModal() {
    document.getElementById('visitorModal').style.display = 'none';
}

function markAsCompleted(id) {
    const index = visitors.findIndex(v => v.id === id);
    if (index !== -1) {
        visitors[index].status = 'Completed';
        saveData();
        renderVisitors();
        closeModal();
    }
}

// Close modal on click outside
window.onclick = function(event) {
    const modal = document.getElementById('visitorModal');
    if (event.target == modal) {
        closeModal();
    }
}

document.querySelector('.close-modal').onclick = closeModal;

// --- Initial Render ---
// Add mock data if empty for demo
if (visitors.length === 0) {
    visitors = [
        {
            id: 1,
            name: "Ahmed Khan",
            age: "34",
            gender: "Male",
            cnic: "42101-1234567-1",
            contact: "03001234567",
            purpose: "Blood Test",
            address: "Gulshan-e-Iqbal, Karachi",
            inTime: "09:30",
            outTime: "10:15",
            remarks: "Very professional staff, clean environment.",
            date: new Date().toISOString(),
            status: "Completed"
        },
        {
            id: 2,
            name: "Sara Ali",
            age: "28",
            gender: "Female",
            cnic: "42201-9876543-2",
            contact: "03339876543",
            purpose: "Report Pickup",
            address: "Defence Phase 6",
            inTime: "11:00",
            outTime: "",
            remarks: "Need results urgently for surgery.",
            date: new Date().toISOString(),
            status: "Active"
        }
    ];
    saveData();
}

renderVisitors();
updateDashboard();
