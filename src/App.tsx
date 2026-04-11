import { useState, useMemo, useEffect, ChangeEvent } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { 
  LayoutDashboard, 
  Award, 
  BookOpen, 
  Users, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Search,
  Bell,
  User,
  CheckCircle2,
  Clock,
  AlertCircle,
  Download,
  Filter,
  ArrowUpDown,
  Sparkles,
  BrainCircuit,
  PieChart,
  BarChart3,
  FileText,
  Target,
  Share2,
  ExternalLink,
  Trophy,
  FileUp,
  Loader2,
  Sun,
  Moon,
  UploadCloud,
  ChevronUp,
  ChevronDown,
  MoreVertical,
  Edit2,
  Trash2
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart as RePieChart, 
  Pie, 
  Cell,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from 'recharts';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Student, UserRole, Badge as StudentBadge, Skill, Certification, Workshop, RoleRequirement } from './types';
import { supabase } from './lib/supabase';

const getRoleFromEmail = (email: string): UserRole => {
  if (email.endsWith('@uniadmin.edu')) return 'admin';
  if (email.endsWith('@uniplacement.edu')) return 'placement_cell';
  if (email.endsWith('@unifaculty.edu')) return 'faculty';
  if (email.endsWith('@unirecruiter.edu')) return 'recruiter';
  return 'student';
};

export default function App() {
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStudent() {
      try {
        setLoading(true);
        setError(null);

        // Fetch student data with related skills and certifications
        const { data, error: fetchError } = await supabase
          .from('students')
          .select('*, skills(*), certifications(*), workshops(*)')
          .eq('email', 'adi@unistudent.edu')
          .single();

        if (fetchError) {
          throw new Error(fetchError.message);
        }

        if (data) {
          setStudent(data as Student);
          toast.success('Student data loaded from Supabase!');
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch student data';
        setError(errorMessage);
        console.error('Error fetching student:', err);
        toast.error(`Error: ${errorMessage}`);
      } finally {
        setLoading(false);
      }
    }

    fetchStudent();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: '20px', backgroundColor: 'lightblue', color: 'black' }}>
        <h1>Loading Student Data...</h1>
        <p>Connecting to Supabase...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '20px', backgroundColor: '#ffcccc', color: 'black' }}>
        <h1>Error Loading Data</h1>
        <p>{error}</p>
        <p style={{ marginTop: '10px', fontSize: '12px' }}>
          Make sure your Supabase credentials are set in .env.local
        </p>
      </div>
    );
  }

  if (!student) {
    return (
      <div style={{ padding: '20px', backgroundColor: '#fff3cd', color: 'black' }}>
        <h1>No Student Data Found</h1>
        <p>Student with email 'adi@unistudent.edu' not found in database.</p>
      </div>
    );
  }
  
  return (
    <div style={{ padding: '20px', backgroundColor: 'lightblue', color: 'black' }}>
      <h1>SkillBridge App Loaded ✅</h1>
      <p>Connected to Supabase successfully!</p>
      <h2>Student: {student.name}</h2>
      <p>Email: {student.email}</p>
      <p>Skills: {student.skills?.length || 0}</p>
      <p>Certifications: {student.certifications?.length || 0}</p>
    </div>
  );
}

// Search utility for related keywords
const fuzzySearch = (query: string, ...fields: (string | undefined)[]) => {
  if (!query) return true;
  const terms = query.toLowerCase().split(/\s+/).filter(t => t.length > 0);
  const target = fields.filter(Boolean).join(' ').toLowerCase();
  return terms.every(term => target.includes(term));
};

