import React, { useState } from 'react'
import './index.css'

type Course = 'calculus' | 'physics' | 'linear'

interface CourseData {
  id: Course
  name: string
  shortName: string
  ref: string
  isAvailable: boolean
}

const courses: CourseData[] = [
  { id: 'calculus', name: 'Calculus 2', shortName: 'CALCULUS 2', ref: 'MATH-202-B', isAvailable: true },
  { id: 'physics', name: 'PCS125', shortName: 'PCS125', ref: 'PCS-125-A', isAvailable: false },
  { id: 'linear', name: 'EC801', shortName: 'EC801', ref: 'EC-801-A', isAvailable: false },
]

const MaintenanceOverlay: React.FC<{ courseName: string; courseRef: string }> = ({ courseName, courseRef }) => {
  const courseData: Record<string, { title: string; subtitle: string }> = {
    'PCS125': { title: 'PCS125: WAVES AND FIELDS', subtitle: 'Physics Archive' },
    'EC801': { title: 'EC801: ENGINEERING ECONOMICS', subtitle: 'Economic Analysis' },
  }
  const data = courseData[courseName] || { title: courseName.toUpperCase(), subtitle: '' }

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center text-center" style={{
      background: 'rgba(248, 243, 232, 0.65)',
      backdropFilter: 'blur(1.5px)',
    }}>
      <div className="stamp-maintenance mb-10">
        ARCHIVE UNDER<br/>MAINTENANCE
      </div>
      <div className="max-w-xl w-full bg-paper-surface border border-ink-primary p-10 shadow-lg relative">
        <div className="absolute -top-1 -left-1 w-4 h-4 border-t border-l border-ink-primary"></div>
        <div className="absolute -top-1 -right-1 w-4 h-4 border-t border-r border-ink-primary"></div>
        <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b border-l border-ink-primary"></div>
        <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b border-r border-ink-primary"></div>
        <p className="font-mono text-xs text-ink-muted/70 mb-3 tracking-wider">{courseRef}</p>
        <h2 className="font-serif font-bold text-xl text-ink-primary mb-1 tracking-tight">{data.title}</h2>
        {data.subtitle && <p className="font-sans text-ink-muted/70 text-sm mb-4">{data.subtitle}</p>}
        <div className="h-px w-20 bg-accent-gold mx-auto mb-4"></div>
        <p className="font-sans text-ink-muted uppercase tracking-widest text-xs font-medium leading-relaxed">
          Digitization in progress.<br/>Access restricted until archival review is complete.
        </p>
      </div>
    </div>
  )
}

