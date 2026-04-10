import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { TrendingUp, Clock, CheckCircle2, AlertCircle, Download, Calendar } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { useAppContext } from '../AppContext';
import { useMemo } from 'react';

export const Reports = () => {
  const { tasks, dashboardStats, currentUser, projects } = useAppContext();

  // Dynamic Productivity Data from live API stats
  const productivityData = useMemo(() => {
    return dashboardStats.map(stat => ({
      name: stat.label,
      focus: Number((stat.minutes / 60).toFixed(1)),
      tasks: tasks.filter(t => t.status === 'done').length // This is a simple mock, real trend would need daily completion history
    }));
  }, [dashboardStats, tasks]);

  // Dynamic Task Distribution based on current tasks
  const taskDistribution = useMemo(() => {
    const statuses = ['todo', 'in-progress', 'review', 'done'];
    const counts = statuses.map(status => ({
      name: status.replace('-', ' ').toUpperCase(),
      value: tasks.filter(t => t.status === status).length,
      color: status === 'todo' ? '#FF8042' : 
             status === 'in-progress' ? '#0088FE' : 
             status === 'review' ? '#FFBB28' : '#00C49F'
    }));
    
    const total = tasks.length || 1;
    return counts.map(c => ({
      ...c,
      percent: Math.round((c.value / total) * 100)
    }));
  }, [tasks]);

  const metrics = useMemo(() => {
    const completed = tasks.filter(t => t.status === 'done').length;
    const total = tasks.length || 1;
    const score = Math.round((completed / total) * 100);
    
    // Calculate avg focus time from dashboardStats (last 7 days)
    const totalMins = dashboardStats.reduce((acc, s) => acc + s.minutes, 0);
    const avgFocus = (totalMins / 60 / 7).toFixed(1);

    return {
      productivityScore: `${score}%`,
      avgFocus: `${avgFocus}h`,
      completedTasks: completed,
      bottlenecks: tasks.filter(t => t.priority === 'urgent' && t.status !== 'done').length
    };
  }, [tasks, dashboardStats]);

  // Dynamic Project Performance
  const projectPerformance = useMemo(() => {
    return projects.map(project => {
      const projectTasks = tasks.filter(t => t.projectId === project.id);
      const completed = projectTasks.filter(t => t.status === 'done').length;
      const total = projectTasks.length || 1;
      const efficiency = Math.round((completed / total) * 100);
      
      // Sum tracked time for this project's tasks
      let totalMins = 0;
      projectTasks.forEach(t => {
        t.timeLogs?.forEach(log => {
          const parts = log.duration.toLowerCase().split(' ');
          parts.forEach(part => {
            if (part.endsWith('h')) totalMins += parseInt(part) * 60;
            else if (part.endsWith('m')) totalMins += parseInt(part);
          });
        });
      });

      return {
        id: project.id,
        name: project.name,
        status: completed === total && total > 0 ? 'Completed' : 'Active',
        efficiency: `${efficiency}%`,
        time: `${Math.floor(totalMins / 60)}h ${totalMins % 60}m`,
        trend: efficiency > 50 ? 'up' : 'down'
      };
    });
  }, [projects, tasks]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-on-surface">Execution Analytics</h1>
          <p className="text-on-surface-variant font-medium">Real-time breakdown of project velocities and deep work patterns.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Rolling 7 Days
          </Button>
          <Button className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export Audit
          </Button>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <TrendingUp className="h-6 w-6" />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-outline">Productivity Score</p>
          </div>
          <p className="text-3xl font-bold text-on-surface">{metrics.productivityScore}</p>
          <p className="text-xs text-on-surface-variant font-medium mt-1">Completion/Total Ratio</p>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
              <Clock className="h-6 w-6" />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-outline">Avg. Daily Focus</p>
          </div>
          <p className="text-3xl font-bold text-on-surface">{metrics.avgFocus}</p>
          <p className="text-xs text-on-surface-variant font-medium mt-1">Based on rolling 7d</p>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-outline">Tasks Finalized</p>
          </div>
          <p className="text-3xl font-bold text-on-surface">{metrics.completedTasks}</p>
          <p className="text-xs text-emerald-500 font-bold mt-1">Live status count</p>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-error/10 flex items-center justify-center text-error">
              <AlertCircle className="h-6 w-6" />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-outline">Risk Bottlenecks</p>
          </div>
          <p className="text-3xl font-bold text-on-surface">{metrics.bottlenecks.toString().padStart(2, '0')}</p>
          <p className="text-xs text-error font-bold mt-1">Urgent & Unfinished</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Productivity Area Chart */}
        <Card variant="low" className="lg:col-span-2 p-8">
          <h3 className="font-bold text-lg text-on-surface mb-8">Focus Hour Velocity</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <AreaChart data={productivityData}>
                <defs>
                  <linearGradient id="colorFocus" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(var(--outline-variant), 0.1)" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: 'var(--outline)' }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: 'var(--outline)' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--surface-container-high)', 
                    borderRadius: '12px', 
                    border: '1px solid rgba(var(--outline-variant), 0.1)',
                    color: 'var(--on-surface)'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="focus" 
                  stroke="var(--primary)" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorFocus)" 
                  name="Focus Hours"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Task Distribution Pie Chart */}
        <Card className="p-8 flex flex-col">
          <h3 className="font-bold text-lg text-on-surface mb-8">Workload Distribution</h3>
          <div className="h-[240px] w-full mb-8">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <PieChart>
                <Pie
                  data={taskDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {taskDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 flex-1 overflow-y-auto pr-2 scrollbar-none">
            {taskDistribution.map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">{item.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium text-outline">{item.value} tasks</span>
                  <span className="text-sm font-bold text-on-surface">{item.percent}%</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Project Table */}
      <Card className="p-8">
        <h3 className="font-bold text-lg text-on-surface mb-8">Live Project Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-outline-variant/10">
                <th className="text-left py-4 text-[10px] font-bold uppercase tracking-widest text-outline">Project Name</th>
                <th className="text-left py-4 text-[10px] font-bold uppercase tracking-widest text-outline">Status</th>
                <th className="text-left py-4 text-[10px] font-bold uppercase tracking-widest text-outline">Velocity Score</th>
                <th className="text-left py-4 text-[10px] font-bold uppercase tracking-widest text-outline">Time Tracked</th>
                <th className="text-right py-4 text-[10px] font-bold uppercase tracking-widest text-outline">Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/5">
              {projectPerformance.length > 0 ? projectPerformance.map((row, i) => (
                <tr key={i} className="group hover:bg-surface-container-low/30 transition-colors">
                  <td className="py-4 font-bold text-on-surface text-sm">{row.name}</td>
                  <td className="py-4">
                    <Badge variant={row.status === 'Completed' ? 'success' : 'primary'}>{row.status}</Badge>
                  </td>
                  <td className="py-4 font-bold text-on-surface text-sm">{row.efficiency}</td>
                  <td className="py-4 text-on-surface-variant text-sm font-medium">{row.time}</td>
                  <td className="py-4 text-right">
                    <span className={row.trend === 'up' ? 'text-emerald-500' : 'text-error'}>
                      {row.trend === 'up' ? '▲ Healthy' : '▼ Lagging'}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center opacity-30 font-bold uppercase tracking-widest text-xs">
                    No active performance data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
