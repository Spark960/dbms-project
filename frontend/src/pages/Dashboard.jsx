import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Trash2, GraduationCap, X, Edit3, ClipboardList, Search, Filter, LineChart, UserPlus, History } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

export default function Dashboard() {
  const [stats, setStats] = useState({ Total_Students: 0, Total_Courses: 0, University_Average: 0 });
  const [students, setStudents] = useState([]);
  
  // Filtering & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [cgpaFilter, setCgpaFilter] = useState('ALL');
  
  // Analytics State
  const [courseAverages, setCourseAverages] = useState([]);
  
  // Modals
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [reportCard, setReportCard] = useState([]);
  const [activeCourse, setActiveCourse] = useState(null);
  const [assessments, setAssessments] = useState([]);
  
  // New Registration State
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStudent, setNewStudent] = useState({ id: '', firstName: '', lastName: '', branch: 'CSE', year: new Date().getFullYear() });

  const [showAuditLogs, setShowAuditLogs] = useState(false);
  const [auditLogs, setAuditLogs] = useState([]);

  const fetchData = async () => {
    try {
      const [st, dt, anl] = await Promise.all([
        axios.get('http://localhost:3000/api/stats'),
        axios.get('http://localhost:3000/api/dashboard'),
        axios.get('http://localhost:3000/api/analytics')
      ]);
      setStats(st.data);
      setStudents(dt.data);
      setCourseAverages(anl.data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchData(); }, []);

  // Compute Gaussian Bell Curve Map based on live DB CGPAs
  const buildGaussianTelemetry = () => {
     let bins = { '0-4.0':0, '4.0-5.0':0, '5.0-6.0':0, '6.0-7.0':0, '7.0-8.0':0, '8.0-9.0':0, '9.0-10':0 };
     students.forEach(s => {
        let cgpa = s.CGPA === null ? 0 : parseFloat(s.CGPA);
        if(cgpa === 0) return; 
        if(cgpa < 4.0) bins['0-4.0']++;
        else if(cgpa < 5.0) bins['4.0-5.0']++;
        else if(cgpa < 6.0) bins['5.0-6.0']++;
        else if(cgpa < 7.0) bins['6.0-7.0']++;
        else if(cgpa < 8.0) bins['7.0-8.0']++;
        else if(cgpa < 9.0) bins['8.0-9.0']++;
        else bins['9.0-10']++;
     });
     return bins;
  };

  const gaussianData = buildGaussianTelemetry();
  const lineChartData = {
     labels: Object.keys(gaussianData),
     datasets: [{
         label: 'Normalized Student Distribution Curve',
         data: Object.values(gaussianData),
         fill: true,
         tension: 0.4,
         borderColor: '#6366f1',
         backgroundColor: 'rgba(99, 102, 241, 0.1)'
     }]
  };

  const barChartData = {
     labels: courseAverages.map(c => c.Course_Name.split(' ')[0]),
     datasets: [{
         label: 'Subject Averages',
         data: courseAverages.map(c => c.Average_Marks),
         backgroundColor: '#10b981',
         borderRadius: 6
     }]
  };

  const openReportCard = async (student) => {
    setSelectedStudent(student);
    setActiveCourse(null);
    try {
      const { data } = await axios.get(`http://localhost:3000/api/students/${student.Student_ID}/grades`);
      setReportCard(data);
    } catch (e) { setReportCard([]); }
  };

  const openAssessments = async (courseId, courseName) => {
    setActiveCourse({ id: courseId, name: courseName });
    try {
      const { data } = await axios.get(`http://localhost:3000/api/students/${selectedStudent.Student_ID}/courses/${courseId}/assessments`);
      setAssessments(data);
    } catch (e) { setAssessments([]); }
  };

  const saveMark = async (assessmentId, gradeId, marks) => {
    if (marks !== null && marks < 0) return alert("Negative marks not allowed!");
    try {
      await axios.put('http://localhost:3000/api/grades', {
         studentId: selectedStudent.Student_ID,
         assessmentId,
         marks: marks === '' ? null : marks,
         gradeId
      });
      openAssessments(activeCourse.id, activeCourse.name);
      const { data } = await axios.get(`http://localhost:3000/api/students/${selectedStudent.Student_ID}/grades`);
      setReportCard(data);
      fetchData(); 
    } catch(e) { alert("Failed to save."); }
  };

  const deleteStudent = async (id) => {
    if(!window.confirm(`Delete Student ${id}?`)) return;
    await axios.delete(`http://localhost:3000/api/students/${id}`);
    fetchData();
  };
  
  const submitNewStudent = async (e) => {
      e.preventDefault();
      try {
          await axios.post('http://localhost:3000/api/students', newStudent);
          setShowAddStudent(false);
          setNewStudent({ id: '', firstName: '', lastName: '', branch: 'CSE', year: new Date().getFullYear() });
          fetchData();
      } catch(err) { alert(err.response?.data?.error || "Registration failed. ID might be duplicated."); }
  }

  const openAuditLogs = async () => {
      try {
          const { data } = await axios.get('http://localhost:3000/api/audit-logs');
          setAuditLogs(data);
          setShowAuditLogs(true);
      } catch (e) { alert('Failed to load audit logs'); }
  };

  const generateCgpaClass = (cgpa) => {
    if (cgpa === null || isNaN(cgpa)) return 'bg-slate-100/50 text-slate-600 border border-slate-200';
    return cgpa >= 8.0 ? 'bg-gradient-to-r from-emerald-400 to-emerald-500 text-white shadow-sm' 
         : cgpa >= 6.0 ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-white shadow-sm' 
         : 'bg-gradient-to-r from-rose-400 to-rose-500 text-white shadow-sm';
  }

  const filteredStudents = students.filter(s => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = s.First_Name.toLowerCase().includes(q) || s.Last_Name.toLowerCase().includes(q) || s.Student_ID.toString().includes(q);
      
      const cgpa = s.CGPA === null ? 0 : parseFloat(s.CGPA);
      let matchesFilter = true;
      if (cgpaFilter === 'A') matchesFilter = cgpa >= 9.0;
      else if (cgpaFilter === 'B') matchesFilter = cgpa >= 8.0 && cgpa < 9.0;
      else if (cgpaFilter === 'C') matchesFilter = cgpa >= 7.0 && cgpa < 8.0;
      else if (cgpaFilter === 'FAIL') matchesFilter = cgpa < 6.0 && cgpa !== 0; // Don't flag explicitly ungraded 
      
      return matchesSearch && matchesFilter;
  });

  return (
    <div className="p-10 bg-slate-50 min-h-full">
      <header className="mb-10 flex justify-between items-end border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">University Telemetry Hub</h2>
          <p className="text-slate-500 text-sm mt-2 font-medium">Real-time DB aggregate metrics, analytical projections, and student directory.</p>
        </div>
      </header>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-7 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="absolute -right-6 -top-6 bg-indigo-50 w-24 h-24 rounded-full group-hover:scale-110 transition-transform"/>
          <span className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2 z-10">Total Students</span>
          <span className="text-4xl font-extrabold text-indigo-600 z-10">{stats.Total_Students}</span>
        </div>
        <div className="bg-white p-7 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="absolute -right-6 -top-6 bg-emerald-50 w-24 h-24 rounded-full group-hover:scale-110 transition-transform"/>
          <span className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2 z-10">Active Courses</span>
          <span className="text-4xl font-extrabold text-emerald-600 z-10">{stats.Total_Courses}</span>
        </div>
        <div className="bg-white p-7 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="absolute -right-6 -top-6 bg-amber-50 w-24 h-24 rounded-full group-hover:scale-110 transition-transform"/>
          <span className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2 z-10">University CGPA</span>
          <span className="text-4xl font-extrabold text-amber-500 z-10">{stats.University_Average || 0}</span>
        </div>
      </div>

      {/* Advanced Telemetry Section */}
      <div className="grid grid-cols-2 gap-6 mb-12">
          {/* Gaussian Line Chart */}
          <div className="bg-white p-7 rounded-2xl border border-slate-200/60 shadow-sm">
             <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4"><LineChart size={18} className="text-indigo-500"/> Performance Standard Variance (Gaussian Form)</h3>
             <div className="h-64 flex justify-center w-full">
                <Line 
                    data={lineChartData} 
                    options={{ 
                        maintainAspectRatio: false, 
                        plugins: { legend: { position: 'bottom' } }, 
                        scales: { 
                            y: { beginAtZero: true, title: { display: true, font: { weight: 'bold' }, text: 'Number of Students' } },
                            x: { title: { display: true, font: { weight: 'bold' }, text: 'Performance Range (10-Point)' } }
                        } 
                    }} 
                />
             </div>
          </div>
          {/* Averages Bar Chart */}
          <div className="bg-white p-7 rounded-2xl border border-slate-200/60 shadow-sm">
             <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4"><LineChart size={18} className="text-emerald-500"/> Global Subject Complexity (Averages Map)</h3>
             <div className="h-64 flex justify-center w-full">
                <Bar 
                    data={barChartData} 
                    options={{ 
                        maintainAspectRatio: false, 
                        plugins: { legend: { position: 'bottom' } }, 
                        scales: { 
                            y: { min: 40, max: 100, title: { display: true, font: { weight: 'bold' }, text: 'Course Final Average (%)' } },
                            x: { title: { display: true, font: { weight: 'bold' }, text: 'Subject Code' } }
                        } 
                    }} 
                />
             </div>
          </div>
      </div>

      {/* Directory Section */}
      <div className="bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-hidden mb-12 flex flex-col">
        {/* Command Bar Overlay */}
        <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-white shadow-sm z-10">
          <h3 className="text-lg font-bold text-slate-800">Master Roster</h3>
          <div className="flex gap-4 items-center">
             <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Names or ID..."
                  className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all w-64"
                />
             </div>
             <div className="flex items-center gap-2 border-r border-slate-200 pr-5">
                <div className="bg-slate-100 p-2 rounded-lg text-slate-500"><Filter size={16}/></div>
                <select 
                  value={cgpaFilter}
                  onChange={(e) => setCgpaFilter(e.target.value)}
                  className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
                >
                   <option value="ALL">All Averages</option>
                   <option value="A">&gt;= 9.0 (Distinction)</option>
                   <option value="B">8.0 - 8.9 (High)</option>
                   <option value="C">7.0 - 7.9 (Standard)</option>
                   <option value="FAIL">&lt; 6.0 (At Risk)</option>
                </select>
             </div>
             <button onClick={openAuditLogs} className="bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold px-4 py-2.5 rounded-lg text-sm flex items-center gap-2 transition-all shadow-sm">
                 <History size={16}/> Audit Logs
             </button>
             <button onClick={() => setShowAddStudent(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2.5 rounded-lg text-sm flex items-center gap-2 shadow-sm transition-all hover:shadow-md">
                 <UserPlus size={16}/> Publish New Record
             </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 text-xs uppercase tracking-widest bg-slate-50/30">
                <th className="px-8 py-4 font-semibold">ID</th>
                <th className="px-8 py-4 font-semibold">Student Name</th>
                <th className="px-8 py-4 font-semibold">Branch</th>
                <th className="px-8 py-4 font-semibold">CGPA (Running)</th>
                <th className="px-8 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-sm">
              {filteredStudents.length === 0 ? (
                 <tr><td colSpan="5" className="text-center py-10 text-slate-400 font-medium italic">No students matched this exact routing parameter calculation.</td></tr>
              ) : filteredStudents.map(s => (
                <tr key={s.Student_ID} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-5 font-medium text-slate-400">{s.Student_ID}</td>
                  <td className="px-8 py-5 font-bold text-slate-700 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-100 transition-colors"><User size={16}/></div>
                    {s.First_Name} {s.Last_Name}
                  </td>
                  <td className="px-8 py-5 text-slate-500"><span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-semibold">{s.Branch}</span></td>
                  <td className="px-8 py-5">
                    <span className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wide ${generateCgpaClass(s.CGPA)}`}>
                       {s.CGPA === null ? 'Ungraded' : s.CGPA}
                    </span>
                    <span className="text-xs text-slate-400 ml-3 font-medium">({s.Courses_Enrolled} Enrolled)</span>
                  </td>
                  <td className="px-8 py-5 text-right space-x-3 whitespace-nowrap">
                    <button onClick={() => openReportCard(s)} className="text-indigo-600 hover:text-white hover:bg-indigo-600 bg-indigo-50 px-4 py-2 rounded-lg font-bold text-xs transition-colors">Open Report</button>
                    <button onClick={() => deleteStudent(s.Student_ID)} className="text-rose-400 hover:text-white hover:bg-rose-500 bg-rose-50 p-2 rounded-lg transition-colors inline-flex align-middle"><Trash2 size={16}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Student Push Modal */}
      {showAddStudent && (
          <div className="fixed inset-0 bg-slate-900/60 flex justify-center items-center z-50 backdrop-blur-sm transition-all duration-300">
             <form onSubmit={submitNewStudent} className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8 relative animate-in fade-in zoom-in-95 duration-200 border-t-8 border-indigo-600">
                <div className="flex justify-between items-center mb-6">
                   <div>
                     <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight">Onboard Student</h3>
                     <p className="text-slate-500 text-sm mt-1">Syllabus automatically provisions based on Branch logic.</p>
                   </div>
                   <button type="button" onClick={() => setShowAddStudent(false)} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex justify-center items-center transition"><X size={18}/></button>
                </div>

                <div className="space-y-4">
                   <div className="flex gap-4">
                      <div className="flex-1">
                          <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-widest mb-2">First Name</label>
                          <input required type="text" value={newStudent.firstName} onChange={e=>setNewStudent({...newStudent, firstName: e.target.value})} className="w-full border border-slate-200 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition-all"/>
                      </div>
                      <div className="flex-1">
                          <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-widest mb-2">Last Name</label>
                          <input required type="text" value={newStudent.lastName} onChange={e=>setNewStudent({...newStudent, lastName: e.target.value})} className="w-full border border-slate-200 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition-all"/>
                      </div>
                   </div>
                   <div className="flex gap-4">
                      <div className="flex-1">
                          <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-widest mb-2">Routing Branch</label>
                          <select value={newStudent.branch} onChange={e=>setNewStudent({...newStudent, branch: e.target.value})} className="w-full border border-slate-200 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition-all font-bold text-indigo-700">
                             <option value="CSE">CSE (Data Structures/DBMS)</option>
                             <option value="ECE">ECE (Digital Logic/Microprocessors)</option>
                             <option value="IT">IT (Web Tech/Networks)</option>
                             <option value="CCE">CCE (Math/Probability)</option>
                          </select>
                      </div>
                      <div className="w-32">
                          <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-widest mb-2">Student ID</label>
                          <input required type="number" value={newStudent.id} onChange={e=>setNewStudent({...newStudent, id: e.target.value})} className="w-full border border-slate-200 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition-all"/>
                      </div>
                   </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end gap-3">
                   <button type="button" onClick={() => setShowAddStudent(false)} className="px-5 py-2.5 text-slate-500 font-bold hover:bg-slate-100 rounded-lg transition-colors">Cancel</button>
                   <button type="submit" className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-lg shadow-md hover:shadow-lg transition-all flex items-center gap-2"><UserPlus size={18}/> Initiate Matrix Deployment</button>
                </div>
             </form>
          </div>
      )}

      {selectedStudent && (
        <div className="fixed inset-0 bg-slate-900/60 flex justify-center items-center z-50 backdrop-blur-sm transition-all duration-300">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl p-8 relative flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-5">
                  <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shadow-inner"><GraduationCap size={24}/></div>
                      <div>
                         <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight">{selectedStudent.First_Name} {selectedStudent.Last_Name}</h3>
                         <p className="text-slate-500 text-sm font-medium mt-1">Official Course Report Card</p>
                      </div>
                  </div>
                  <button onClick={() => setSelectedStudent(null)} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex justify-center items-center transition"><X size={18}/></button>
              </div>
              <div className="overflow-y-auto flex-1 pr-2">
                  <table className="w-full text-left border-collapse">
                      <thead>
                          <tr className="bg-white text-slate-400 text-xs uppercase tracking-widest sticky top-0 z-10 border-b border-slate-100">
                              <th className="px-5 py-4 font-semibold">Course</th>
                              <th className="px-5 py-4 font-semibold">Credits</th>
                              <th className="px-5 py-4 font-semibold">Final Metric</th>
                              <th className="px-5 py-4 font-semibold text-right">Adjust</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 text-sm">
                          {reportCard.length === 0 ? (
                            <tr><td colSpan="4" className="text-center py-10 text-slate-400 italic">No course history available.</td></tr>
                          ) : reportCard.map(c => (
                            <tr key={c.Course_ID} className="hover:bg-slate-50/50">
                              <td className="px-5 py-4 font-bold text-slate-700">{c.Course_Name}</td>
                              <td className="px-5 py-4 text-slate-500 font-medium">{c.Credits}</td>
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-3">
                                   <span className="font-extrabold text-slate-800 text-lg">{c.Marks}%</span>
                                   <span className={`px-2.5 py-0.5 rounded text-xs font-bold uppercase tracking-wider ${c.Letter_Grade==='N/A' || c.Letter_Grade==='F' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>{c.Letter_Grade}</span>
                                </div>
                              </td>
                              <td className="px-5 py-4 text-right">
                                <button onClick={() => openAssessments(c.Course_ID, c.Course_Name)} className="inline-flex items-center gap-2 justify-center bg-white border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50 font-bold px-4 py-2 rounded-lg text-xs shadow-sm transition"><Edit3 size={14}/> Input Grades</button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
            </div>
        </div>
      )}

      {activeCourse && (
        <div className="fixed inset-0 bg-slate-900/40 flex justify-center items-center z-[60] backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl p-8 relative flex flex-col max-h-[85vh] animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-5">
                  <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center"><ClipboardList size={20}/></div>
                      <h3 className="text-xl font-extrabold text-slate-800 tracking-tight">{activeCourse.name}</h3>
                  </div>
                  <button onClick={() => setActiveCourse(null)} className="text-slate-400 hover:text-slate-600 transition"><X size={20}/></button>
              </div>
              
              <div className="overflow-y-auto flex-1">
                 {assessments.length === 0 ? (
                   <p className="text-slate-400 text-center py-8 italic font-medium">No assessments exist for this course.</p>
                 ) : (
                    <table className="w-full text-left">
                       <thead><tr className="text-slate-400 text-xs uppercase tracking-widest border-b border-slate-100"><th className="pb-3 px-2 font-semibold">Component</th><th className="pb-3 px-2 font-semibold">Weight</th><th className="pb-3 px-2 font-semibold text-right">Raw Mark</th></tr></thead>
                       <tbody className="divide-y divide-slate-50">
                         {assessments.map(a => (
                           <tr key={a.Assessment_ID} className="group hover:bg-slate-50/50">
                              <td className="py-4 px-2 font-bold text-slate-700">{a.Assessment_Name}</td>
                              <td className="py-4 px-2 text-emerald-600 font-extrabold opacity-80">{a.Weightage}%</td>
                              <td className="py-4 px-2 text-right flex justify-end gap-2 items-center">
                                 <input 
                                   type="number"
                                   min="0"
                                   max={a.Max_Marks}
                                   placeholder="-- ."
                                   defaultValue={a.Marks_Obtained === null ? '' : a.Marks_Obtained}
                                   onBlur={(e) => saveMark(a.Assessment_ID, a.Grade_ID, e.target.value)}
                                   className="w-20 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-right font-bold text-slate-700 focus:bg-white focus:ring-2 focus:border-indigo-500 focus:ring-indigo-200 outline-none transition-all shadow-inner"
                                 /> <span className="text-slate-400 text-xs font-bold w-8 text-left">/ {a.Max_Marks}</span>
                              </td>
                           </tr>
                         ))}
                       </tbody>
                    </table>
                 )}
              </div>
              <div className="mt-6 p-3 bg-blue-50/50 border border-blue-100 rounded-xl">
                 <p className="text-xs text-blue-600 font-medium text-center">Data is autosaved instantly on input blur (clicking away).</p>
              </div>
            </div>
        </div>
      )}

      {/* Audit Logs Modal */}
      {showAuditLogs && (
          <div className="fixed inset-0 bg-slate-900/60 flex justify-center items-center z-[70] backdrop-blur-sm transition-all duration-300">
             <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-8 relative flex flex-col max-h-[80vh] animate-in fade-in zoom-in-95 duration-200 border-t-8 border-rose-600">
                <div className="flex justify-between items-center mb-6">
                   <div>
                     <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight">Audit Log</h3>
                     <p className="text-slate-500 text-sm mt-1">Historically tracking destroyed records mapped via Matrix Bypass.</p>
                   </div>
                   <button onClick={() => setShowAuditLogs(false)} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex justify-center items-center transition"><X size={18}/></button>
                </div>
                <div className="overflow-y-auto flex-1 border border-slate-100 rounded-xl">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase tracking-widest text-xs">
                           <tr>
                               <th className="px-5 py-4 font-semibold">Track ID</th>
                               <th className="px-5 py-4 font-semibold">Audit Record</th>
                               <th className="px-5 py-4 font-semibold">Timestamp Detail</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                           {auditLogs.length === 0 ? (
                               <tr><td colSpan="3" className="text-center py-10 text-slate-400 italic">No historical destructive records logged.</td></tr>
                           ) : auditLogs.map(log => (
                               <tr key={log.Deleted_Student_ID} className="hover:bg-slate-50/50">
                                   <td className="px-5 py-4 font-medium text-slate-400">{log.Deleted_Student_ID}</td>
                                   <td className="px-5 py-4 font-bold text-rose-700">{log.Audit_Detail}</td>
                                   <td className="px-5 py-4 text-slate-500 text-xs font-mono">{log.Timestamp}</td>
                               </tr>
                           ))}
                        </tbody>
                    </table>
                </div>
             </div>
          </div>
      )}

    </div>
  );
}
