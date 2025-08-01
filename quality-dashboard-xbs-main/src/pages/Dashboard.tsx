import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Activity, FileText, Target, Zap, CheckCircle, AlertCircle, XCircle, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import config, { INTEGRATION_URLS } from "@/config";

interface Integration {
  id: number;
  name: string;
  type: string;
  url?: string;
  token?: string;
  sonarOrg?: string;
  sonarBranch?: string;
  sonarProjectKey?: string;
  jenkinsJobName?: string;
}

interface ProjectHealth {
  id: number;
  name: string;
  integrations: Integration[];
  sonarProjectKey?: string;
  jenkinsJobName?: string;
  automationPassRate?: number;
  codeCoverage?: number;
  techDebt?: number;
  securityVulnerabilities?: number;
  performance?: string;
  buildBreaker?: string;
  deploymentStatus?: string;
}

// Helper to get integration details from project.integrations
function getIntegration(integrations: Integration[], type: string) {
  return integrations.find(i => i.type === type);
}

const Dashboard = () => {
  // State for project selection
  const [projects, setProjects] = useState<ProjectHealth[]>([]);
  const [selectedProject, setSelectedProject] = useState<number | null>(null);
  const [loadingProjects, setLoadingProjects] = useState(true);

  // Fetch projects for dropdown
  useEffect(() => {
    setLoadingProjects(true);
    fetch('/api/projects')
      .then(res => res.json())
      .then((data) => {
        setProjects(data);
        setSelectedProject(data.length > 0 ? data[0].id : null);
        setLoadingProjects(false);
      })
      .catch(() => setLoadingProjects(false));
  }, []);

  // Selected project details
  const project = projects.find(p => p.id === selectedProject);

  // SonarQube data for selected project
  const [sonarData, setSonarData] = useState<any | null>(null);
  const [loadingSonar, setLoadingSonar] = useState(true);
  const [sonarError, setSonarError] = useState<string | null>(null);

  // Get integration details for selected project
  const [integrations, setIntegrations] = useState<any[]>([]);
  const sonarIntegration = project ? getIntegration(project.integrations, 'SonarQube') : null;
  const jenkinsIntegration = project ? getIntegration(project.integrations, 'Jenkins') : null;

  useEffect(() => {
    if (selectedProject && project && (project.sonarProjectKey || sonarIntegration)) {
      setLoadingSonar(true);
      const projectKey = project.sonarProjectKey;
      // Use integration URL/token if available
      // (for now, API calls go to backend, but you could use sonarIntegration.url/token for direct calls)
      fetch(INTEGRATION_URLS.sonarqubeMeasures(projectKey))
        .then(res => {
          if (!res.ok) throw new Error('Failed to fetch SonarQube data');
          return res.json();
        })
        .then(data => {
          // SonarQube returns a nested structure, extract measures
          let measures: Record<string, any> = {};
          try {
            const parsed = typeof data === 'string' ? JSON.parse(data) : data;
            if (parsed && parsed.component && Array.isArray(parsed.component.measures)) {
              parsed.component.measures.forEach((m: any) => {
                measures[m.metric] = m.value || m.periods?.[0]?.value || '-';
              });
            }
          } catch (e) {
            setSonarError('Failed to parse SonarQube response');
          }
          setSonarData({
            coverage: measures.coverage || 0,
            duplications: measures.duplicated_lines_density || 0,
            maintainabilityRating: measures.sqale_rating || '-',
            reliabilityRating: measures.reliability_rating || '-',
            securityRating: measures.security_rating || '-',
            bugs: measures.bugs || 0,
            vulnerabilities: measures.vulnerabilities || 0,
            codeSmells: measures.code_smells || 0,
            alertStatus: measures.alert_status || '-',
          });
          setSonarError(null);
        })
        .catch(e => setSonarError(e.message))
        .finally(() => setLoadingSonar(false));
    }
  }, [selectedProject, project, integrations]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'passed': return 'bg-green-500';
      case 'failed': return 'bg-red-500';
      case 'warning': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  // Jenkins data for selected project
  const [jenkinsApiData, setJenkinsApiData] = useState<any | null>(null);
  const [loadingJenkins, setLoadingJenkins] = useState(false);
  const [jenkinsError, setJenkinsError] = useState<string | null>(null);
  // Trends and latest build details
  const [jenkinsTrends, setJenkinsTrends] = useState<any[]>([]);
  const [jenkinsLatest, setJenkinsLatest] = useState<any | null>(null);

  useEffect(() => {
    if (selectedProject && project && (project.jenkinsJobName || jenkinsIntegration)) {
      setLoadingJenkins(true);
      const jobName = project.jenkinsJobName;
      // Use integration URL/token if available
      fetch(INTEGRATION_URLS.jenkinsJob(jobName))
        .then(res => {
          if (!res.ok) throw new Error('Failed to fetch Jenkins data');
          return res.json();
        })
        .then(data => {
          setJenkinsApiData(data);
          // Try to extract trends and latest build info
          let builds = [];
          if (Array.isArray(data.builds)) {
            builds = data.builds;
          } else if (data.builds && typeof data.builds === 'object') {
            builds = Object.values(data.builds);
          }
          // Parse trends: for each build, get build number, pass/fail/skipped counts, and result
          const trends = builds.slice(0, 10).reverse().map((b: any) => {
            let testResult = (b.actions || []).find((a: any) => a && (a.totalCount !== undefined || a.failCount !== undefined));
            return {
              buildNumber: b.number ?? '--',
              passed: testResult ? (testResult.totalCount - testResult.failCount - (testResult.skipCount || 0)) : 0,
              failed: testResult ? testResult.failCount : 0,
              skipped: testResult ? testResult.skipCount || 0 : 0,
              result: b.result || '',
            };
          });
          setJenkinsTrends(trends);
          // Latest build info
          let latest = data;
          if (data.lastBuild) latest = data.lastBuild;
          setJenkinsLatest(latest);
          setJenkinsError(null);
        })
        .catch(e => setJenkinsError(e.message))
        .finally(() => setLoadingJenkins(false));
    }
  }, [selectedProject, project, integrations]);

  // Mock data for different integrations (for initial render without project selection)
  const confluenceData = {
    totalPages: 1247,
    recentUpdates: 23,
    testDocuments: 89,
    requirementDocs: 156
  };

  const rallyData = {
    totalStories: 234,
    completedStories: 189,
    inProgress: 28,
    blocked: 17,
    velocity: 42
  };

  const performanceData = [
    { name: 'Login', responseTime: 240, threshold: 300 },
    { name: 'Search', responseTime: 180, threshold: 250 },
    { name: 'Checkout', responseTime: 520, threshold: 500 },
    { name: 'Dashboard', responseTime: 160, threshold: 200 },
    { name: 'Profile', responseTime: 320, threshold: 400 }
  ];

  const jenkinsData = [
    { date: '2024-06-24', passed: 245, failed: 12, skipped: 8 },
    { date: '2024-06-25', passed: 251, failed: 9, skipped: 5 },
    { date: '2024-06-26', passed: 248, failed: 15, skipped: 7 },
    { date: '2024-06-27', passed: 256, failed: 8, skipped: 6 },
    { date: '2024-06-28', passed: 259, failed: 6, skipped: 4 }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div className="text-center md:text-left">
            <h1 className="text-4xl font-bold text-slate-800">Quality Engineering Dashboard</h1>
            <p className="text-slate-600">Comprehensive view of your testing and quality metrics</p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="project-select" className="text-slate-700 font-medium">Project:</label>
            <select
              id="project-select"
              className="bg-white border border-gray-300 rounded px-3 py-2 text-slate-800"
              value={selectedProject ?? ''}
              onChange={e => setSelectedProject(Number(e.target.value))}
              disabled={loadingProjects || projects.length === 0}
            >
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <a href={config.sonarCloudUrl} target="_blank" rel="noopener noreferrer" className="block">
            <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Test Coverage</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                {loadingSonar ? (
                  <div className="text-gray-500 text-center">Loading SonarQube data...</div>
                ) : sonarError ? (
                  <div className="text-red-500 text-center">{sonarError}</div>
                ) : sonarData ? (
                  <>
                    <div className="text-2xl font-bold text-green-600">{sonarData.coverage ?? '--'}%</div>
                    <Progress value={Number(sonarData.coverage) || 0} className="mt-2" />
                  </>
                ) : (
                  <div className="text-gray-400 text-center">No SonarQube data</div>
                )}
              </CardContent>
            </Card>
          </a>

          <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sprint Velocity</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{rallyData.velocity}</div>
              <p className="text-xs text-slate-600 mt-1">Story points completed</p>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Automation Health</CardTitle>
              <Activity className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              {/* Automation health: show pass rate and color status */}
              {loadingJenkins ? (
                <div className="text-gray-500 text-center">Loading Jenkins data...</div>
              ) : jenkinsError ? (
                <div className="text-red-500 text-center">{jenkinsError}</div>
              ) : jenkinsTrends && jenkinsTrends.length > 0 ? (
                (() => {
                  // Calculate pass rate from last 10 builds
                  const totalPassed = jenkinsTrends.reduce((sum, b) => sum + (b.passed || 0), 0);
                  const totalTests = jenkinsTrends.reduce((sum, b) => sum + (b.passed || 0) + (b.failed || 0) + (b.skipped || 0), 0);
                  const passRate = totalTests > 0 ? ((totalPassed / totalTests) * 100).toFixed(1) : '--';
                  let healthColor = 'text-gray-400';
                  if (passRate !== '--') {
                    if (Number(passRate) >= 95) healthColor = 'text-green-500';
                    else if (Number(passRate) >= 80) healthColor = 'text-yellow-500';
                    else healthColor = 'text-red-500';
                  }
                  return (
                    <>
                      <div className={`text-2xl font-bold ${healthColor}`}>{passRate}%</div>
                      <div className="text-sm text-slate-600">Pass Rate (last 10 builds)</div>
                    </>
                  );
                })()
              ) : (
                <div className="text-gray-400 text-center">No Jenkins data</div>
              )}
            </CardContent>
          </Card>

          <a href={config.sonarCloudUrl} target="_blank" rel="noopener noreferrer" className="block">
            <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Critical Issues</CardTitle>
                <AlertCircle className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                {loadingSonar ? (
                  <div className="text-gray-500 text-center">Loading SonarQube data...</div>
                ) : sonarError ? (
                  <div className="text-red-500 text-center">{sonarError}</div>
                ) : sonarData ? (
                  <>
                    <div className="text-2xl font-bold text-red-600">{sonarData.vulnerabilities ?? '--'}</div>
                    <p className="text-xs text-slate-600 mt-1">Security vulnerabilities</p>
                  </>
                ) : (
                  <div className="text-gray-400 text-center">No SonarQube data</div>
                )}
              </CardContent>
            </Card>
          </a>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 bg-white shadow-sm">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="confluence">Confluence</TabsTrigger>
            <TabsTrigger value="rally">Rally</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="jenkins">Jenkins</TabsTrigger>
            <TabsTrigger value="sonar">SonarQube</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Test Execution Trends from Jenkins */}
              <Card className="bg-white shadow-lg">
                <CardHeader>
                  <CardTitle>Test Execution Trends</CardTitle>
                  <CardDescription>Build/test results from Jenkins (last 10 builds)</CardDescription>
                </CardHeader>
                <CardContent>
                  {loadingJenkins ? (
                    <div className="text-gray-500 text-center">Loading Jenkins data...</div>
                  ) : jenkinsError ? (
                    <div className="text-red-500 text-center">{jenkinsError}</div>
                  ) : jenkinsTrends && jenkinsTrends.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={jenkinsTrends}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="buildNumber" label={{ value: 'Build', position: 'insideBottom', offset: -5 }} />
                        <YAxis allowDecimals={false} />
                        <Tooltip labelFormatter={label => `Build #${label}`} />
                        <Line type="monotone" dataKey="passed" stroke="#22c55e" strokeWidth={2} name="Passed" dot={{ stroke: '#22c55e', strokeWidth: 2, fill: '#22c55e' }} />
                        <Line type="monotone" dataKey="failed" stroke="#ef4444" strokeWidth={2} name="Failed" dot={{ stroke: '#ef4444', strokeWidth: 2, fill: '#ef4444' }} />
                        <Line type="monotone" dataKey="skipped" stroke="#fbbf24" strokeWidth={2} name="Skipped" dot={{ stroke: '#fbbf24', strokeWidth: 2, fill: '#fbbf24' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="text-gray-400 text-center">No Jenkins trend data</div>
                  )}
                </CardContent>
              </Card>

              {/* Test Distribution Pie from Jenkins */}
              <Card className="bg-white shadow-lg">
                <CardHeader>
                  <CardTitle>Test Distribution</CardTitle>
                  <CardDescription>Breakdown by test result (last 10 builds)</CardDescription>
                </CardHeader>
                <CardContent>
                  {loadingJenkins ? (
                    <div className="text-gray-500 text-center">Loading Jenkins data...</div>
                  ) : jenkinsError ? (
                    <div className="text-red-500 text-center">{jenkinsError}</div>
                  ) : jenkinsTrends && jenkinsTrends.length > 0 ? (
                    (() => {
                      // Aggregate totals for pie
                      const totalPassed = jenkinsTrends.reduce((sum, b) => sum + (b.passed || 0), 0);
                      const totalFailed = jenkinsTrends.reduce((sum, b) => sum + (b.failed || 0), 0);
                      const totalSkipped = jenkinsTrends.reduce((sum, b) => sum + (b.skipped || 0), 0);
                      const pieData = [
                        { name: 'Passed', value: totalPassed, color: '#22c55e' },
                        { name: 'Failed', value: totalFailed, color: '#ef4444' },
                        { name: 'Skipped', value: totalSkipped, color: '#fbbf24' },
                      ].filter(d => d.value > 0);
                      return (
                        <ResponsiveContainer width="100%" height={300}>
                          <PieChart>
                            <Pie
                              data={pieData}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                              outerRadius={80}
                              dataKey="value"
                            >
                              {pieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                      );
                    })()
                  ) : (
                    <div className="text-gray-400 text-center">No Jenkins distribution data</div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="confluence" className="space-y-6">
            <Card className="bg-white shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Confluence Integration
                </CardTitle>
                <CardDescription>Documentation and knowledge base metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{confluenceData.totalPages}</div>
                    <div className="text-sm text-slate-600">Total Pages</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{confluenceData.recentUpdates}</div>
                    <div className="text-sm text-slate-600">Recent Updates</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">{confluenceData.testDocuments}</div>
                    <div className="text-sm text-slate-600">Test Documents</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">{confluenceData.requirementDocs}</div>
                    <div className="text-sm text-slate-600">Requirements</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rally" className="space-y-6">
            <Card className="bg-white shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Rally Integration
                </CardTitle>
                <CardDescription>Agile project management and story tracking</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{rallyData.completedStories}</div>
                      <div className="text-sm text-slate-600">Completed</div>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">{rallyData.inProgress}</div>
                      <div className="text-sm text-slate-600">In Progress</div>
                    </div>
                    <div className="text-center p-4 bg-red-50 rounded-lg">
                      <div className="text-2xl font-bold text-red-600">{rallyData.blocked}</div>
                      <div className="text-sm text-slate-600">Blocked</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">{rallyData.velocity}</div>
                      <div className="text-sm text-slate-600">Velocity</div>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Sprint Progress</span>
                      <span className="text-sm text-slate-600">{Math.round((rallyData.completedStories / rallyData.totalStories) * 100)}%</span>
                    </div>
                    <Progress value={(rallyData.completedStories / rallyData.totalStories) * 100} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <Card className="bg-white shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Performance Results
                </CardTitle>
                <CardDescription>Response time metrics and thresholds</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis label={{ value: 'Response Time (ms)', angle: -90, position: 'insideLeft' }} />
                    <Tooltip />
                    <Bar dataKey="responseTime" fill="#3b82f6" />
                    <Bar dataKey="threshold" fill="#ef4444" fillOpacity={0.3} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="jenkins" className="space-y-6">
            <Card className="bg-white shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Jenkins Automation Results
                </CardTitle>
                <CardDescription>CI/CD pipeline and test execution metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {loadingJenkins ? (
                    <div className="text-center text-gray-500">Loading Jenkins data...</div>
                  ) : jenkinsError ? (
                    <div className="text-center text-red-500">{jenkinsError}</div>
                  ) : jenkinsLatest ? (
                    <>
                      {/* Latest build summary */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="text-center p-4 bg-green-50 rounded-lg">
                          <div className="text-xl font-bold text-green-600">{jenkinsLatest.result ?? '--'}</div>
                          <div className="text-sm text-slate-600">Build Result</div>
                        </div>
                        <div className="text-center p-4 bg-blue-50 rounded-lg">
                          <div className="text-xl font-bold text-blue-600">{jenkinsLatest.number ?? '--'}</div>
                          <div className="text-sm text-slate-600">Build Number</div>
                        </div>
                        <div className="text-center p-4 bg-yellow-50 rounded-lg">
                          <div className="text-xl font-bold text-yellow-600">{jenkinsLatest.duration ? (jenkinsLatest.duration / 1000).toFixed(1) : '--'}s</div>
                          <div className="text-sm text-slate-600">Duration</div>
                        </div>
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                          {jenkinsLatest.url ? (
                            <a href={jenkinsLatest.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline text-sm">View in Jenkins</a>
                          ) : (
                            <span className="text-slate-400 text-sm">No link</span>
                          )}
                        </div>
                      </div>
                      {/* Pass/Fail/Skipped for latest build */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        {(() => {
                          // Try to find test result action
                          const testResult = (jenkinsLatest.actions || []).find((a: any) => a && (a.totalCount !== undefined || a.failCount !== undefined));
                          const passed = testResult ? (testResult.totalCount - testResult.failCount - (testResult.skipCount || 0)) : '--';
                          const failed = testResult ? testResult.failCount : '--';
                          const skipped = testResult ? testResult.skipCount || 0 : '--';
                          return (
                            <>
                              <div className="text-center p-4 bg-green-100 rounded-lg">
                                <div className="text-2xl font-bold text-green-700">{passed}</div>
                                <div className="text-sm text-slate-600">Passed</div>
                              </div>
                              <div className="text-center p-4 bg-red-100 rounded-lg">
                                <div className="text-2xl font-bold text-red-700">{failed}</div>
                                <div className="text-sm text-slate-600">Failed</div>
                              </div>
                              <div className="text-center p-4 bg-yellow-100 rounded-lg">
                                <div className="text-2xl font-bold text-yellow-700">{skipped}</div>
                                <div className="text-sm text-slate-600">Skipped</div>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                      {/* Trends chart */}
                      <div className="mt-8">
                        <h3 className="text-lg font-semibold mb-2">Test Execution Trends (last 10 builds)</h3>
                        {jenkinsTrends && jenkinsTrends.length > 0 ? (
                          <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={jenkinsTrends}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="buildNumber" label={{ value: 'Build Number', position: 'insideBottom', offset: -5 }} />
                              <YAxis allowDecimals={false} />
                              <Tooltip 
                                labelFormatter={(label: any) => `Build #${label}`} 
                                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: 8 }}
                              />
                              <Line type="monotone" dataKey="passed" stroke="#22c55e" strokeWidth={2} name="Passed" dot={{ stroke: '#22c55e', strokeWidth: 2, fill: '#22c55e' }} />
                              <Line type="monotone" dataKey="failed" stroke="#ef4444" strokeWidth={2} name="Failed" dot={{ stroke: '#ef4444', strokeWidth: 2, fill: '#ef4444' }} />
                            </LineChart>
                          </ResponsiveContainer>
                        ) : (
                          <div className="text-center text-gray-400">No trend data available</div>
                        )}
                      </div>
                      <div className="mt-4 text-xs text-gray-400">Full Jenkins JSON available in browser dev tools</div>
                    </>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sonar" className="space-y-6">
            <Card className="bg-white shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <XCircle className="h-5 w-5" />
                  SonarQube Quality Metrics
                </CardTitle>
                <CardDescription>
                  Code quality, coverage, and maintainability
                  <a href={config.sonarCloudUrl} target="_blank" rel="noopener noreferrer" className="ml-2 text-blue-600 underline text-sm">View in SonarQube</a>
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loadingSonar ? (
                  <div className="text-gray-500 text-center">Loading SonarQube data...</div>
                ) : sonarError ? (
                  <div className="text-red-500 text-center">{sonarError}</div>
                ) : sonarData ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <a href={config.sonarCloudUrl + "&metric=coverage"} target="_blank" rel="noopener noreferrer" className="block">
                      <div className="text-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition">
                        <div className="text-xl font-bold text-green-600">{sonarData.coverage ?? '--'}%</div>
                        <div className="text-sm text-slate-600">Coverage</div>
                      </div>
                    </a>
                    <a href={config.sonarCloudUrl + "&metric=sqale_rating"} target="_blank" rel="noopener noreferrer" className="block">
                      <div className="text-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition">
                        <div className="text-xl font-bold text-blue-600">{sonarData.maintainabilityRating ?? '--'}</div>
                        <div className="text-sm text-slate-600">Maintainability</div>
                      </div>
                    </a>
                    <a href={config.sonarCloudUrl + "&metric=reliability_rating"} target="_blank" rel="noopener noreferrer" className="block">
                      <div className="text-center p-4 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition">
                        <div className="text-xl font-bold text-yellow-600">{sonarData.reliabilityRating ?? '--'}</div>
                        <div className="text-sm text-slate-600">Reliability</div>
                      </div>
                    </a>
                    <a href={config.sonarCloudUrl + "&metric=security_rating"} target="_blank" rel="noopener noreferrer" className="block">
                      <div className="text-center p-4 bg-red-50 rounded-lg hover:bg-red-100 transition">
                        <div className="text-xl font-bold text-red-600">{sonarData.securityRating ?? '--'}</div>
                        <div className="text-sm text-slate-600">Security</div>
                      </div>
                    </a>
                    <a href={config.sonarCloudUrl + "&metric=bugs"} target="_blank" rel="noopener noreferrer" className="block">
                      <div className="text-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition">
                        <div className="text-xl font-bold text-purple-600">{sonarData.bugs ?? '--'}</div>
                        <div className="text-sm text-slate-600">Bugs</div>
                      </div>
                    </a>
                    <a href={config.sonarCloudUrl + "&metric=vulnerabilities"} target="_blank" rel="noopener noreferrer" className="block">
                      <div className="text-center p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition">
                        <div className="text-xl font-bold text-orange-600">{sonarData.vulnerabilities ?? '--'}</div>
                        <div className="text-sm text-slate-600">Vulnerabilities</div>
                      </div>
                    </a>
                    <a href={config.sonarCloudUrl + "&metric=code_smells"} target="_blank" rel="noopener noreferrer" className="block">
                      <div className="text-center p-4 bg-pink-50 rounded-lg hover:bg-pink-100 transition">
                        <div className="text-xl font-bold text-pink-600">{sonarData.codeSmells ?? '--'}</div>
                        <div className="text-sm text-slate-600">Code Smells</div>
                      </div>
                    </a>
                    <a href={config.sonarCloudUrl + "&metric=duplicated_lines_density"} target="_blank" rel="noopener noreferrer" className="block">
                      <div className="text-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                        <div className="text-xl font-bold text-gray-600">{sonarData.duplications ?? '--'}%</div>
                        <div className="text-sm text-slate-600">Duplications</div>
                      </div>
                    </a>
                  </div>
                ) : (
                  <div className="text-gray-400 text-center">No SonarQube data</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Dashboard;
