import React, { useState } from 'react';
import { ResumeData, INITIAL_RESUME, Section } from './types';
import { ResumeEditor } from './components/ResumeEditor';
import { ResumePreview } from './components/ResumePreview';
import { Printer, Download, LayoutTemplate, FileText } from 'lucide-react';
import { Button } from './components/Button';

export default function App() {
  const [resume, setResume] = useState<ResumeData>(INITIAL_RESUME);
  const [activeSection, setActiveSection] = useState<Section>('personal');
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor'); // For Mobile only

  const handlePrint = () => {
    window.print();
  };

  const handleExportJSON = () => {
    const dataStr = JSON.stringify(resume, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `resume-${resume.personalInfo.fullName.replace(/\s+/g, '-').toLowerCase()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex h-screen w-full bg-slate-100 overflow-hidden">
      
      {/* Sidebar / Editor Area */}
      <aside className={`flex-col h-full bg-white border-r border-slate-200 w-full lg:w-[40%] xl:w-[35%] z-10 shadow-xl transition-transform duration-300 lg:translate-x-0 lg:flex ${activeTab === 'editor' ? 'flex' : 'hidden'} no-print`}>
        {/* Toolbar */}
        <div className="h-16 border-b border-slate-200 flex items-center justify-between px-4 bg-white z-20 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
               <FileText className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900">Resume<span className="text-indigo-600">Craft</span></span>
          </div>
          <div className="flex gap-2 lg:hidden">
             <Button size="sm" variant={activeTab === 'preview' ? 'primary' : 'ghost'} onClick={() => setActiveTab('preview')}>
                Preview
             </Button>
          </div>
        </div>

        {/* Scrollable Form Area */}
        <div className="flex-1 overflow-hidden relative">
            <ResumeEditor 
                resume={resume} 
                setResume={setResume} 
                activeSection={activeSection} 
                setActiveSection={setActiveSection} 
            />
        </div>
        
        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={handleExportJSON} icon={<Download className="w-4 h-4"/>}>
                Export JSON
            </Button>
             {/* Hidden import input could go here */}
        </div>
      </aside>

      {/* Main Preview Area */}
      <main className={`flex-1 flex-col h-full relative bg-slate-100/50 lg:flex ${activeTab === 'preview' ? 'flex' : 'hidden'} print:w-full print:block`}>
         {/* Mobile Header for Preview */}
         <div className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:hidden no-print">
             <Button size="sm" variant="ghost" onClick={() => setActiveTab('editor')}>Back to Editor</Button>
             <div className="font-semibold text-slate-700">Preview</div>
             <Button size="sm" variant="primary" onClick={handlePrint}><Printer className="w-4 h-4" /></Button>
         </div>

         {/* Desktop Toolbar */}
         <div className="hidden lg:flex h-16 items-center justify-end px-6 gap-3 no-print">
            <Button variant="primary" onClick={handlePrint} icon={<Printer className="w-4 h-4"/>}>
                Print / PDF
            </Button>
         </div>

         {/* Resume Canvas */}
         <div className="flex-1 overflow-auto p-4 md:p-8 flex justify-center print:p-0 print:overflow-visible">
            <ResumePreview data={resume} />
         </div>
      </main>

    </div>
  );
}