import React, { useState } from 'react';
import { ResumeData, Section, Experience, Education, Project } from '../types';
import { Trash2, Plus, GripVertical, Wand2, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from './Button';
import { GeminiService } from '../services/geminiService';

interface ResumeEditorProps {
  resume: ResumeData;
  setResume: React.Dispatch<React.SetStateAction<ResumeData>>;
  activeSection: Section;
  setActiveSection: (section: Section) => void;
}

export const ResumeEditor: React.FC<ResumeEditorProps> = ({ resume, setResume, activeSection, setActiveSection }) => {
  const [loadingField, setLoadingField] = useState<string | null>(null);

  const handlePersonalInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setResume(prev => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [name]: value }
    }));
  };

  // Generic handler for array fields (Experience, Education, etc.)
  const handleArrayChange = <K extends 'experience' | 'education' | 'projects'>(
    section: K,
    id: string,
    field: keyof ResumeData[K][number],
    value: string | boolean
  ) => {
    setResume(prev => ({
      ...prev,
      [section]: (prev[section] as any[]).map((item: any) => 
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const addItem = (section: 'experience' | 'education' | 'projects') => {
    const id = Date.now().toString();
    const newItems: any = {
      experience: { id, role: '', company: '', location: '', startDate: '', endDate: '', current: false, description: '' },
      education: { id, degree: '', school: '', location: '', startDate: '', endDate: '', current: false, description: '' },
      projects: { id, name: '', link: '', description: '' }
    };

    setResume(prev => ({
      ...prev,
      [section]: [...(prev[section] as any), newItems[section]]
    }));
  };

  const removeItem = (section: 'experience' | 'education' | 'projects', id: string) => {
    setResume(prev => ({
      ...prev,
      [section]: (prev[section] as any[]).filter((item: any) => item.id !== id)
    }));
  };

  const handleSkillsChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const skills = e.target.value.split(',').map(s => s.trim()).filter(Boolean); // Keep as array in state, but simpler to manage via text area for now or we can implement tags
    // For this simple implementation, we actually store array but edit as comma string? No, let's edit as text for simplicity in prop passing logic, or better:
    // Actually the parent state stores string[].
    // Let's just handle it carefully.
  };

  // AI Actions
  const improveDescription = async (text: string, path: string, context: string) => {
    if (!text) return;
    setLoadingField(path);
    try {
      const improved = await GeminiService.improveText(text, context);
      
      // Update state based on path format "section.id.field"
      const [section, id, field] = path.split('.');
      
      if (section === 'summary') {
        setResume(prev => ({ ...prev, summary: improved }));
      } else if (['experience', 'education', 'projects'].includes(section)) {
        setResume(prev => ({
          ...prev,
          [section]: (prev[section as keyof ResumeData] as any[]).map((item: any) => 
            item.id === id ? { ...item, [field]: improved } : item
          )
        }));
      }
    } catch (error) {
      console.error("Failed to improve text", error);
    } finally {
      setLoadingField(null);
    }
  };

  const generateSummary = async () => {
    setLoadingField('summary');
    try {
      const summary = await GeminiService.generateSummary(resume);
      setResume(prev => ({ ...prev, summary }));
    } catch (error) {
       console.error(error);
    } finally {
      setLoadingField(null);
    }
  };

  const suggestSkills = async () => {
    setLoadingField('skills');
    try {
        const desc = resume.experience.map(e => e.description).join(' ');
        const newSkills = await GeminiService.suggestSkills(resume.personalInfo.jobTitle, desc);
        // Merge unique
        const currentSkills = new Set(resume.skills);
        newSkills.forEach(s => currentSkills.add(s));
        setResume(prev => ({...prev, skills: Array.from(currentSkills)}));
    } catch (e) {
        console.error(e);
    } finally {
        setLoadingField(null);
    }
  };

  const renderSectionHeader = (id: Section, title: string, icon: React.ReactNode) => (
    <button
      onClick={() => setActiveSection(activeSection === id ? 'personal' : id)}
      className={`w-full flex items-center justify-between p-4 bg-white border-b border-slate-100 hover:bg-slate-50 transition-colors ${activeSection === id ? 'text-indigo-600 bg-indigo-50/50' : 'text-slate-700'}`}
    >
      <div className="flex items-center gap-3 font-semibold">
        {icon}
        {title}
      </div>
      {activeSection === id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
    </button>
  );

  return (
    <div className="h-full overflow-y-auto bg-slate-50/50">
      
      {/* Personal Info */}
      <div className="border-b border-slate-200">
        {renderSectionHeader('personal', 'Personal Details', <span className="w-5 h-5 flex items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">1</span>)}
        {activeSection === 'personal' && (
          <div className="p-6 space-y-4 animate-in slide-in-from-top-2 duration-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Full Name</label>
                <input type="text" name="fullName" value={resume.personalInfo.fullName} onChange={handlePersonalInfoChange} className="w-full p-2 rounded-md border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Job Title</label>
                <input type="text" name="jobTitle" value={resume.personalInfo.jobTitle} onChange={handlePersonalInfoChange} className="w-full p-2 rounded-md border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Email</label>
                <input type="email" name="email" value={resume.personalInfo.email} onChange={handlePersonalInfoChange} className="w-full p-2 rounded-md border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Phone</label>
                <input type="text" name="phone" value={resume.personalInfo.phone} onChange={handlePersonalInfoChange} className="w-full p-2 rounded-md border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Location</label>
                <input type="text" name="location" value={resume.personalInfo.location} onChange={handlePersonalInfoChange} className="w-full p-2 rounded-md border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">LinkedIn (Optional)</label>
                <input type="text" name="linkedin" value={resume.personalInfo.linkedin} onChange={handlePersonalInfoChange} className="w-full p-2 rounded-md border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="linkedin.com/in/..." />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Website (Optional)</label>
                <input type="text" name="website" value={resume.personalInfo.website} onChange={handlePersonalInfoChange} className="w-full p-2 rounded-md border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="yourportfolio.com" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="border-b border-slate-200">
        {renderSectionHeader('summary', 'Professional Summary', <span className="w-5 h-5 flex items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">2</span>)}
        {activeSection === 'summary' && (
          <div className="p-6 animate-in slide-in-from-top-2 duration-200">
             <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase">Description</label>
                <Button 
                    variant="ai" 
                    size="sm" 
                    onClick={generateSummary}
                    isLoading={loadingField === 'summary'}
                    icon={<Sparkles className="w-3 h-3" />}
                >
                    Generate with AI
                </Button>
             </div>
            <textarea 
                className="w-full p-3 rounded-md border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none min-h-[150px] text-sm leading-relaxed"
                value={resume.summary}
                onChange={(e) => setResume(prev => ({ ...prev, summary: e.target.value }))}
                placeholder="Briefly describe your professional background..."
            />
             <div className="mt-2 flex justify-end">
                <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-xs text-indigo-600 hover:text-indigo-700"
                    onClick={() => improveDescription(resume.summary, 'summary', 'professional summary')}
                    isLoading={loadingField === 'summary'}
                    icon={<Wand2 className="w-3 h-3" />}
                >
                    Improve Text
                </Button>
            </div>
          </div>
        )}
      </div>

      {/* Experience */}
      <div className="border-b border-slate-200">
        {renderSectionHeader('experience', 'Experience', <span className="w-5 h-5 flex items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">3</span>)}
        {activeSection === 'experience' && (
          <div className="p-6 space-y-6 animate-in slide-in-from-top-2 duration-200">
            {resume.experience.map((exp, index) => (
              <div key={exp.id} className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm relative group">
                <button 
                  onClick={() => removeItem('experience', exp.id)}
                  className="absolute top-2 right-2 text-slate-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                
                <h4 className="text-sm font-bold text-slate-400 mb-3 uppercase tracking-wider">Position {index + 1}</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <input placeholder="Job Title" value={exp.role} onChange={(e) => handleArrayChange('experience', exp.id, 'role', e.target.value)} className="w-full p-2 rounded border border-slate-200 focus:border-indigo-500 outline-none text-sm font-semibold" />
                  <input placeholder="Company" value={exp.company} onChange={(e) => handleArrayChange('experience', exp.id, 'company', e.target.value)} className="w-full p-2 rounded border border-slate-200 focus:border-indigo-500 outline-none text-sm" />
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="md:col-span-2">
                     <input placeholder="Location" value={exp.location} onChange={(e) => handleArrayChange('experience', exp.id, 'location', e.target.value)} className="w-full p-2 rounded border border-slate-200 focus:border-indigo-500 outline-none text-sm" />
                  </div>
                  <input type="month" placeholder="Start Date" value={exp.startDate} onChange={(e) => handleArrayChange('experience', exp.id, 'startDate', e.target.value)} className="w-full p-2 rounded border border-slate-200 focus:border-indigo-500 outline-none text-sm text-slate-600" />
                  <div className="flex flex-col">
                      {!exp.current && (
                         <input type="month" placeholder="End Date" value={exp.endDate} onChange={(e) => handleArrayChange('experience', exp.id, 'endDate', e.target.value)} className="w-full p-2 rounded border border-slate-200 focus:border-indigo-500 outline-none text-sm text-slate-600 mb-1" />
                      )}
                      <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                        <input type="checkbox" checked={exp.current} onChange={(e) => handleArrayChange('experience', exp.id, 'current', e.target.checked)} className="rounded text-indigo-600 focus:ring-indigo-500" />
                        Currently working here
                      </label>
                  </div>
                </div>

                <div className="relative">
                    <textarea 
                        placeholder="Describe your responsibilities and achievements..." 
                        value={exp.description} 
                        onChange={(e) => handleArrayChange('experience', exp.id, 'description', e.target.value)} 
                        className="w-full p-3 rounded border border-slate-200 focus:border-indigo-500 outline-none text-sm min-h-[100px]"
                    />
                    <Button 
                        variant="ghost" 
                        size="sm" 
                        className="absolute bottom-2 right-2 text-xs text-indigo-600 bg-white/80 backdrop-blur-sm border border-indigo-100 hover:bg-indigo-50 shadow-sm"
                        onClick={() => improveDescription(exp.description, `experience.${exp.id}.description`, 'job description')}
                        isLoading={loadingField === `experience.${exp.id}.description`}
                        icon={<Wand2 className="w-3 h-3" />}
                    >
                        AI Polish
                    </Button>
                </div>
              </div>
            ))}
            <Button variant="secondary" onClick={() => addItem('experience')} icon={<Plus className="w-4 h-4" />} className="w-full border-dashed">
              Add Position
            </Button>
          </div>
        )}
      </div>

      {/* Education */}
      <div className="border-b border-slate-200">
         {renderSectionHeader('education', 'Education', <span className="w-5 h-5 flex items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">4</span>)}
         {activeSection === 'education' && (
          <div className="p-6 space-y-6 animate-in slide-in-from-top-2 duration-200">
             {resume.education.map((edu, index) => (
              <div key={edu.id} className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm relative group">
                 <button 
                  onClick={() => removeItem('education', edu.id)}
                  className="absolute top-2 right-2 text-slate-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                 <h4 className="text-sm font-bold text-slate-400 mb-3 uppercase tracking-wider">Education {index + 1}</h4>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <input placeholder="School / University" value={edu.school} onChange={(e) => handleArrayChange('education', edu.id, 'school', e.target.value)} className="w-full p-2 rounded border border-slate-200 focus:border-indigo-500 outline-none text-sm font-bold" />
                  <input placeholder="Degree" value={edu.degree} onChange={(e) => handleArrayChange('education', edu.id, 'degree', e.target.value)} className="w-full p-2 rounded border border-slate-200 focus:border-indigo-500 outline-none text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <input type="month" value={edu.startDate} onChange={(e) => handleArrayChange('education', edu.id, 'startDate', e.target.value)} className="w-full p-2 rounded border border-slate-200 focus:border-indigo-500 outline-none text-sm text-slate-600" />
                    <input type="month" value={edu.endDate} onChange={(e) => handleArrayChange('education', edu.id, 'endDate', e.target.value)} className="w-full p-2 rounded border border-slate-200 focus:border-indigo-500 outline-none text-sm text-slate-600" />
                </div>
                 <textarea 
                        placeholder="Additional details (e.g. GPA, Awards, Minor)..." 
                        value={edu.description} 
                        onChange={(e) => handleArrayChange('education', edu.id, 'description', e.target.value)} 
                        className="w-full p-3 rounded border border-slate-200 focus:border-indigo-500 outline-none text-sm min-h-[60px]"
                    />
              </div>
             ))}
              <Button variant="secondary" onClick={() => addItem('education')} icon={<Plus className="w-4 h-4" />} className="w-full border-dashed">
              Add Education
            </Button>
          </div>
         )}
      </div>

       {/* Skills */}
      <div className="border-b border-slate-200">
         {renderSectionHeader('skills', 'Skills', <span className="w-5 h-5 flex items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">5</span>)}
          {activeSection === 'skills' && (
            <div className="p-6 animate-in slide-in-from-top-2 duration-200">
                <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                        <label className="block text-xs font-semibold text-slate-500 uppercase">Skills List</label>
                        <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-indigo-600 hover:text-indigo-700"
                            onClick={suggestSkills}
                            isLoading={loadingField === 'skills'}
                            icon={<Sparkles className="w-3 h-3" />}
                        >
                            Suggest Skills from Experience
                        </Button>
                    </div>
                     <div className="flex flex-wrap gap-2 p-3 bg-white border border-slate-200 rounded-lg min-h-[100px] mb-2">
                        {resume.skills.map((skill, i) => (
                             <span key={i} className="inline-flex items-center gap-1 bg-slate-100 text-slate-800 px-2 py-1 rounded text-sm group">
                                {skill}
                                <button onClick={() => {
                                    const newSkills = [...resume.skills];
                                    newSkills.splice(i, 1);
                                    setResume(prev => ({...prev, skills: newSkills}));
                                }} className="text-slate-400 hover:text-red-500"><Trash2 className="w-3 h-3"/></button>
                             </span>
                        ))}
                        <input 
                            type="text" 
                            placeholder="Add skill + Enter" 
                            className="flex-1 bg-transparent outline-none min-w-[120px] text-sm"
                            onKeyDown={(e) => {
                                if(e.key === 'Enter') {
                                    e.preventDefault();
                                    const val = e.currentTarget.value.trim();
                                    if(val && !resume.skills.includes(val)) {
                                        setResume(prev => ({...prev, skills: [...prev.skills, val]}));
                                        e.currentTarget.value = '';
                                    }
                                }
                            }}
                        />
                     </div>
                     <p className="text-xs text-slate-400">Type a skill and press Enter to add.</p>
                </div>
            </div>
          )}
      </div>

      {/* Projects */}
       <div className="border-b border-slate-200 mb-20">
         {renderSectionHeader('projects', 'Projects', <span className="w-5 h-5 flex items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">6</span>)}
         {activeSection === 'projects' && (
            <div className="p-6 space-y-6 animate-in slide-in-from-top-2 duration-200">
                {resume.projects.map((proj, index) => (
                    <div key={proj.id} className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm relative group">
                        <button 
                            onClick={() => removeItem('projects', proj.id)}
                            className="absolute top-2 right-2 text-slate-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                        <h4 className="text-sm font-bold text-slate-400 mb-3 uppercase tracking-wider">Project {index + 1}</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <input placeholder="Project Name" value={proj.name} onChange={(e) => handleArrayChange('projects', proj.id, 'name', e.target.value)} className="w-full p-2 rounded border border-slate-200 focus:border-indigo-500 outline-none text-sm font-semibold" />
                            <input placeholder="Link (optional)" value={proj.link} onChange={(e) => handleArrayChange('projects', proj.id, 'link', e.target.value)} className="w-full p-2 rounded border border-slate-200 focus:border-indigo-500 outline-none text-sm" />
                        </div>
                        <div className="relative">
                            <textarea 
                                placeholder="Project description..." 
                                value={proj.description} 
                                onChange={(e) => handleArrayChange('projects', proj.id, 'description', e.target.value)} 
                                className="w-full p-3 rounded border border-slate-200 focus:border-indigo-500 outline-none text-sm min-h-[80px]"
                            />
                             <Button 
                                variant="ghost" 
                                size="sm" 
                                className="absolute bottom-2 right-2 text-xs text-indigo-600 bg-white/80 backdrop-blur-sm border border-indigo-100 hover:bg-indigo-50 shadow-sm"
                                onClick={() => improveDescription(proj.description, `projects.${proj.id}.description`, 'project description')}
                                isLoading={loadingField === `projects.${proj.id}.description`}
                                icon={<Wand2 className="w-3 h-3" />}
                            >
                                AI Polish
                            </Button>
                        </div>
                    </div>
                ))}
                 <Button variant="secondary" onClick={() => addItem('projects')} icon={<Plus className="w-4 h-4" />} className="w-full border-dashed">
                    Add Project
                </Button>
            </div>
         )}
       </div>

    </div>
  );
};