const LockedContent: React.FC<{ courseName: string }> = ({ courseName }) => (
  <div className="contents">
    <div className="lg:col-span-7 flex flex-col gap-10 opacity-30 pointer-events-none select-none">
      <section>
        <div className="flex justify-between items-end mb-4 border-b border-ink-primary pb-1">
          <h2 className="text-base font-serif font-bold text-ink-primary">Current Module</h2>
          <span className="text-xs font-mono text-ink-muted">REF: {courseName === 'PCS125' ? 'PCS-125-A' : 'EC-801-A'}</span>
        </div>
        <div className="relative bg-paper-surface border border-ink-primary p-6">
          <div className="relative z-10 flex flex-col md:flex-row gap-6 items-start">
            <div className="w-full md:w-32 h-32 bg-paper-base border border-ink-primary flex items-center justify-center shrink-0">
              <span className="material-icons text-5xl text-ink-primary/20">{courseName === 'PCS125' ? 'science' : 'calculate'}</span>
            </div>
            <div className="flex-grow">
              <div className="flex items-center gap-3 mb-3">
                <span className="px-2 py-0.5 border border-ink-primary text-ink-primary text-xs font-bold font-sans uppercase">{courseName === 'PCS125' ? 'Unit 1' : 'Module 1'}</span>
              </div>
              <h3 className="text-3xl font-serif font-bold text-ink-primary mb-2">{courseName === 'PCS125' ? 'Waves & Modern Physics' : 'Economic Principles'}</h3>
              <div className="h-1 w-24 bg-accent-gold mb-4"></div>
              <p className="text-ink-muted text-sm font-sans mb-6 max-w-md leading-relaxed">
                {courseName === 'PCS125'
                  ? 'Study of wave phenomena and introductory modern physics concepts.'
                  : 'Economic analysis principles for engineering decision-making and project evaluation.'}
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="flex-grow flex flex-col">
        <div className="flex justify-between items-end mb-4 border-b border-ink-primary pb-1">
          <h2 className="text-base font-serif font-bold text-ink-primary">Today's Plan</h2>
          <span className="text-xs font-mono text-ink-muted">DATE: OCT 24</span>
        </div>
        <div className="bg-paper-surface border border-ink-primary shadow-[4px_4px_0px_rgba(27,34,51,0.05)] relative min-h-[300px] flex-grow">
          <div className="absolute inset-0 ruled-lines z-0 pointer-events-none opacity-60 mt-[2px]"></div>
          <div className="absolute top-0 bottom-0 left-12 w-px bg-red-300/60 z-0"></div>
          <div className="relative z-10 py-2 px-16 space-y-0">
            <div className="h-10 flex items-center border-b border-transparent">
              <h3 className="font-mono text-ink-muted text-sm uppercase tracking-wider">To-Do List:</h3>
            </div>
            <div className="h-10 flex items-center group border-b border-transparent">
              <label className="flex items-center gap-3 cursor-pointer w-full">
                <input className="task-checkbox flex-shrink-0" type="checkbox"/>
                <span className="text-ink-primary font-sans font-medium">{courseName === 'PCS125' ? 'Wave Mechanics' : 'Cost Analysis'}</span>
              </label>
            </div>
            <div className="h-10 flex items-center group border-b border-transparent">
              <label className="flex items-center gap-3 cursor-pointer w-full">
                <input className="task-checkbox flex-shrink-0" type="checkbox"/>
                <span className="text-ink-primary font-sans font-medium">{courseName === 'PCS125' ? 'Lab Prep' : 'Cash Flow Analysis'}</span>
              </label>
            </div>
          </div>
        </div>
      </section>
    </div>
    <div className="lg:col-span-5 flex flex-col gap-10">
      <section>
        <div className="flex justify-between items-end mb-4 border-b border-ink-primary pb-1">
          <h2 className="text-base font-serif font-bold text-ink-primary">Asset Status</h2>
          <span className="text-xs font-mono text-ink-muted">STORAGE</span>
        </div>
        <div className="bg-paper-surface border border-ink-primary p-8 shadow-sm overflow-hidden flex flex-col items-center justify-center text-center h-[320px] relative group cursor-pointer">
          <div className="absolute top-4 left-4 text-[10px] font-mono text-ink-muted/40 border border-ink-muted/20 px-1">ARCHIVE REF: 092A</div>
          <div className="absolute bottom-4 right-4 text-[10px] font-mono text-ink-muted/40 border border-ink-muted/20 px-1">SCALE 1:5</div>
          <svg className="w-48 h-48 text-ink-primary mb-4 opacity-80" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <rect height="120" rx="2" width="140" x="30" y="40"></rect>
            <line x1="30" x2="170" y1="70" y2="70"></line>
            <line x1="30" x2="170" y1="100" y2="100"></line>
            <line x1="30" x2="170" y1="130" y2="130"></line>
            <line strokeDasharray="4 4" x1="30" x2="170" y1="40" y2="160"></line>
            <line strokeDasharray="4 4" x1="170" x2="30" y1="40" y2="160"></line>
            <circle cx="100" cy="100" fill="#F8F3E8" r="20" stroke="currentColor" strokeWidth="1.5"></circle>
            <path d="M90 100V95C90 89.477 94.477 85 100 85C105.523 85 110 89.477 110 95V100" strokeLinecap="round"></path>
            <rect fill="#F8F3E8" height="14" rx="1" width="20" x="90" y="100"></rect>
            <circle cx="100" cy="107" fill="currentColor" r="2"></circle>
            <text fill="currentColor" fontSize="10" fontFamily="monospace" x="145" y="150">FIG. 1A</text>
            <text fill="rgba(27, 34, 51, 0.4)" fontSize="10" fontFamily="monospace" x="40" y="55">FIG. 2B</text>
            <text fill="rgba(27, 34, 51, 0.4)" fontSize="10" fontFamily="monospace" x="140" y="125">Ø 20mm</text>
          </svg>
          <div className="space-y-2 relative z-10">
            <h3 className="font-serif font-bold text-lg text-ink-primary">Pending Digitization</h3>
            <p className="text-xs font-mono text-ink-muted">ESTIMATED COMPLETION: TBD</p>
          </div>
        </div>
      </section>
      <section className="flex-grow opacity-60">
        <div className="flex justify-between items-end mb-4 border-b border-ink-primary pb-1">
          <h2 className="text-base font-serif font-bold text-ink-primary">Review Stack</h2>
        </div>
        <div className="space-y-2 relative px-2">
          <div className="index-card p-5 relative z-20 group bg-paper-surface border-dashed border-ink-primary/40 flex items-center justify-center min-h-[140px] cursor-pointer">
            <div className="text-center">
              <span className="material-icons text-ink-muted/30 text-3xl mb-2">lock_clock</span>
              <p className="text-xs text-ink-muted font-mono uppercase">Content Locked</p>
            </div>
          </div>
          <div className="index-card p-5 z-10 bg-paper-surface mx-1 opacity-50 border-dashed border-ink-primary/30 min-h-[40px] border-t-0 -mt-2"></div>
          <div className="index-card p-5 z-0 bg-paper-surface mx-2 opacity-30 border-dashed border-ink-primary/20 min-h-[40px] border-t-0 -mt-2"></div>
        </div>
      </section>
    </div>
  </div>
)

