// frontend/app.js

let myChart = null;

async function fetchAllData() {
    await fetchStats();
    await renderChart();
    await renderTable();
    await fetchAuditLog();
}

// 1. Fetch Top-Level Stats
async function fetchStats() {
    try {
        const res = await fetch('http://localhost:3000/api/stats');
        const stats = await res.json();
        document.getElementById('stat-students').innerText = stats.Total_Students || 0;
        document.getElementById('stat-courses').innerText = stats.Total_Courses || 0;
        document.getElementById('stat-avg').innerText = stats.University_Average ? stats.University_Average + '%' : '0%';
    } catch (e) { console.error("Stats Error:", e); }
}

// 2. Fetch Chart Data
async function renderChart() {
    try {
        const res = await fetch('http://localhost:3000/api/analytics');
        const data = await res.json();

        const ctx = document.getElementById('performanceChart').getContext('2d');
        if (myChart) myChart.destroy();

        myChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.map(d => d.Course_Name),
                datasets: [{
                    label: 'Class Average',
                    data: data.map(d => d.Average_Marks),
                    backgroundColor: '#6366f1',
                    borderRadius: 4
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });
    } catch (e) { console.error("Chart Error:", e); }
}

// 3. Fetch Main Student Dashboard Table
async function renderTable() {
    try {
        const res = await fetch('http://localhost:3000/api/dashboard');
        const data = await res.json();
        const tbody = document.getElementById('tableBody');
        tbody.innerHTML = ''; 

        data.forEach(row => {
            const tr = document.createElement('tr');
            tr.className = "hover:bg-slate-50 transition-colors";
            
            // Color code the CGPA
            const cgpaClass = row.CGPA >= 80 ? 'bg-emerald-100 text-emerald-800' : 
                              row.CGPA >= 60 ? 'bg-amber-100 text-amber-800' : 
                              'bg-rose-100 text-rose-800';

            tr.innerHTML = `
                <td class="px-6 py-4 font-medium text-slate-500">#${row.Student_ID}</td>
                <td class="px-6 py-4 font-bold text-slate-800">${row.First_Name} ${row.Last_Name}</td>
                <td class="px-6 py-4 text-slate-500"><span class="px-2 py-1 bg-slate-100 rounded-md text-xs font-semibold">${row.Branch}</span></td>
                <td class="px-6 py-4">
                    <span class="px-3 py-1 rounded-full text-xs font-bold ${cgpaClass}">${row.CGPA || 'N/A'}</span>
                    <span class="text-xs text-slate-400 ml-2">(${row.Courses_Enrolled} Courses)</span>
                </td>
                <td class="px-6 py-4 text-right space-x-3">
                    <button onclick="openReportCard(${row.Student_ID}, '${row.First_Name} ${row.Last_Name}')" class="text-indigo-600 hover:text-indigo-800 font-semibold text-sm transition">Report Card</button>
                    <button onclick="deleteStudent(${row.Student_ID})" class="text-rose-500 hover:text-rose-700 font-bold text-sm transition">Delete</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (e) { console.error("Table Error:", e); }
}

// 4. Report Card Logic (View & Edit Marks)
async function openReportCard(studentId, studentName) {
    document.getElementById('reportCardTitle').innerText = `Report Card: ${studentName}`;
    const tbody = document.getElementById('reportCardBody');
    tbody.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-slate-500">Loading courses...</td></tr>';
    
    toggleModal('reportCardModal');

    try {
        const res = await fetch(`http://localhost:3000/api/students/${studentId}/grades`);
        const courses = await res.json();
        tbody.innerHTML = '';

        if(courses.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-slate-500">No courses enrolled.</td></tr>';
            return;
        }

        courses.forEach(c => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="px-4 py-3 font-medium text-slate-700">${c.Course_Name}</td>
                <td class="px-4 py-3 text-slate-500">${c.Credits}</td>
                <td class="px-4 py-3">
                    <input type="number" id="gradeInput_${c.Grade_ID}" value="${c.Marks}" class="w-20 border border-slate-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                </td>
                <td class="px-4 py-3 text-right">
                    <button onclick="updateGrade(${c.Grade_ID}, ${studentId}, '${studentName}')" class="bg-slate-800 text-white px-3 py-1 rounded text-xs font-bold hover:bg-slate-700 transition">Save</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (e) { console.error("Report Card Error:", e); }
}

async function updateGrade(gradeId, studentId, studentName) {
    const newMark = document.getElementById(`gradeInput_${gradeId}`).value;
    try {
        await fetch(`http://localhost:3000/api/grades/${gradeId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ marks: newMark })
        });
        
        // Refresh the underlying data since CGPA changed
        fetchAllData(); 
        // Re-open/refresh the report card visually
        openReportCard(studentId, studentName);
    } catch (e) { alert("Failed to update mark."); }
}

// 5. Audit Log Logic
async function fetchAuditLog() {
    try {
        const res = await fetch('http://localhost:3000/api/audit');
        const data = await res.json();
        const tbody = document.getElementById('auditTableBody');
        tbody.innerHTML = ''; 

        data.forEach(row => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="px-6 py-4 font-medium text-slate-500">LOG-${row.Log_ID}</td>
                <td class="px-6 py-4 text-rose-600 font-bold">${row.Deleted_Student_ID}</td>
                <td class="px-6 py-4 text-slate-700">${row.Deleted_Name}</td>
                <td class="px-6 py-4 text-slate-500 text-sm">${new Date(row.Action_Timestamp).toLocaleString()}</td>
                <td class="px-6 py-4"><span class="px-2 py-1 bg-rose-100 text-rose-800 rounded text-xs font-bold">${row.Reason}</span></td>
            `;
            tbody.appendChild(tr);
        });
    } catch (e) { console.error("Audit Error:", e); }
}

// 6. Cascade Delete Action
async function deleteStudent(id) {
    if(confirm(`Are you sure you want to delete Student ID ${id}? This will trigger ON DELETE CASCADE.`)) {
        await fetch(`http://localhost:3000/api/students/${id}`, { method: 'DELETE' });
        fetchAllData(); // Instantly refresh everything including the Audit Log!
    }
}

// 7. Navigation & Modals
function switchTab(tab) {
    const dashView = document.getElementById('view-dashboard');
    const auditView = document.getElementById('view-audit');
    const navDash = document.getElementById('nav-dashboard');
    const navAudit = document.getElementById('nav-audit');
    const title = document.getElementById('pageTitle');

    if (tab === 'dashboard') {
        dashView.classList.remove('hidden');
        auditView.classList.add('hidden');
        navDash.className = "w-full flex items-center gap-3 px-4 py-3 bg-indigo-50 text-indigo-700 rounded-lg font-medium transition-colors";
        navAudit.className = "w-full flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-lg font-medium transition-colors";
        title.innerText = "Academic Performance Overview";
    } else {
        dashView.classList.add('hidden');
        auditView.classList.remove('hidden');
        navAudit.className = "w-full flex items-center gap-3 px-4 py-3 bg-rose-50 text-rose-700 rounded-lg font-medium transition-colors";
        navDash.className = "w-full flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-lg font-medium transition-colors";
        title.innerText = "Database Security & Audit Logs";
        fetchAuditLog();
    }
}

function toggleModal(modalID) {
    const modal = document.getElementById(modalID);
    // Find the specific content div for the modal being toggled
    const content = modal.querySelector('div[id$="Content"]'); 
    
    if (modal.classList.contains('hidden')) {
        modal.classList.remove('hidden');
        setTimeout(() => content.classList.replace('scale-95', 'scale-100'), 10);
    } else {
        content.classList.replace('scale-100', 'scale-95');
        setTimeout(() => modal.classList.add('hidden'), 200);
    }
}

// 8. Form Submission (Stored Procedure)
async function submitNewStudent(event) {
    event.preventDefault(); 
    const payload = {
        id: document.getElementById('newId').value,
        firstName: document.getElementById('newFName').value,
        lastName: document.getElementById('newLName').value,
        branch: document.getElementById('newBranch').value,
        year: 2026
    };
    try {
        const response = await fetch('http://localhost:3000/api/students', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const result = await response.json();
        alert(result.message); 
        toggleModal('addStudentModal'); 
        document.getElementById('addStudentForm').reset(); 
        fetchAllData(); 
    } catch (error) { alert("Failed to add student."); }
}

// Start Application
fetchAllData();