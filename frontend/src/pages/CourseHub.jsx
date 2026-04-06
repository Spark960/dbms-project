import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Book, Users, LayoutList, ChevronRight, X, SlidersHorizontal, PlusSquare, Trash2 } from 'lucide-react';

export default function CourseHub() {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAsmt, setNewAsmt] = useState({ name: '', maxMarks: 100, weightage: '' });
  const [newStudentId, setNewStudentId] = useState('');
  const [massBranch, setMassBranch] = useState('CSE');

  // Course Construction Modal Options
  const [showBuildCourse, setShowBuildCourse] = useState(false);
  const [newCourse, setNewCourse] = useState({ id: '', name: '', profName: '', credits: 3 });

  // Cutoffs
  const [cutoffs, setCutoffs] = useState([]);

  const fetchCourses = async () => {
    try {
      const { data } = await axios.get('http://localhost:3000/api/courses');
      setCourses(data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchCourses(); }, []);

  const selectCourse = async (c) => {
    setSelectedCourse(c);
    try {
      const { data } = await axios.get(`http://localhost:3000/api/courses/${c.Course_ID}/cutoffs`);
      setCutoffs(data);
    } catch(e) { setCutoffs([]); }
  }

  const handleEnroll = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`http://localhost:3000/api/courses/${selectedCourse.Course_ID}/enroll`, { studentId: newStudentId });
      alert('Student successfully enrolled.');
      setNewStudentId('');
    } catch (e) { alert(e.response?.data?.error || 'Failed to enroll'); }
  };

  const handleBranchEnroll = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post(`http://localhost:3000/api/courses/${selectedCourse.Course_ID}/enroll-branch`, { branch: massBranch });
      alert(data.message);
    } catch(e) { alert(e.response?.data?.error || 'Failed Mass Registration Target'); }
  };

  const handleCreateAssessment = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`http://localhost:3000/api/courses/${selectedCourse.Course_ID}/assessments`, {
        name: newAsmt.name, maxMarks: newAsmt.maxMarks, weightage: newAsmt.weightage
      });
      alert('Assessment officially deployed!');
      setShowAddForm(false);
      setNewAsmt({ name: '', maxMarks: 100, weightage: '' });
    } catch (e) { alert('Failed to create assessment'); }
  };

  const updateCutoff = async (cutoffId, newPercentage) => {
    try {
      await axios.put(`http://localhost:3000/api/cutoffs/${cutoffId}`, { minPercentage: newPercentage });
    } catch(e) { alert('Failed to update cutoff'); }
  };
  
  const constructNewCourse = async (e) => {
      e.preventDefault();
      try {
          await axios.post('http://localhost:3000/api/courses', newCourse);
          setShowBuildCourse(false);
          setNewCourse({ id: '', name: '', profName: '', credits: 3 });
          fetchCourses();
          alert('Architecture configured! The baseline topology limits have been automatically appended!');
      } catch (e) { alert(e.response?.data?.error || 'Validation error'); }
  }

  const handleDeleteCourse = async () => {
      if(!window.confirm(`Are you sure you want to permanently delete ${selectedCourse.Course_Name}? This will cascade and delete all related assessments and grades.`)) return;
      try {
          await axios.delete(`http://localhost:3000/api/courses/${selectedCourse.Course_ID}`);
          setSelectedCourse(null);
          fetchCourses();
          alert('Course successfully deleted.');
      } catch(e) { alert(e.response?.data?.error || 'Failed to delete course'); }
  };

  return (
    <div className="p-10 h-full flex flex-col bg-slate-50 min-h-0 relative">
      <header className="mb-10 border-b border-slate-200 pb-6 flex justify-between items-end">
        <div>
           <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Course Administration Hub</h2>
           <p className="text-slate-500 text-sm mt-2 font-medium">Dynamically craft curriculum constraints and govern active enrollments globally.</p>
        </div>
      </header>

      <div className="flex gap-8 flex-1 h-full min-h-0">
        
        {/* Left Column: Courses List */}
        <div className="w-[30%] flex flex-col bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-hidden relative">
          <div className="p-5 border-b border-slate-100 bg-white flex justify-between items-center">
              <span className="font-bold text-slate-800 tracking-wide uppercase text-xs">Directory Index</span>
              <button onClick={() => setShowBuildCourse(true)} className="text-indigo-600 font-bold bg-indigo-50 hover:bg-indigo-600 hover:text-white transition-all px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5"><PlusSquare size={14}/> Develop Course</button>
          </div>
          <div className="overflow-y-auto flex-1 p-3 space-y-1 bg-slate-50/30">
            {courses.map(c => (
              <button 
                key={c.Course_ID} 
                onClick={() => selectCourse(c)}
                className={`w-full text-left p-4 rounded-xl flex items-center justify-between transition-all duration-200 ${selectedCourse?.Course_ID === c.Course_ID ? 'bg-indigo-600 text-white shadow-md transform scale-[1.02]' : 'hover:bg-white border border-transparent text-slate-700 hover:shadow-sm'}`}
              >
                <div>
                  <div className="font-extrabold truncate">{c.Course_Name}</div>
                  <div className={`text-xs mt-1.5 font-medium flex items-center gap-2 ${selectedCourse?.Course_ID === c.Course_ID ? 'text-indigo-200' : 'text-slate-400'}`}>
                    <span>ID: {c.Course_ID}</span>
                    <span className="w-1 h-1 rounded-full bg-current opacity-50"/>
                    <span className="truncate">{c.Prof_Name}</span>
                  </div>
                </div>
                <ChevronRight size={18} className={selectedCourse?.Course_ID === c.Course_ID ? 'text-white' : 'text-slate-300 opacity-0 group-hover:opacity-100'}/>
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Active Course Management */}
        <div className="flex-1 bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-hidden flex flex-col h-full">
          {!selectedCourse ? (
             <div className="flex-1 flex flex-col items-center justify-center text-slate-400 bg-slate-50/50">
               <div className="w-24 h-24 bg-white shadow-sm rounded-full flex items-center justify-center mb-6 text-slate-300"><Book size={40}/></div>
               <p className="font-medium">Select an active course from the directory to engineer it.</p>
             </div>
          ) : (
            <div className="flex flex-col h-full bg-slate-50/50">
              <div className="p-8 border-b border-slate-200 bg-white relative overflow-hidden">
                <div className="absolute right-0 top-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-60 -translate-y-1/2 translate-x-1/4 pointer-events-none"/>
                <div className="flex justify-between items-start z-10 relative">
                  <div>
                    <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">{selectedCourse.Course_Name}</h2>
                    <div className="flex items-center gap-3 mt-3 text-sm font-bold text-indigo-600">
                      <span className="bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-lg">Code: {selectedCourse.Course_ID}</span>
                      <span className="bg-emerald-50 border border-emerald-100 px-3 py-1 text-emerald-700 rounded-lg">{selectedCourse.Credits} Credits</span>
                    </div>
                  </div>
                  <button onClick={handleDeleteCourse} className="text-rose-600 font-bold bg-rose-50 hover:bg-rose-600 hover:text-white transition-all px-4 py-2 rounded-lg text-sm flex items-center gap-2 shadow-sm border border-rose-100 hover:border-rose-600">
                    <Trash2 size={16}/> Delete Course
                  </button>
                </div>
              </div>

              <div className="p-8 space-y-10 overflow-y-auto flex-1">
                 
                 {/* Section 1: Enroll a student */}
                 <div className="bg-white p-7 rounded-2xl border border-slate-200/60 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-3 mb-5"><div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Users size={18}/></div> Matrix Overlays</h3>
                    <div className="grid grid-cols-2 gap-6">
                        <form onSubmit={handleEnroll} className="flex flex-col gap-3 p-4 bg-slate-50/50 border border-slate-100 rounded-xl">
                          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Target Isolated Identification</span>
                          <div className="flex gap-2">
                              <input 
                                type="number" 
                                required 
                                value={newStudentId} 
                                onChange={e => setNewStudentId(e.target.value)} 
                                placeholder="ID (e.g. 1001)" 
                                className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 font-bold focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                              />
                              <button type="submit" className="bg-indigo-600 text-white font-bold px-4 py-2 rounded-lg hover:bg-indigo-700 shadow-sm transition-all whitespace-nowrap">Append Profile</button>
                          </div>
                        </form>
                        
                        <form onSubmit={handleBranchEnroll} className="flex flex-col gap-3 p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                          <span className="text-xs font-bold text-emerald-600/80 uppercase tracking-widest">Execute Mass Branch Mapping</span>
                          <div className="flex gap-2">
                              <select 
                                value={massBranch} 
                                onChange={e => setMassBranch(e.target.value)}
                                className="flex-1 bg-white border border-emerald-200 text-emerald-800 font-extrabold rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500"
                              >
                                  <option value="CSE">CSE Target</option>
                                  <option value="ECE">ECE Target</option>
                                  <option value="IT">IT Target</option>
                                  <option value="CCE">CCE Target</option>
                              </select>
                              <button type="submit" className="bg-emerald-600 text-white font-bold px-4 py-2 rounded-lg hover:bg-emerald-700 shadow-sm transition-all whitespace-nowrap">Mass Compile Array</button>
                          </div>
                        </form>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-4 font-medium leading-relaxed italic text-center w-full">Processing an enrollment targets active Assesssments and inherently constructs `NULL` value grading arrays silently limiting overlaps safely.</p>
                 </div>

                 <div className="grid grid-cols-2 gap-8">
                     {/* Section 2: Grading Cutoffs Engine */}
                     <div className="bg-white p-7 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col">
                         <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-3"><div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><SlidersHorizontal size={18}/></div> Grading Topology</h3>
                         </div>
                         <div className="flex-1 space-y-4">
                            {cutoffs.map(cf => (
                              <div key={cf.Cutoff_ID} className="flex items-center gap-4 group">
                                 <div className={`w-10 h-10 flex items-center justify-center rounded-xl font-extrabold text-lg shadow-sm
                                    ${cf.Grade_Label === 'A' ? 'bg-emerald-100 text-emerald-700' : 
                                      cf.Grade_Label === 'B' ? 'bg-blue-100 text-blue-700' : 
                                      cf.Grade_Label === 'C' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}
                                 `}>{cf.Grade_Label}</div>
                                 <div className="flex-1 flex items-center gap-3 text-sm font-bold text-slate-500">
                                     <span className="italic">&gt;=</span>
                                     <input 
                                       type="number" 
                                       defaultValue={cf.Min_Percentage} 
                                       onBlur={(e)=>updateCutoff(cf.Cutoff_ID, e.target.value)}
                                       className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all font-extrabold text-slate-700" 
                                     />
                                     <span className="italic">%</span>
                                 </div>
                              </div>
                            ))}
                         </div>
                         <p className="text-[11px] text-slate-400 mt-5 font-medium">Changing a boundary instantly routes dynamic alterations logically resolving global distribution schemas.</p>
                     </div>

                     {/* Section 3: Manage Assessments */}
                     <div className="bg-white p-7 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col">
                        <div className="flex justify-between items-center mb-6">
                          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-3"><div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><LayoutList size={18}/></div> Curriculum Pipeline</h3>
                        </div>

                        {!showAddForm ? (
                             <div className="flex-1 flex flex-col justify-center border-2 border-dashed border-slate-200 rounded-xl p-6 items-center text-center hover:bg-slate-50 hover:border-indigo-300 transition-colors cursor-pointer group" onClick={() => setShowAddForm(true)}>
                                <div className="w-12 h-12 bg-white border border-slate-100 shadow-sm rounded-full flex items-center justify-center text-slate-400 group-hover:text-indigo-500 group-hover:scale-110 transition-all mb-3"><LayoutList size={20}/></div>
                                <h4 className="font-bold text-slate-700 mb-1">Add Dynamic Assessment</h4>
                                <p className="text-xs text-slate-400 font-medium">Spin up midterms, quizzes & projects instantaneously across all profiles.</p>
                             </div>
                        ) : (
                          <form onSubmit={handleCreateAssessment} className="flex-1 bg-amber-50 p-5 rounded-xl border border-amber-200 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
                            <div className="flex justify-between items-center mb-4"><h4 className="font-extrabold text-amber-900 tracking-tight">Deploy Module</h4><button type="button" onClick={() => setShowAddForm(false)} className="text-amber-500 hover:bg-amber-100 rounded p-1 transition"><X size={18}/></button></div>
                            <div className="space-y-4 flex-1">
                              <div>
                                <label className="block text-[11px] font-extrabold text-amber-700/70 uppercase tracking-widest mb-1.5">Assessment Title</label>
                                <input required value={newAsmt.name} onChange={e=>setNewAsmt({...newAsmt, name: e.target.value})} type="text" placeholder="e.g. Pop Quiz" className="w-full bg-white border border-amber-300/50 rounded-lg px-3 py-2.5 shadow-sm outline-none font-bold text-slate-700 focus:ring-2 focus:ring-amber-500 transition-all"/>
                              </div>
                              <div className="flex gap-4">
                                <div className="flex-1">
                                  <label className="block text-[11px] font-extrabold text-amber-700/70 uppercase tracking-widest mb-1.5">Max Score</label>
                                  <input required value={newAsmt.maxMarks} onChange={e=>setNewAsmt({...newAsmt, maxMarks: e.target.value})} type="number" min="1" className="w-full bg-white border border-amber-300/50 rounded-lg px-3 py-2.5 shadow-sm outline-none font-bold text-slate-700 focus:ring-2 focus:ring-amber-500 transition-all"/>
                                </div>
                                <div className="flex-1">
                                  <label className="block text-[11px] font-extrabold text-amber-700/70 uppercase tracking-widest mb-1.5">Scale (%)</label>
                                  <input required value={newAsmt.weightage} onChange={e=>setNewAsmt({...newAsmt, weightage: e.target.value})} type="number" min="0" max="100" className="w-full bg-white border border-amber-300/50 rounded-lg px-3 py-2.5 shadow-sm outline-none font-bold text-slate-700 focus:ring-2 focus:ring-amber-500 transition-all"/>
                                </div>
                              </div>
                            </div>
                            <button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-white font-extrabold py-3 rounded-lg shadow-md hover:shadow-lg transition-all mt-6 tracking-wide">Sync To Active Students</button>
                          </form>
                        )}
                     </div>
                 </div>

              </div>
            </div>
          )}
        </div>
      </div>

      {/* Build New Course Module */}
      {showBuildCourse && (
          <div className="fixed inset-0 bg-slate-900/60 flex justify-center items-center z-[70] backdrop-blur-sm transition-all duration-300">
             <form onSubmit={constructNewCourse} className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8 relative animate-in fade-in zoom-in-95 duration-200 border-t-8 border-indigo-600">
                <div className="flex justify-between items-center mb-6">
                   <div>
                     <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight">Deploy Course Framework</h3>
                     <p className="text-slate-500 text-sm mt-1">Topology bounds resolve securely upon automated construction.</p>
                   </div>
                   <button type="button" onClick={() => setShowBuildCourse(false)} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex justify-center items-center transition"><X size={18}/></button>
                </div>

                <div className="space-y-4">
                   <div className="flex gap-4">
                      <div className="w-32">
                          <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-widest mb-2">Code ID</label>
                          <input required type="number" value={newCourse.id} onChange={e=>setNewCourse({...newCourse, id: e.target.value})} placeholder="e.g. 111" className="w-full border border-slate-200 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition-all"/>
                      </div>
                      <div className="flex-1">
                          <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-widest mb-2">Course Name</label>
                          <input required type="text" value={newCourse.name} onChange={e=>setNewCourse({...newCourse, name: e.target.value})} placeholder="e.g. Intro to Logic" className="w-full border border-slate-200 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition-all"/>
                      </div>
                   </div>
                   <div className="flex gap-4">
                      <div className="flex-1">
                          <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-widest mb-2">Professor Target</label>
                          <input required type="text" value={newCourse.profName} onChange={e=>setNewCourse({...newCourse, profName: e.target.value})} placeholder="e.g. Dr. Alan Turing" className="w-full border border-slate-200 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition-all"/>
                      </div>
                      <div className="w-32">
                          <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-widest mb-2">Credits</label>
                          <input required type="number" min="1" max="10" value={newCourse.credits} onChange={e=>setNewCourse({...newCourse, credits: e.target.value})} className="w-full border border-slate-200 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition-all"/>
                      </div>
                   </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end gap-3">
                   <button type="button" onClick={() => setShowBuildCourse(false)} className="px-5 py-2.5 text-slate-500 font-bold hover:bg-slate-100 rounded-lg transition-colors">Abort</button>
                   <button type="submit" className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-lg shadow-md hover:shadow-lg transition-all flex items-center gap-2"><PlusSquare size={18}/> Push Schema Framework</button>
                </div>
             </form>
          </div>
      )}

    </div>
  );
}