const CalculusContent: React.FC = () => (
  <>
    <div className="lg:col-span-7 flex flex-col gap-10">
      <section>
        <div className="flex justify-between items-end mb-4 border-b border-ink-primary pb-1">
          <h2 className="text-base font-serif font-bold text-ink-primary">Current Module</h2>
          <span className="text-xs font-mono text-ink-muted">REF: MATH-202-B</span>
        </div>
        <div className="relative bg-paper-surface border border-ink-primary p-6 index-card">
          <div className="absolute -top-[1px] -right-[1px] w-8 h-8 bg-paper-base border-b border-l border-ink-primary z-10" style={{ clipPath: 'polygon(0 0, 100% 100%, 0 100%)' }}></div>
          <div className="absolute -top-[1px] -right-[1px] w-[33px] h-[33px] bg-paper-base z-0"></div>
          <div className="absolute top-3 left-3 w-3 h-3 border-t border-l border-ink-primary"></div>
          <div className="absolute bottom-3 left-3 w-3 h-3 border-b border-l border-ink-primary"></div>
          <div className="absolute bottom-3 right-3 w-3 h-3 border-b border-r border-ink-primary"></div>
          <div className="relative z-10 flex flex-col md:flex-row gap-6 items-start">
            <div className="w-full md:w-32 h-32 bg-paper-base border border-ink-primary flex items-center justify-center shrink-0">
              <span className="material-icons text-5xl text-ink-primary/20">architecture</span>
            </div>
            <div className="flex-grow">
              <div className="flex items-center gap-3 mb-3">
                <span className="px-2 py-0.5 border border-ink-primary text-ink-primary text-xs font-bold font-sans uppercase">Unit 4</span>
                <span className="text-xs text-ink-muted font-mono">EST. 45 MIN REMAINING</span>
              </div>
              <h3 className="text-3xl font-serif font-bold text-ink-primary mb-2">Trigonometric Substitution</h3>
              <div className="h-1 w-24 bg-accent-gold mb-4"></div>
              <p className="text-ink-muted text-sm font-sans mb-6 max-w-md leading-relaxed">
                Mastering techniques for integrating expressions containing radicals by substituting trigonometric functions.
              </p>
              <div className="flex items-center gap-6">
                <button className="btn-paper bg-ink-primary hover:bg-ink-primary/90 text-paper-surface px-6 py-2.5 font-bold font-sans transition-all flex items-center gap-2 border border-transparent shadow-[2px_2px_0px_rgba(0,0,0,0.2)] hover:shadow-lg active:shadow-none">
                  <span>CONTINUE</span>
                  <span className="material-icons text-sm">arrow_forward</span>
                </button>
                <div className="flex-grow max-w-[140px]">
                  <div className="flex justify-between text-xs mb-1 font-mono text-ink-primary">
                    <span>Progress</span>
                    <span>65%</span>
                  </div>
                  <div className="h-2 w-full bg-paper-base border border-ink-primary/20 flex gap-px">
                    <div className="h-full bg-ink-primary flex-1"></div>
                    <div className="h-full bg-ink-primary flex-1"></div>
                    <div className="h-full bg-ink-primary flex-1"></div>
                    <div className="h-full bg-ink-primary flex-1 animate-pulse-slow"></div>
                    <div className="h-full bg-transparent flex-1"></div>
                    <div className="h-full bg-transparent flex-1"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="flex-grow flex flex-col">
        <div className="flex justify-between items-end mb-4 border-b border-ink-primary pb-1">
          <h2 className="text-base font-serif font-bold text-ink-primary">Today's Plan</h2>
          <span className="text-xs font-mono text-ink-muted">DATE: OCT 24</span>
        </div>
        <div className="bg-paper-surface border border-ink-primary shadow-[4px_4px_0px_rgba(27,34,51,0.05)] relative min-h-[300px] flex-grow">
          <div className="absolute inset-0 ruled-lines z-0 pointer-events-none opacity-60 mt-[2px]"></div>
          <div className="absolute top-0 bottom-0 left-12 w-px bg-red-300/60 z-0"></div>
          <div className="relative z-10 py-2 px-16 space-y-0">
            <div className="h-10 flex items-center border-b border-transparent">
              <h3 className="font-mono text-ink-muted text-sm uppercase tracking-wider">To-Do List:</h3>
            </div>
            {[
              { label: 'Finish Activity 9a', time: '15m', checked: false },
              { label: 'Review Lecture 12 Notes', time: 'DONE', checked: true, highlight: true },
              { label: 'Problem Set 4.2 (Evens)', time: '45m', checked: false },
              { label: 'Quiz 3 Prep', time: 'URGENT', checked: false, urgent: true },
            ].map((task, i) => (
              <div key={i} className="h-10 flex items-center group border-b border-transparent">
                <label className="flex items-center gap-3 cursor-pointer w-full group">
                  <input type="checkbox" defaultChecked={task.checked} className="task-checkbox flex-shrink-0"/>
                  <span className="text-ink-primary font-sans font-medium task-label">{task.label}</span>
                  <span className={`ml-auto font-mono text-xs border px-1 ${
                    task.highlight ? 'text-ink-primary bg-accent-gold/20 border-accent-gold' :
                    task.urgent ? 'text-accent-stampRed border-accent-stampRed font-bold' :
                    'text-ink-muted border-ink-muted/30'
                  }`}>{task.time}</span>
                </label>
              </div>
            ))}
            <button className="mt-6 flex items-center gap-2 text-ink-muted hover:text-ink-primary text-sm font-medium transition-colors border border-dashed border-ink-muted/40 px-3 py-1 hover:border-ink-primary hover:bg-paper-base">
              <span className="material-icons text-base">add</span>
              Add Entry
            </button>
          </div>
        </div>
      </section>
    </div>
    <div className="lg:col-span-5 flex flex-col gap-10">
      <section>
        <div className="flex justify-between items-end mb-4 border-b border-ink-primary pb-1">
          <h2 className="text-base font-serif font-bold text-ink-primary">Performance Ledger</h2>
          <span className="text-xs font-mono text-ink-muted">FALL SEMESTER</span>
        </div>
        <div className="bg-paper-surface border border-ink-primary p-0 shadow-sm overflow-hidden">
          <div className="bg-paper-base border-b border-ink-primary p-3 flex justify-between items-center">
            <span className="font-mono text-xs uppercase text-ink-primary font-bold tracking-wider">Metric</span>
            <span className="font-mono text-xs uppercase text-ink-primary font-bold tracking-wider">Status</span>
          </div>
          <div className="divide-y divide-ink-primary/10">
            <div className="p-4 flex items-center justify-between group hover:bg-paper-base/50 transition-colors">
              <div className="flex flex-col">
                <span className="text-sm font-bold font-serif text-ink-primary">Course Completion</span>
                <span className="text-xs text-ink-muted font-mono">CALCULUS 2</span>
              </div>
              <div className="relative flex items-center">
                <span className="text-2xl font-bold text-ink-primary font-mono tracking-tighter mr-4">68<span className="text-base">%</span></span>
                <div className="absolute -top-4 -right-2 border-2 border-accent-stampRed text-accent-stampRed text-[10px] font-bold px-1 py-0.5 rounded-sm rotate-12 opacity-90 mix-blend-multiply font-sans uppercase tracking-widest stamp-effect">On Track</div>
              </div>
            </div>
            <div className="p-4 flex items-center justify-between group hover:bg-paper-base/50 transition-colors">
              <div className="flex flex-col">
                <span className="text-sm font-bold font-serif text-ink-primary">Study Streak</span>
                <span className="text-xs text-ink-muted font-mono">CONSISTENCY</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-icons text-accent-gold text-lg">local_fire_department</span>
                <span className="text-xl font-bold text-ink-primary font-mono">12 <span className="text-sm font-normal text-ink-muted">Days</span></span>
              </div>
            </div>
            <div className="p-4 flex items-center justify-between group hover:bg-paper-base/50 transition-colors">
              <div className="flex flex-col">
                <span className="text-sm font-bold font-serif text-ink-primary">Next Exam</span>
                <span className="text-xs text-ink-muted font-mono">MIDTERM 2</span>
              </div>
              <span className="font-mono text-ink-primary font-bold border border-ink-primary/20 px-2 py-1 bg-paper-base">NOV 02</span>
            </div>
          </div>
        </div>
      </section>
      <section className="flex-grow">
        <div className="flex justify-between items-end mb-4 border-b border-ink-primary pb-1">
          <h2 className="text-base font-serif font-bold text-ink-primary">Review Stack</h2>
          <button className="text-xs font-bold text-ink-primary hover:text-accent-gold transition-colors font-mono">VIEW ALL</button>
        </div>
        <div className="space-y-6 relative px-2">
          <div className="index-card p-5 transform hover:-translate-y-2 hover:shadow-paper-deep transition-all duration-300 relative z-20 group bg-paper-surface">
            <div className="flex justify-between items-start mb-3">
              <div className="stamp-effect text-accent-stampRed border-accent-stampRed text-[10px] rotate-[-2deg]">REVIEW</div>
              <span className="material-icons text-ink-muted/30 text-xl">bookmark</span>
            </div>
            <h4 className="font-serif font-bold text-lg text-ink-primary mb-2">Partial Fractions</h4>
            <p className="text-sm text-ink-muted font-sans mb-5 leading-snug">Decomposing rational functions into simpler fractions for integration.</p>
            <button className="w-full py-2 border border-ink-primary text-ink-primary text-xs font-bold hover:bg-ink-primary hover:text-paper-surface transition-colors tracking-widest font-sans">open card</button>
          </div>
          <div className="index-card p-5 transform rotate-2 hover:rotate-1 hover:-translate-y-2 hover:shadow-paper-deep transition-all duration-300 z-10 bg-paper-surface -mt-20 mx-2 opacity-95">
            <div className="flex justify-between items-start mb-3">
              <div className="stamp-effect text-ink-muted border-ink-muted text-[10px] rotate-[1deg] opacity-70">PENDING</div>
              <span className="material-icons text-ink-muted/30 text-xl">bookmark</span>
            </div>
            <div className="opacity-50 group-hover:opacity-100 transition-opacity">
              <h4 className="font-serif font-bold text-lg text-ink-primary mb-2">Integration by Parts</h4>
              <p className="text-sm text-ink-muted font-sans mb-5 leading-snug">Product rule for integration. Choosing u and dv correctly.</p>
              <button className="w-full py-2 border border-ink-primary/50 text-ink-primary/70 text-xs font-bold tracking-widest font-sans cursor-not-allowed">open card</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  </>
)