function VerificationQueueView({ searchQuery, students }: { searchQuery: string, students: Student[] }) {
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

  const pendingItems = useMemo(() => {
    let items = students.flatMap(student => [
      ...student.certifications.filter(c => c.status === 'Pending').map(c => ({ ...c, studentName: student.name, type: 'Certification' })),
      ...student.workshops.filter(w => w.status === 'Pending').map(w => ({ ...w, studentName: student.name, type: 'Workshop' }))
    ]);

    if (searchQuery) {
      items = items.filter(item => fuzzySearch(searchQuery, item.studentName, item.title, item.type));
    }

    if (sortConfig) {
      items.sort((a: any, b: any) => {
        if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
        if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return items;
  }, [searchQuery, sortConfig]);

  const requestSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h3 className="text-2xl font-bold tracking-tight dark:text-slate-50">Verification Queue</h3>
          <p className="text-slate-500 dark:text-slate-400">Review and verify student submissions</p>
        </div>
      </div>

      <Card className="overflow-hidden dark:bg-slate-800 dark:border-slate-700">
        <ScrollArea className="w-full">
          <div className="min-w-[800px]">
            <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-700 sticky top-0 z-10">
              <tr>
                <th 
                  className="px-6 py-4 font-medium cursor-pointer hover:text-primary dark:hover:text-white transition-colors"
                  onClick={() => requestSort('studentName')}
                >
                  <div className="flex items-center gap-2">
                    Student
                    {sortConfig?.key === 'studentName' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                  </div>
                </th>
                <th 
                  className="px-6 py-4 font-medium cursor-pointer hover:text-primary dark:hover:text-white transition-colors"
                  onClick={() => requestSort('type')}
                >
                  <div className="flex items-center gap-2">
                    Type
                    {sortConfig?.key === 'type' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                  </div>
                </th>
                <th 
                  className="px-6 py-4 font-medium cursor-pointer hover:text-primary dark:hover:text-white transition-colors"
                  onClick={() => requestSort('title')}
                >
                  <div className="flex items-center gap-2">
                    Item Name
                    {sortConfig?.key === 'title' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                  </div>
                </th>
                <th 
                  className="px-6 py-4 font-medium cursor-pointer hover:text-primary dark:hover:text-white transition-colors"
                  onClick={() => requestSort('date')}
                >
                  <div className="flex items-center gap-2">
                    Date
                    {sortConfig?.key === 'date' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                  </div>
                </th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {pendingItems.length > 0 ? (
                pendingItems.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
                    <td className="px-6 py-4 font-medium dark:text-slate-200">{item.studentName}</td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className="dark:border-slate-700 dark:text-slate-300">{item.type}</Badge>
                    </td>
                    <td className="px-6 py-4 dark:text-slate-300">{item.title}</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{item.date}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="text-green-600 hover:text-green-700 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-900/20 dark:border-slate-700"
                        onClick={() => toast.success(`${item.type} approved for ${item.studentName}`)}
                      >
                        Approve
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 dark:border-slate-700"
                        onClick={() => toast.error(`${item.type} rejected for ${item.studentName}`)}
                      >
                        Reject
                      </Button>
                      <Button variant="ghost" size="sm" className="dark:text-slate-400 dark:hover:text-slate-200">View</Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                    No pending items to verify.
                  </td>
                </tr>
              )}
            </tbody>
            </table>
          </div>
        </ScrollArea>
      </Card>
    </div>
  );
}

function SkillsView({ student, searchQuery }: { student: Student, searchQuery: string }) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [category, setCategory] = useState<string>("");
  const [proficiency, setProficiency] = useState<string>("");

  const handleAddSkill = () => {
    toast.success("Skill added successfully");
    setIsAddOpen(false);
    setCategory("");
    setProficiency("");
  };

  const filteredSkills = student.skills.filter(skill => 
    fuzzySearch(searchQuery, skill.name, skill.category, skill.proficiency)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold tracking-tight dark:text-slate-50">Technical Skills</h3>
          <p className="text-slate-500 dark:text-slate-400">Manage and showcase your expertise</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto min-h-[44px]">Add New Skill</Button>
          </DialogTrigger>
          <DialogContent className="dark:bg-slate-900 dark:border-slate-700 w-[calc(100vw-32px)] sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="dark:text-slate-50">Add New Skill</DialogTitle>
              <DialogDescription className="dark:text-slate-400">Add a new skill to your profile to showcase your expertise.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="skill-name" className="dark:text-slate-200">Skill Name</Label>
                <Input id="skill-name" placeholder="e.g. React, Python, Figma" className="dark:bg-slate-950 dark:border-slate-700 dark:text-slate-200" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="category" className="dark:text-slate-200">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="dark:bg-slate-950 dark:border-slate-700 dark:text-slate-200">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-slate-900 dark:border-slate-700">
                    <SelectItem value="programming">Programming</SelectItem>
                    <SelectItem value="frontend">Frontend</SelectItem>
                    <SelectItem value="backend">Backend</SelectItem>
                    <SelectItem value="design">Design</SelectItem>
                    <SelectItem value="networking">Networking</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="proficiency" className="dark:text-slate-200">Proficiency Level</Label>
                <Select value={proficiency} onValueChange={setProficiency}>
                  <SelectTrigger className="dark:bg-slate-950 dark:border-slate-700 dark:text-slate-200">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-slate-900 dark:border-slate-700">
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddOpen(false)} className="dark:border-slate-700 dark:text-slate-300">Cancel</Button>
              <Button onClick={handleAddSkill}>Save Skill</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSkills.map((skill) => (
          <Card key={skill.id} className="hover:shadow-md transition-shadow dark:bg-slate-800 dark:border-slate-700">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <Badge variant="secondary" className="dark:bg-slate-700 dark:text-slate-200">{skill.category}</Badge>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 dark:text-slate-400 dark:hover:bg-slate-700">
                      <MoreVertical size={16} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="dark:bg-slate-900 dark:border-slate-700">
                    <DropdownMenuItem className="dark:text-slate-200 dark:focus:bg-slate-800">
                      <Edit2 className="mr-2 h-4 w-4" />
                      <span>Edit Skill</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-red-600 focus:text-red-600 focus:bg-red-50 dark:text-red-400 dark:focus:bg-red-900/20">
                      <Trash2 className="mr-2 h-4 w-4" />
                      <span>Remove Skill</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <CardTitle className="mt-2 dark:text-slate-50">{skill.name}</CardTitle>
              <div className="mt-1">
                <Badge variant={
                  skill.proficiency === 'Advanced' ? 'default' : 
                  skill.proficiency === 'Intermediate' ? 'secondary' : 'outline'
                } className={skill.proficiency === 'Intermediate' ? 'dark:bg-slate-700 dark:text-slate-200' : skill.proficiency === 'Beginner' ? 'dark:border-slate-700 dark:text-slate-400' : ''}>
                  {skill.proficiency}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Last updated: {new Date().toLocaleDateString()}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Skeleton({ className }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-slate-200 dark:bg-slate-800 rounded ${className}`} />
  );
}

function StudentCardSkeleton() {
  return (
    <Card className="overflow-hidden dark:bg-slate-800 dark:border-slate-700">
      <CardContent className="p-0">
        <div className="flex flex-col md:flex-row">
          <div className="p-6 flex-1 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex gap-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-48" />
                </div>
              </div>
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-14 rounded-full" />
            </div>
          </div>
          <div className="p-6 bg-slate-50 dark:bg-slate-900 md:w-64 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-700 flex flex-col justify-center gap-3">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function DirectoryView({ searchQuery, setSearchQuery, students }: { searchQuery: string, setSearchQuery: (v: string) => void, students: Student[] }) {
  const [sortBy, setSortBy] = useState<'name' | 'certs' | 'workshops'>('name');
  const [filterDept, setFilterDept] = useState<string>('all');
  const [filterYear, setFilterYear] = useState<string>('all');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, [searchQuery, filterDept, filterYear, sortBy]);

  const departments = Array.from(new Set(students.map(s => s.department)));
  const years = Array.from(new Set(students.map(s => s.year)));

  const handleExportCSV = () => {
    const headers = ['Name', 'Email', 'Department', 'Year', 'Skills', 'Certifications', 'Workshops'];
    const rows = filteredStudents.map(s => [
      s.name,
      s.email,
      s.department,
      s.year,
      s.skills.map(sk => sk.name).join('; '),
      s.certifications.map(c => c.title).join('; '),
      s.workshops.map(w => w.title).join('; ')
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `student_directory_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Directory exported to CSV');
  };

  const handleAiAnalysis = async (student: Student) => {
    setIsThinking(true);
    setAiAnalysis(null);
    try {
      const prompt = `Analyze the profile of ${student.name}, a ${student.year} ${student.department} student. 
      Skills: ${student.skills.map(s => s.name).join(', ')}. 
      Certifications: ${student.certifications.map(c => c.title).join(', ')}.
      Workshops: ${student.workshops.map(w => w.title).join(', ')}.
      Provide a professional summary of their competencies and potential career paths.`;

      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const mockResponse = `${student.name} demonstrates a strong foundation in ${student.skills[0]?.name || 'their field'}. 
      With certifications like ${student.certifications[0]?.title || 'N/A'}, they show initiative in professional development. 
      Recommended career paths: ${student.department === 'Computer Science' ? 'Software Engineer, Data Scientist' : 'IT Consultant, Systems Analyst'}. 
      Key strength: ${student.skills.find(s => s.proficiency === 'Advanced')?.name || 'Versatility'}.`;
      
      setAiAnalysis(mockResponse);
    } catch (error) {
      toast.error('Failed to generate AI analysis');
    } finally {
      setIsThinking(false);
    }
  };

  const filteredStudents = students
    .filter(s => {
      return fuzzySearch(searchQuery, 
        s.name, 
        s.email, 
        s.department, 
        s.year,
        ...s.skills.map(sk => sk.name),
        ...s.certifications.map(c => c.title)
      );
    })
    .filter(s => filterDept === 'all' || s.department === filterDept)
    .filter(s => filterYear === 'all' || s.year === filterYear)
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'certs') return b.certifications.length - a.certifications.length;
      if (sortBy === 'workshops') return b.workshops.length - a.workshops.length;
      return 0;
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold tracking-tight dark:text-slate-50">Student Directory</h3>
          <p className="text-slate-500 dark:text-slate-400">Search and filter students by skills and certifications</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleExportCSV} className="dark:border-slate-700 dark:text-slate-300">
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
            <SelectTrigger className="w-[180px] dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200">
              <ArrowUpDown className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent className="dark:bg-slate-900 dark:border-slate-700">
              <SelectItem value="name">Name (A-Z)</SelectItem>
              <SelectItem value="certs">Most Certifications</SelectItem>
              <SelectItem value="workshops">Most Workshops</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Select value={filterDept} onValueChange={setFilterDept}>
          <SelectTrigger className="h-12 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent className="dark:bg-slate-900 dark:border-slate-700">
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterYear} onValueChange={setFilterYear}>
          <SelectTrigger className="h-12 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Year" />
          </SelectTrigger>
          <SelectContent className="dark:bg-slate-900 dark:border-slate-700">
            <SelectItem value="all">All Years</SelectItem>
            {years.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <StudentCardSkeleton key={i} />)
        ) : filteredStudents.length > 0 ? (
          filteredStudents.map((student) => (
            <Card key={student.id} className="hover:border-primary/50 transition-colors dark:bg-slate-800 dark:border-slate-700">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16 border border-slate-200 dark:border-slate-700">
                    <AvatarImage src={student.avatarUrl} />
                    <AvatarFallback className="dark:bg-slate-700 dark:text-slate-200">{student.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="text-xl font-bold dark:text-slate-50">{student.name}</h4>
                    <p className="text-slate-500 dark:text-slate-400">{student.department} • {student.year}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {student.skills.slice(0, 4).map(skill => (
                        <Badge key={skill.id} variant="secondary" className="text-[10px] dark:bg-slate-700 dark:text-slate-200">
                          {skill.name}
                        </Badge>
                      ))}
                      {student.skills.length > 4 && (
                        <Badge variant="outline" className="text-[10px] dark:border-slate-700 dark:text-slate-400">+{student.skills.length - 4} more</Badge>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col items-end gap-2">
                  <div className="flex gap-4 text-sm text-slate-600 dark:text-slate-400">
                    <div className="text-center">
                      <p className="font-bold text-slate-900 dark:text-slate-50">{student.certifications.length}</p>
                      <p className="text-[10px] uppercase tracking-wider">Certs</p>
                    </div>
                    <Separator orientation="vertical" className="h-8 dark:bg-slate-700" />
                    <div className="text-center">
                      <p className="font-bold text-slate-900 dark:text-slate-50">{student.workshops.length}</p>
                      <p className="text-[10px] uppercase tracking-wider">Workshops</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="dark:border-slate-700 dark:text-slate-300"
                      onClick={() => {
                        setSelectedStudent(student);
                        setIsDetailsOpen(true);
                        setAiAnalysis(null);
                      }}
                    >
                      View Details
                    </Button>
                    <Button 
                      size="sm" 
                      className="bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-700 dark:hover:bg-indigo-600"
                      onClick={() => handleAiAnalysis(student)}
                    >
                      <Sparkles className="mr-2 h-4 w-4" />
                      AI Insights
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          ))
        ) : (
          <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-lg border border-dashed border-slate-300 dark:border-slate-700">
            <p className="text-slate-500 dark:text-slate-400">No students found matching your criteria.</p>
          </div>
        )}
      </div>

      {/* Student Details Modal */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto dark:bg-slate-900 dark:border-slate-700">
          {selectedStudent && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-4 mb-4">
                  <Avatar className="h-20 w-20 border border-slate-200 dark:border-slate-700">
                    <AvatarImage src={selectedStudent.avatarUrl} />
                    <AvatarFallback className="dark:bg-slate-700 dark:text-slate-200">{selectedStudent.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <DialogTitle className="text-2xl dark:text-slate-50">{selectedStudent.name}</DialogTitle>
                    <DialogTitle className="text-lg font-normal text-slate-500 dark:text-slate-400">
                      {selectedStudent.department} • {selectedStudent.year}
                    </DialogTitle>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{selectedStudent.email}</p>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-8 py-4">
                {/* AI Analysis Section */}
                {(isThinking || aiAnalysis) && (
                  <Card className="bg-indigo-50 border-indigo-100 dark:bg-indigo-950/30 dark:border-indigo-900/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-semibold flex items-center text-indigo-900 dark:text-indigo-300">
                        <BrainCircuit className="mr-2 h-4 w-4" />
                        AI Profile Analysis
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {isThinking ? (
                        <div className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400">
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent"></div>
                          <span className="text-sm animate-pulse">Gemini is analyzing profile with high thinking mode...</span>
                        </div>
                      ) : (
                        <p className="text-sm text-indigo-800 dark:text-indigo-200 leading-relaxed italic">
                          "{aiAnalysis}"
                        </p>
                      )}
                    </CardContent>
                  </Card>
                )}

                <div>
                  <h5 className="font-bold text-lg mb-3 flex items-center gap-2 dark:text-slate-50">
                    <BookOpen size={20} className="text-primary dark:text-blue-400" />
                    Skills & Expertise
                  </h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {selectedStudent.skills.map(skill => (
                      <div key={skill.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-medium dark:text-slate-200">{skill.name}</span>
                          <Badge variant="outline" className="text-[10px] dark:border-slate-600 dark:text-slate-400">{skill.proficiency}</Badge>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{skill.category}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h5 className="font-bold text-lg mb-3 flex items-center gap-2 dark:text-slate-50">
                      <Award size={20} className="text-primary dark:text-blue-400" />
                      Certifications
                    </h5>
                    <div className="space-y-3">
                      {selectedStudent.certifications.map(cert => (
                        <div key={cert.id} className="p-3 border border-slate-100 dark:border-slate-800 rounded-lg">
                          <p className="font-medium text-sm dark:text-slate-200">{cert.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{cert.issuer} • {cert.date}</p>
                          <Badge className="mt-2 text-[10px]" variant={cert.status === 'Verified' ? 'default' : 'secondary'}>
                            {cert.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-bold text-lg mb-3 flex items-center gap-2 dark:text-slate-50">
                      <Users size={20} className="text-primary dark:text-blue-400" />
                      Workshops
                    </h5>
                    <div className="space-y-3">
                      {selectedStudent.workshops.map(workshop => (
                        <div key={workshop.id} className="p-3 border border-slate-100 dark:border-slate-800 rounded-lg">
                          <p className="font-medium text-sm dark:text-slate-200">{workshop.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{workshop.date} • {workshop.duration}</p>
                          <p className="text-xs text-slate-600 dark:text-slate-500 mt-1 line-clamp-2">{workshop.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDetailsOpen(false)} className="dark:border-slate-700 dark:text-slate-300">Close</Button>
                <Button 
                  className="bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-700 dark:hover:bg-indigo-600"
                  onClick={() => handleAiAnalysis(selectedStudent)}
                  disabled={isThinking}
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  {isThinking ? 'Analyzing...' : 'Refresh AI Insights'}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DashboardView({ student, searchQuery }: { student: Student, searchQuery: string }) {
  const stats = [
    { label: 'Total Skills', value: student.skills.length, icon: BookOpen, color: 'bg-blue-500 dark:bg-blue-600/80' },
    { label: 'Certifications', value: student.certifications.length, icon: Award, color: 'bg-purple-500 dark:bg-purple-600/80' },
    { label: 'Workshops', value: student.workshops.length, icon: Users, color: 'bg-orange-500 dark:bg-orange-600/80' },
    { label: 'Verified Items', value: [...student.certifications, ...student.workshops].filter(i => i.status === 'Verified').length, icon: CheckCircle2, color: 'bg-green-500 dark:bg-green-600/80' },
  ];

  const filteredSkills = student.skills.filter(skill => 
    skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    skill.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="dark:bg-slate-800 dark:border-slate-700">
            <CardContent className="p-3 lg:p-6 flex flex-col sm:flex-row items-center sm:items-start lg:items-center gap-2 lg:gap-4 text-center sm:text-left">
              <div className={`${stat.color} p-2 lg:p-3 rounded-lg text-white shrink-0`}>
                <stat.icon size={20} className="lg:w-6 lg:h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] lg:text-sm text-slate-500 dark:text-slate-400 truncate">{stat.label}</p>
                <p className="text-lg lg:text-2xl font-bold dark:text-slate-50">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Badges & Milestones */}
      <Card className="dark:bg-slate-800 dark:border-slate-700">
        <CardHeader className="p-4 lg:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <CardTitle className="flex items-center gap-2 dark:text-slate-50 text-base lg:text-xl">
                <Trophy className="text-amber-500 shrink-0" size={20} />
                <span className="truncate">Badges & Milestones</span>
              </CardTitle>
              <CardDescription className="dark:text-slate-400 text-xs lg:text-sm truncate">Gamified achievements</CardDescription>
            </div>
            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800 shrink-0">
              {student.badges.length} Earned
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-4 lg:p-6">
          <div className="flex overflow-x-auto lg:flex-wrap gap-6 pb-2 lg:pb-0 snap-x hide-scrollbar">
            {student.badges.length > 0 ? (
              student.badges.map((badge) => (
                <div key={badge.id} className="flex flex-col items-center text-center space-y-2 group snap-center shrink-0 w-20 lg:w-auto">
                  <div className="w-14 h-14 lg:w-16 lg:h-16 rounded-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 flex items-center justify-center text-2xl lg:text-3xl group-hover:scale-110 transition-transform cursor-help shadow-sm" title={badge.description}>
                    {badge.icon}
                  </div>
                  <span className="text-[10px] lg:text-xs font-semibold dark:text-slate-200 truncate w-full">{badge.name}</span>
                  <span className="text-[8px] lg:text-[10px] text-slate-400 dark:text-slate-500">{badge.dateEarned}</span>
                </div>
              ))
            ) : (
              <div className="w-full py-8 text-center text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                Complete certifications to earn your first badge!
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
        <Card className="lg:w-2/3 dark:bg-slate-800 dark:border-slate-700">
          <CardHeader className="p-4 lg:p-6">
            <CardTitle className="dark:text-slate-50 text-base lg:text-xl">Skill Proficiency</CardTitle>
            <CardDescription className="dark:text-slate-400 text-xs lg:text-sm">Your top skills and their levels</CardDescription>
          </CardHeader>
          <CardContent className="p-4 lg:p-6">
            <div className="space-y-4">
              {(searchQuery ? filteredSkills : student.skills).map((skill) => (
                <div key={skill.id} className="space-y-2">
                  <div className="flex justify-between text-xs lg:text-sm">
                    <span className="font-medium dark:text-slate-200">{skill.name}</span>
                    <span className="text-slate-500 dark:text-slate-400">{skill.proficiency}</span>
                  </div>
                  <div className="h-1.5 lg:h-2 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                    <div 
                      className={`h-full bg-primary transition-all duration-500 ${
                        skill.proficiency === 'Advanced' ? 'w-full' : 
                        skill.proficiency === 'Intermediate' ? 'w-2/3' : 'w-1/3'
                      }`}
                    />
                  </div>
                </div>
              ))}
              {searchQuery && filteredSkills.length === 0 && (
                <p className="text-center text-slate-500 py-4 text-sm">No matching skills found.</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:w-1/3 dark:bg-slate-800 dark:border-slate-700">
          <CardHeader className="p-4 lg:p-6">
            <CardTitle className="dark:text-slate-50 text-base lg:text-xl">Recent Activity</CardTitle>
            <CardDescription className="dark:text-slate-400 text-xs lg:text-sm">Latest updates to your profile</CardDescription>
          </CardHeader>
          <CardContent className="p-4 lg:p-6">
            <div className="space-y-6">
              {student.certifications.slice(0, 3).map((cert) => (
                <div key={cert.id} className="flex gap-3 lg:gap-4">
                  <div className="mt-1 shrink-0">
                    {cert.status === 'Verified' ? (
                      <CheckCircle2 className="text-green-500 dark:text-green-400" size={16} />
                    ) : cert.status === 'Pending' ? (
                      <Clock className="text-amber-500 dark:text-amber-400" size={16} />
                    ) : (
                      <AlertCircle className="text-red-500 dark:text-red-400" size={16} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs lg:text-sm font-medium dark:text-slate-200 truncate">{cert.title}</p>
                    <p className="text-[10px] lg:text-xs text-slate-500 dark:text-slate-400 truncate">{cert.issuer} • {cert.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function NotificationsView({ notifications, setNotifications }: { notifications: any[], setNotifications: (n: any[]) => void }) {
  const markAsRead = (id: number) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const deleteNotification = (id: number) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-2xl font-bold tracking-tight dark:text-slate-50">Notifications</h3>
          <p className="text-slate-500 dark:text-slate-400">Stay updated with your progress and endorsements</p>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => setNotifications(notifications.map(n => ({ ...n, read: true })))}
          className="dark:border-slate-700 dark:text-slate-300"
        >
          Mark all as read
        </Button>
      </div>

      <div className="grid gap-4">
        {notifications.length > 0 ? (
          notifications.map((n) => (
            <Card key={n.id} className={`dark:bg-slate-800 dark:border-slate-700 transition-all ${!n.read ? 'border-l-4 border-l-primary' : ''}`}>
              <CardContent className="p-4 lg:p-6">
                <div className="flex gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                    n.type === 'verification' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' :
                    n.type === 'reminder' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' :
                    'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400'
                  }`}>
                    {n.type === 'verification' ? <CheckCircle2 size={24} /> : 
                     n.type === 'reminder' ? <Clock size={24} /> : <Award size={24} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className={`font-semibold text-base lg:text-lg dark:text-slate-50 ${!n.read ? 'text-primary' : ''}`}>{n.title}</h4>
                        <p className="text-xs text-slate-400 mb-2">{n.time}</p>
                      </div>
                      <div className="flex gap-2">
                        {!n.read && (
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-primary" onClick={() => markAsRead(n.id)}>
                            <CheckCircle2 size={16} />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-500" onClick={() => deleteNotification(n.id)}>
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{n.description}</p>
                    {!n.read && (
                      <div className="mt-4">
                        <Button size="sm" variant="secondary" onClick={() => markAsRead(n.id)}>
                          Mark as Read
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
            <Bell className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-700 mb-4" />
            <h3 className="text-lg font-medium dark:text-slate-50">All caught up!</h3>
            <p className="text-slate-500 dark:text-slate-400">No new notifications at the moment.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function CertificationsView({ student, searchQuery }: { student: Student, searchQuery: string }) {
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isOcrProcessing, setIsOcrProcessing] = useState(false);
  const [ocrData, setOcrData] = useState<{ title: string; issuer: string; date: string } | null>(null);

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    
    setIsOcrProcessing(true);
    setOcrData(null);
    
    // Simulate OCR processing with Gemini
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    // Mock extracted data
    const mockExtracted = {
      title: "Advanced React Patterns",
      issuer: "Frontend Masters",
      date: new Date().toISOString().split('T')[0]
    };
    
    setOcrData(mockExtracted);
    setIsOcrProcessing(false);
    toast.success("OCR: Certificate data extracted successfully!");
  };

  const handleUpload = () => {
    toast.success("Certificate uploaded and sent for verification");
    setIsUploadOpen(false);
    setOcrData(null);
  };

  const filteredCerts = student.certifications.filter(cert => 
    fuzzySearch(searchQuery, cert.title, cert.issuer, cert.status)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold tracking-tight dark:text-slate-50">Certifications</h3>
          <p className="text-slate-500 dark:text-slate-400">Professional certifications and licenses</p>
        </div>
        <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto min-h-[44px]">
              <FileUp className="mr-2 h-4 w-4" />
              Upload Certificate
            </Button>
          </DialogTrigger>
          <DialogContent className="dark:bg-slate-900 dark:border-slate-700 w-[calc(100vw-32px)] sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="dark:text-slate-50">Smart Certificate Upload</DialogTitle>
              <DialogDescription className="dark:text-slate-400">Upload a file and our AI will extract the details for you.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="cert-file" className="dark:text-slate-200">Certificate File (PDF/Image)</Label>
                <div 
                  className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center hover:border-primary/50 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-all cursor-pointer group"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer.files[0];
                    if (file) handleFileUpload({ target: { files: [file] } } as any);
                  }}
                  onClick={() => document.getElementById('cert-file')?.click()}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-400 group-hover:text-primary transition-colors">
                      <UploadCloud size={24} />
                    </div>
                    <p className="text-sm font-medium dark:text-slate-200">Click or drag and drop to upload</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">PDF, PNG, JPG up to 10MB</p>
                  </div>
                  <Input 
                    id="cert-file" 
                    type="file" 
                    className="hidden" 
                    onChange={handleFileUpload}
                  />
                </div>
                {isOcrProcessing && (
                  <div className="flex items-center justify-center gap-2 text-sm text-primary dark:text-blue-400 animate-pulse">
                    <Loader2 className="animate-spin" size={16} />
                    AI is analyzing your certificate...
                  </div>
                )}
              </div>
              
              <Separator className="dark:bg-slate-800" />
              
              <div className="grid gap-2">
                <Label htmlFor="cert-title" className="dark:text-slate-200">Certificate Title</Label>
                <Input 
                  id="cert-title" 
                  placeholder="e.g. AWS Certified Cloud Practitioner" 
                  defaultValue={ocrData?.title || ''}
                  className="dark:bg-slate-950 dark:border-slate-700 dark:text-slate-200"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="issuer" className="dark:text-slate-200">Issuing Organization</Label>
                <Input 
                  id="issuer" 
                  placeholder="e.g. Amazon Web Services, Coursera" 
                  defaultValue={ocrData?.issuer || ''}
                  className="dark:bg-slate-950 dark:border-slate-700 dark:text-slate-200"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="issue-date" className="dark:text-slate-200">Issue Date</Label>
                <Input 
                  id="issue-date" 
                  type="date" 
                  defaultValue={ocrData?.date || ''}
                  className="dark:bg-slate-950 dark:border-slate-700 dark:text-slate-200"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setIsUploadOpen(false); setOcrData(null); }} className="dark:border-slate-700 dark:text-slate-300">Cancel</Button>
              <Button onClick={handleUpload} disabled={isOcrProcessing}>Upload & Submit</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        {filteredCerts.map((cert) => (
          <Card key={cert.id} className="dark:bg-slate-800 dark:border-slate-700">
            <CardContent className="p-4 lg:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 lg:w-12 lg:h-12 bg-slate-100 dark:bg-slate-900 rounded-lg flex items-center justify-center text-slate-400 dark:text-slate-500 shrink-0">
                  <Award size={20} className="lg:w-6 lg:h-6" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold dark:text-slate-50 text-sm lg:text-base truncate">{cert.title}</h4>
                  <p className="text-xs lg:text-sm text-slate-500 dark:text-slate-400 truncate">{cert.issuer} • Issued {cert.date}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 lg:gap-6 w-full sm:w-auto justify-between sm:justify-end">
                <div className="flex items-center gap-2">
                  <span className="text-xs lg:text-sm font-medium dark:text-slate-300">Status:</span>
                  <Badge variant={
                    cert.status === 'Verified' ? 'default' : 
                    cert.status === 'Pending' ? 'secondary' : 'destructive'
                  } className={`text-[10px] lg:text-xs ${cert.status === 'Pending' ? 'dark:bg-slate-700 dark:text-slate-200' : ''}`}>
                    {cert.status}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" className="dark:border-slate-700 dark:text-slate-300 h-9 lg:h-10">View Document</Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-9 w-9 lg:h-10 lg:w-10 dark:text-slate-400 dark:hover:bg-slate-700">
                        <MoreVertical size={16} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="dark:bg-slate-900 dark:border-slate-700">
                      <DropdownMenuItem className="dark:text-slate-200 dark:focus:bg-slate-800 min-h-[44px]">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        <span>Verify Link</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem className="dark:text-slate-200 dark:focus:bg-slate-800 min-h-[44px]">
                        <Download className="mr-2 h-4 w-4" />
                        <span>Download PDF</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="dark:bg-slate-800" />
                      <DropdownMenuItem className="text-red-600 focus:text-red-600 focus:bg-red-50 dark:text-red-400 dark:focus:bg-red-900/20 min-h-[44px]">
                        <Trash2 className="mr-2 h-4 w-4" />
                        <span>Delete Record</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function SkillGapAnalysisView({ student, searchQuery, roleRequirements = [] }: { student: Student, searchQuery: string, roleRequirements?: RoleRequirement[] }) {
  const [targetRole, setTargetRole] = useState<string>('');
  const [analysis, setAnalysis] = useState<{
    missingSkills: string[];
    missingCerts: string[];
    matchingSkills: string[];
    matchingCerts: string[];
  } | null>(null);

  const handleAnalyze = () => {
    const requirement = roleRequirements.find(r => r.roleName === targetRole);
    if (!requirement) return;

    const matchingSkills = requirement.requiredSkills.filter(rs => 
      student.skills.some(ss => ss.name.toLowerCase() === rs.toLowerCase())
    );
    const missingSkills = requirement.requiredSkills.filter(rs => 
      !student.skills.some(ss => ss.name.toLowerCase() === rs.toLowerCase())
    );

    const matchingCerts = requirement.requiredCerts.filter(rc => 
      student.certifications.some(sc => sc.title.toLowerCase() === rc.toLowerCase() && sc.status === 'Verified')
    );
    const missingCerts = requirement.requiredCerts.filter(rc => 
      !student.certifications.some(sc => sc.title.toLowerCase() === rc.toLowerCase() && sc.status === 'Verified')
    );

    setAnalysis({ matchingSkills, missingSkills, matchingCerts, missingCerts });
    toast.success(`Analysis complete for ${targetRole}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold tracking-tight dark:text-slate-50">Skill Gap Analysis</h3>
        <p className="text-slate-500 dark:text-slate-400">Compare your profile against industry standards for your target role</p>
      </div>

      <Card className="dark:bg-slate-800 dark:border-slate-700">
        <CardHeader>
          <CardTitle className="dark:text-slate-50">Select Target Role</CardTitle>
          <CardDescription className="dark:text-slate-400">Choose a career path to see what you're missing</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-4">
          <Select value={targetRole} onValueChange={setTargetRole}>
            <SelectTrigger className="flex-1 dark:bg-slate-950 dark:border-slate-700 dark:text-slate-200">
              <SelectValue placeholder="Select a role..." />
            </SelectTrigger>
            <SelectContent className="dark:bg-slate-900 dark:border-slate-700">
              {roleRequirements.map(r => (
                <SelectItem key={r.roleName} value={r.roleName}>{r.roleName}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleAnalyze} disabled={!targetRole}>
            Analyze Gap
          </Button>
        </CardContent>
      </Card>

      {analysis && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-green-100 bg-green-50/30 dark:bg-green-950/20 dark:border-green-900/50">
            <CardHeader>
              <CardTitle className="text-green-800 dark:text-green-400 flex items-center gap-2">
                <CheckCircle2 size={20} />
                What You Have
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-semibold mb-2 dark:text-slate-200">Matching Skills</p>
                <div className="flex flex-wrap gap-2">
                  {analysis.matchingSkills.map(s => <Badge key={s} className="bg-green-100 text-green-700 border-green-200 dark:bg-green-900/40 dark:text-green-400 dark:border-green-800">{s}</Badge>)}
                  {analysis.matchingSkills.length === 0 && <p className="text-xs text-slate-400 italic">No matching skills yet</p>}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold mb-2 dark:text-slate-200">Verified Certs</p>
                <div className="flex flex-wrap gap-2">
                  {analysis.matchingCerts.map(c => <Badge key={c} className="bg-green-100 text-green-700 border-green-200 dark:bg-green-900/40 dark:text-green-400 dark:border-green-800">{c}</Badge>)}
                  {analysis.matchingCerts.length === 0 && <p className="text-xs text-slate-400 italic">No matching certs yet</p>}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-red-100 bg-red-50/30 dark:bg-red-950/20 dark:border-red-900/50">
            <CardHeader>
              <CardTitle className="text-red-800 dark:text-red-400 flex items-center gap-2">
                <AlertCircle size={20} />
                What's Missing
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-semibold mb-2 dark:text-slate-200">Skills to Learn</p>
                <div className="flex flex-wrap gap-2">
                  {analysis.missingSkills.map(s => <Badge key={s} variant="outline" className="border-red-200 text-red-600 dark:border-red-900 dark:text-red-400">{s}</Badge>)}
                  {analysis.missingSkills.length === 0 && <p className="text-xs text-slate-400 italic">You have all required skills!</p>}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold mb-2 dark:text-slate-200">Recommended Certs</p>
                <div className="flex flex-wrap gap-2">
                  {analysis.missingCerts.map(c => <Badge key={c} variant="outline" className="border-red-200 text-red-600 dark:border-red-900 dark:text-red-400">{c}</Badge>)}
                  {analysis.missingCerts.length === 0 && <p className="text-xs text-slate-400 italic">You have all required certs!</p>}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function PortfolioView({ student, searchQuery }: { student: Student, searchQuery: string }) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExportResume = async () => {
    setIsExporting(true);
    // Simulate ATS-friendly PDF generation
    await new Promise(resolve => setTimeout(resolve, 2000));
    toast.success("ATS-Friendly Resume generated and downloaded!");
    setIsExporting(false);
  };

  const shareUrl = `https://skillbridge.edu/portfolio/${student.id}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold tracking-tight dark:text-slate-50">Public Portfolio</h3>
          <p className="text-slate-500 dark:text-slate-400">Your shareable professional profile</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button variant="outline" onClick={() => {
            navigator.clipboard.writeText(shareUrl);
            toast.success("Portfolio link copied to clipboard!");
          }} className="dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 min-h-[44px]">
            <Share2 className="mr-2 h-4 w-4" />
            Share Link
          </Button>
          <Button onClick={handleExportResume} disabled={isExporting} className="min-h-[44px]">
            {isExporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileText className="mr-2 h-4 w-4" />}
            Export Resume (PDF)
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden border-none shadow-xl dark:bg-slate-900 dark:border-slate-800">
        <div className="h-24 lg:h-32 bg-gradient-to-r from-indigo-600 to-purple-600"></div>
        <CardContent className="relative pt-0 px-4 lg:px-8 pb-8">
          <div className="flex flex-col md:flex-row gap-4 lg:gap-6 -mt-10 lg:-mt-12 items-center md:items-end mb-8 text-center md:text-left">
            <Avatar className="h-24 w-24 lg:h-32 lg:w-32 border-4 border-white dark:border-slate-900 shadow-lg">
              <AvatarImage src={student.avatarUrl} />
              <AvatarFallback className="text-2xl lg:text-3xl dark:bg-slate-800 dark:text-slate-200">{student.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 pb-2">
              <h4 className="text-2xl lg:text-3xl font-bold dark:text-slate-50">{student.name}</h4>
              <p className="text-sm lg:text-base text-slate-600 dark:text-slate-400 font-medium">{student.department} • {student.year}</p>
            </div>
            <div className="flex flex-wrap justify-center md:justify-end gap-2 pb-2">
              <Badge className="bg-green-100 text-green-700 border-green-200 dark:bg-green-900/40 dark:text-green-400 dark:border-green-800">Verified Profile</Badge>
              <Badge variant="outline" className="dark:border-slate-700 dark:text-slate-300">{student.email}</Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h5 className="text-lg font-bold mb-3 flex items-center gap-2 dark:text-slate-50">
                    <User size={20} className="text-primary" />
                    About Me
                  </h5>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                    {student.bio || "No bio provided yet."}
                  </p>
                </div>
                
                <Card className="bg-slate-50/50 dark:bg-slate-800/50 border-none shadow-none">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold flex items-center gap-2 dark:text-slate-50">
                      <BrainCircuit size={16} className="text-primary" />
                      Skill Radar
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="h-[200px] p-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={
                        student.skills.map(s => ({
                          subject: s.name,
                          A: s.proficiency === 'Advanced' ? 100 : s.proficiency === 'Intermediate' ? 70 : 40,
                          fullMark: 100,
                        }))
                      }>
                        <PolarGrid stroke="#334155" />
                        <PolarAngleAxis dataKey="subject" fontSize={10} stroke="#94a3b8" />
                        <Radar
                          name={student.name}
                          dataKey="A"
                          stroke="#6366f1"
                          fill="#6366f1"
                          fillOpacity={0.6}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              <div>
                <h5 className="text-lg font-bold mb-3 flex items-center gap-2 dark:text-slate-50">
                  <BookOpen size={20} className="text-primary" />
                  Skills & Expertise
                </h5>
                <div className="flex flex-wrap gap-2">
                  {student.skills.map(skill => (
                    <div key={skill.id} className="px-3 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-full flex items-center gap-2">
                      <span className="text-sm font-medium dark:text-slate-200">{skill.name}</span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase">{skill.proficiency}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h5 className="text-lg font-bold mb-3 flex items-center gap-2 dark:text-slate-50">
                  <Award size={20} className="text-primary" />
                  Verified Certifications
                </h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {student.certifications.filter(c => c.status === 'Verified').map(cert => (
                    <div key={cert.id} className="p-4 border border-slate-100 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800/50">
                      <p className="font-bold text-sm dark:text-slate-50">{cert.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{cert.issuer} • {cert.date}</p>
                      <Button variant="link" className="p-0 h-auto text-xs mt-2 dark:text-blue-400" onClick={() => window.open('#', '_blank')}>
                        View Certificate <ExternalLink size={10} className="ml-1" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <Card className="bg-slate-50/50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-700">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2 dark:text-slate-50">
                    <Trophy size={16} className="text-amber-500" />
                    Achievements
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {student.badges.map(badge => (
                    <div key={badge.id} className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 shadow-sm flex items-center justify-center text-xl">
                        {badge.icon}
                      </div>
                      <div>
                        <p className="text-xs font-bold dark:text-slate-50">{badge.name}</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">{badge.dateEarned}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <div>
                <h5 className="text-lg font-bold mb-3 flex items-center gap-2 dark:text-slate-50">
                  <Users size={20} className="text-primary" />
                  Workshops
                </h5>
                <div className="space-y-3">
                  {student.workshops.filter(w => w.status === 'Verified').map(workshop => (
                    <div key={workshop.id} className="pl-4 border-l-2 border-slate-200 dark:border-slate-700">
                      <p className="text-sm font-bold dark:text-slate-50">{workshop.title}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">{workshop.date} • {workshop.duration}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function AnalyticsView({ searchQuery, students }: { searchQuery: string, students: Student[] }) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const filteredStudents = students.filter(s => 
    fuzzySearch(searchQuery, s.name, s.department, s.year, ...s.skills.map(sk => sk.name))
  );

  const deptData = [
    { name: 'Computer Science', students: filteredStudents.filter(s => s.department === 'Computer Science').length },
    { name: 'Information Tech', students: filteredStudents.filter(s => s.department === 'Information Technology').length },
  ];

  const skillData = [
    { name: 'Python', count: filteredStudents.filter(s => s.skills.some(sk => sk.name === 'Python')).length },
    { name: 'React', count: filteredStudents.filter(s => s.skills.some(sk => sk.name === 'React')).length },
    { name: 'Java', count: filteredStudents.filter(s => s.skills.some(sk => sk.name === 'Java')).length },
    { name: 'Figma', count: filteredStudents.filter(s => s.skills.some(sk => sk.name === 'Figma')).length },
  ];

  const COLORS = ['#4f46e5', '#8b5cf6', '#ec4899', '#f97316'];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="dark:bg-slate-800 dark:border-slate-700">
            <CardHeader><Skeleton className="h-6 w-48 mb-2 dark:bg-slate-700" /><Skeleton className="h-4 w-32 dark:bg-slate-700" /></CardHeader>
            <CardContent className="h-[300px]"><Skeleton className="h-full w-full dark:bg-slate-700" /></CardContent>
          </Card>
          <Card className="dark:bg-slate-800 dark:border-slate-700">
            <CardHeader><Skeleton className="h-6 w-48 mb-2 dark:bg-slate-700" /><Skeleton className="h-4 w-32 dark:bg-slate-700" /></CardHeader>
            <CardContent className="h-[300px]"><Skeleton className="h-full w-full dark:bg-slate-700" /></CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold tracking-tight dark:text-slate-50">Batch Analytics</h3>
        <p className="text-slate-500 dark:text-slate-400">Visual insights into student competencies and skill distribution</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="dark:bg-slate-800 dark:border-slate-700">
          <CardHeader>
            <CardTitle className="dark:text-slate-50">Department Distribution</CardTitle>
            <CardDescription className="dark:text-slate-400">Number of students per department</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                <XAxis dataKey="name" fontSize={12} stroke="#94a3b8" />
                <YAxis fontSize={12} stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Bar dataKey="students" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="dark:bg-slate-800 dark:border-slate-700">
          <CardHeader>
            <CardTitle className="dark:text-slate-50">Top Skills in Batch</CardTitle>
            <CardDescription className="dark:text-slate-400">Most common skills among students</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={skillData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="count"
                >
                  {skillData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
              </RePieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-4">
              {skillData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                  <span className="text-xs text-slate-600 dark:text-slate-400">{entry.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="dark:bg-slate-800 dark:border-slate-700">
        <CardHeader className="p-4 lg:p-6">
          <CardTitle className="dark:text-slate-50 text-base lg:text-xl">Certification Health</CardTitle>
          <CardDescription className="dark:text-slate-400 text-xs lg:text-sm">Verified vs Pending certifications across the batch</CardDescription>
        </CardHeader>
        <CardContent className="p-4 lg:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
            <div className="p-4 lg:p-6 bg-green-50 dark:bg-green-950/20 rounded-xl border border-green-100 dark:border-green-900/50 text-center">
              <p className="text-2xl lg:text-3xl font-bold text-green-700 dark:text-green-400">
                {filteredStudents.reduce((acc, s) => acc + s.certifications.filter(c => c.status === 'Verified').length, 0)}
              </p>
              <p className="text-xs lg:text-sm text-green-600 dark:text-green-500">Verified Certs</p>
            </div>
            <div className="p-4 lg:p-6 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-900/50 text-center">
              <p className="text-2xl lg:text-3xl font-bold text-amber-700 dark:text-amber-400">
                {filteredStudents.reduce((acc, s) => acc + s.certifications.filter(c => c.status === 'Pending').length, 0)}
              </p>
              <p className="text-xs lg:text-sm text-amber-600 dark:text-amber-500">Pending Verification</p>
            </div>
            <div className="p-4 lg:p-6 bg-indigo-50 dark:bg-indigo-950/20 rounded-xl border border-indigo-100 dark:border-indigo-900/50 text-center sm:col-span-2 lg:col-span-1">
              <p className="text-2xl lg:text-3xl font-bold text-indigo-700 dark:text-indigo-400">
                {filteredStudents.length > 0 ? Math.round((filteredStudents.reduce((acc, s) => acc + s.certifications.filter(c => c.status === 'Verified').length, 0) / 
                Math.max(1, filteredStudents.reduce((acc, s) => acc + s.certifications.length, 0))) * 100) : 0}%
              </p>
              <p className="text-xs lg:text-sm text-indigo-600 dark:text-indigo-500">Verification Rate</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function WorkshopsView({ student, searchQuery }: { student: Student, searchQuery: string }) {
  const [isLogOpen, setIsLogOpen] = useState(false);

  const handleLog = () => {
    toast.success("Workshop logged and sent for verification");
    setIsLogOpen(false);
  };

  const filteredWorkshops = student.workshops.filter(workshop => 
    fuzzySearch(searchQuery, workshop.title, workshop.description, workshop.duration)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold tracking-tight dark:text-slate-50">Workshops & Seminars</h3>
          <p className="text-slate-500 dark:text-slate-400">Events and training sessions attended</p>
        </div>
        <Dialog open={isLogOpen} onOpenChange={setIsLogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto min-h-[44px]">Log Workshop</Button>
          </DialogTrigger>
          <DialogContent className="dark:bg-slate-900 dark:border-slate-700 w-[calc(100vw-32px)] sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="dark:text-slate-50">Log Workshop</DialogTitle>
              <DialogDescription className="dark:text-slate-400">Enter details of the workshop or seminar you attended.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="workshop-title" className="dark:text-slate-200">Workshop Title</Label>
                <Input id="workshop-title" placeholder="e.g. AI & Machine Learning Bootcamp" className="dark:bg-slate-950 dark:border-slate-700 dark:text-slate-200 min-h-[44px]" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="workshop-date" className="dark:text-slate-200">Date</Label>
                <Input id="workshop-date" type="date" className="dark:bg-slate-950 dark:border-slate-700 dark:text-slate-200 min-h-[44px]" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="duration" className="dark:text-slate-200">Duration</Label>
                <Input id="duration" placeholder="e.g. 3 Days, 5 Hours" className="dark:bg-slate-950 dark:border-slate-700 dark:text-slate-200 min-h-[44px]" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description" className="dark:text-slate-200">Description</Label>
                <Input id="description" placeholder="Briefly describe what you learned" className="dark:bg-slate-950 dark:border-slate-700 dark:text-slate-200 min-h-[44px]" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsLogOpen(false)} className="dark:border-slate-700 dark:text-slate-300 min-h-[44px]">Cancel</Button>
              <Button onClick={handleLog} className="min-h-[44px]">Submit for Verification</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
        {filteredWorkshops.map((workshop) => (
          <Card key={workshop.id} className="dark:bg-slate-800 dark:border-slate-700">
            <CardHeader className="p-4 lg:p-6">
              <div className="flex justify-between items-start">
                <Badge className="dark:bg-slate-700 dark:text-slate-200 text-[10px] lg:text-xs">{workshop.duration}</Badge>
                <div className="flex items-center gap-2">
                  <Badge variant={workshop.status === 'Verified' ? 'default' : 'secondary'} className={`text-[10px] lg:text-xs ${workshop.status === 'Pending' ? 'dark:bg-slate-700 dark:text-slate-200' : ''}`}>
                    {workshop.status}
                  </Badge>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 dark:text-slate-400 dark:hover:bg-slate-700">
                        <MoreVertical size={16} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="dark:bg-slate-900 dark:border-slate-700">
                      <DropdownMenuItem className="dark:text-slate-200 dark:focus:bg-slate-800 min-h-[44px]">
                        <Edit2 className="mr-2 h-4 w-4" />
                        <span>Edit Details</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem className="dark:text-slate-200 dark:focus:bg-slate-800 min-h-[44px]">
                        <FileText className="mr-2 h-4 w-4" />
                        <span>View Certificate</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="dark:bg-slate-800" />
                      <DropdownMenuItem className="text-red-600 focus:text-red-600 focus:bg-red-50 dark:text-red-400 dark:focus:bg-red-900/20 min-h-[44px]">
                        <Trash2 className="mr-2 h-4 w-4" />
                        <span>Remove Log</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <CardTitle className="mt-2 dark:text-slate-50 text-base lg:text-lg truncate">{workshop.title}</CardTitle>
              <CardDescription className="dark:text-slate-400 text-xs">{workshop.date}</CardDescription>
            </CardHeader>
            <CardContent className="p-4 lg:p-6 pt-0 lg:pt-0">
              <p className="text-xs lg:text-sm text-slate-600 dark:text-slate-300 line-clamp-3">{workshop.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