const App: React.FC = () => {
  const [activeCourse, setActiveCourse] = useState<Course>('calculus')
  const currentCourse = courses.find(c => c.id === activeCourse)!

  return (
    <div className="bg-paper-base font-sans text-ink-primary min-h-screen bg-grid-texture bg-grid-paper flex flex-col">
      {/* Header */}
      <header className="w-full bg-paper-base/95 backdrop-blur-sm border-b border-ink-primary sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-ink-primary text-paper-surface flex items-center justify-center border border-ink-primary">
              <span className="text-lg font-serif font-bold">A</span>
            </div>
            <h1 className="text-xl font-serif font-bold tracking-tight text-ink-primary">ARKIVED</h1>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative">
              <span className="absolute top-0 right-0 w-2 h-2 bg-accent-stampRed rounded-full"></span>
              <button className="text-ink-primary hover:text-ink-muted transition-colors">
                <span className="material-icons">notifications</span>
              </button>
            </div>
            <div className="flex items-center gap-3 border-l border-ink-primary/20 pl-6">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-serif font-bold text-ink-primary">Alex Chen</p>
                <p className="text-xs text-ink-muted font-sans">Engineering - Year 2</p>
              </div>
              <div className="h-10 w-10 bg-paper-surface rounded-full overflow-hidden border border-ink-primary grayscale">
                <img alt="Student profile avatar" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAl6PggeIn0JWGJNAtZdjDdZLyCy-YvRXTNXpml7NFP5aFL88ERa7gaRqWMhxGavFBXlCx3xVtQEO2J1TCzqwH33rqqJeFiPTcK4zQd2UU53H9qWKiu_2g56LcazWzlIffuQ-V2bdeblmMfdawek1s0G4-XCPFs-AD4HP_97p-4cYN7JhBrGv97RBYtxz_EQ7SHRSD4QKNsPHG9YzXzs0RFWa7qEdRuyA5lV2jkuiuTS1mSChdCXAos8cVrvsSEpyx_17hnuQkLyR0"/>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-6 py-8">
        {/* Folder Tabs */}
        <div className="flex items-end gap-1 px-4 relative z-20 overflow-x-auto no-scrollbar">
          {courses.map((course) => (
            <div
              key={course.id}
              onClick={() => setActiveCourse(course.id)}
              className={`${
                activeCourse === course.id ? 'folder-tab-active' : 'folder-tab-inactive'
              } ${activeCourse === course.id ? 'w-48 h-12' : course.id === 'calculus' ? 'w-40 h-10' : course.id === 'physics' ? 'w-48 h-10' : 'w-44 h-10'} flex items-center justify-center cursor-pointer transition-all hover:bg-paper-surface/50 ${activeCourse === course.id ? 'translate-y-[1px] shadow-sm' : ''}`}
            >
              <div className="flex items-center gap-2">
                <span className={`font-serif ${activeCourse === course.id ? 'font-bold text-lg' : 'font-medium text-sm'} ${activeCourse === course.id ? 'text-ink-primary' : 'text-ink-muted'}`}>
                  {course.name}
                </span>
                {!course.isAvailable && activeCourse === course.id && (
                  <span className="material-icons text-sm text-accent-stampRed ml-1">lock</span>
                )}
              </div>
            </div>
          ))}
          <div className="folder-tab folder-tab-inactive w-16 h-10 flex items-center justify-center cursor-pointer transition-all hover:bg-paper-surface/50">
            <span className="material-icons text-lg text-ink-muted">add</span>
          </div>
        </div>

        {/* Content Area */}
        <div className="bg-paper-surface border border-ink-primary shadow-sm relative z-10 p-8 min-h-[600px] overflow-hidden blueprint-container">
          {/* Blueprint Marks */}
          <div className="blueprint-mark absolute top-2 left-2"></div>
          <div className="blueprint-mark vertical absolute top-2 left-2"></div>
          <div className="blueprint-mark absolute top-2 right-2"></div>
          <div className="blueprint-mark vertical absolute top-2 right-2"></div>
          <div className="blueprint-mark absolute bottom-2 left-2"></div>
          <div className="blueprint-mark vertical absolute bottom-2 left-2"></div>
          <div className="blueprint-mark absolute bottom-2 right-2"></div>
          <div className="blueprint-mark vertical absolute bottom-2 right-2"></div>

          {/* Binder Rings */}
          <div className="absolute left-4 top-0 bottom-0 w-8 flex flex-col justify-start gap-12 pt-12 border-r border-ink-primary/10 hidden md:flex">
            <div className="w-3 h-3 rounded-full bg-paper-base border border-ink-primary/30 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.1)]"></div>
            <div className="w-3 h-3 rounded-full bg-paper-base border border-ink-primary/30 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.1)]"></div>
            <div className="w-3 h-3 rounded-full bg-paper-base border border-ink-primary/30 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.1)]"></div>
            <div className="w-3 h-3 rounded-full bg-paper-base border border-ink-primary/30 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.1)]"></div>
          </div>

          {/* Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 md:pl-12 relative">
            {currentCourse.isAvailable ? (
              <CalculusContent />
            ) : (
              <LockedContent courseName={currentCourse.name} />
            )}
          </div>

          {/* Maintenance Overlay - positioned over entire content */}
          {!currentCourse.isAvailable && (
            <MaintenanceOverlay courseName={currentCourse.name} courseRef={currentCourse.ref} />
          )}

          {/* Activity Log */}
          <div className={`mt-12 pt-8 border-t border-ink-primary md:pl-12 ${!currentCourse.isAvailable ? 'opacity-40 grayscale' : ''}`}>
            <h2 className="text-base font-serif font-bold text-ink-primary mb-6">Activity Log</h2>
            <div className="flex flex-col md:flex-row gap-8 overflow-x-auto pb-4">
              {currentCourse.isAvailable ? (
                <>
                  <div className="flex items-start gap-3 min-w-[220px]">
                    <div className="flex flex-col items-center gap-1 mt-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-ink-primary"></div>
                      <div className="w-px h-12 bg-ink-primary/30"></div>
                    </div>
                    <div>
                      <p className="text-xs font-mono text-ink-muted mb-1">10:42 AM</p>
                      <h4 className="text-sm font-bold font-serif text-ink-primary">Completed Quiz 2</h4>
                      <p className="text-xs text-ink-muted font-sans">Score: 92/100</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 min-w-[220px]">
                    <div className="flex flex-col items-center gap-1 mt-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-paper-base border border-ink-primary"></div>
                      <div className="w-px h-12 bg-ink-primary/30"></div>
                    </div>
                    <div>
                      <p className="text-xs font-mono text-ink-muted mb-1">YESTERDAY</p>
                      <h4 className="text-sm font-bold font-serif text-ink-primary">Watched Lecture 11</h4>
                      <p className="text-xs text-ink-muted font-sans">Inverse Trig Functions</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 min-w-[220px]">
                    <div className="flex flex-col items-center gap-1 mt-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-paper-base border border-ink-primary"></div>
                      <div className="w-px h-12 bg-transparent"></div>
                    </div>
                    <div>
                      <p className="text-xs font-mono text-ink-muted mb-1">OCT 22</p>
                      <h4 className="text-sm font-bold font-serif text-ink-primary">Downloaded Syllabus</h4>
                      <p className="text-xs text-ink-muted font-sans">PDF Reference</p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex items-start gap-3 min-w-[220px]">
                  <div className="flex flex-col items-center gap-1 mt-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-ink-primary"></div>
                    <div className="w-px h-12 bg-ink-primary/30"></div>
                  </div>
                  <div>
                    <p className="text-xs font-mono text-ink-muted mb-1">--:--</p>
                    <h4 className="text-sm font-bold font-serif text-ink-primary">No Activity</h4>
                    <p className="text-xs text-ink-muted font-sans">Course pending setup</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
