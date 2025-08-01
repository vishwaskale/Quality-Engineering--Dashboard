import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import config, { INTEGRATION_URLS } from "@/config";
import { PieChart, Pie, Cell } from 'recharts';

interface ProjectHealth {
  id: number;
  name: string;
  integrations: string[];
  automationPassRate?: number | string;
  codeCoverage?: number | string;
  techDebt?: number | string;
  securityVulnerabilities?: number | string;
  performance?: string;
  buildBreaker?: string;
  deploymentStatus?: string;
  deployments?: { status: string }[]; // Add deployments for wagon wheel
}

export default function Index() {
  const [projects, setProjects] = useState<ProjectHealth[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/projects')
      .then(res => res.json())
      .then(async (data) => {
        // For each project, fetch SonarQube and Jenkins data as in Dashboard
        const enriched = await Promise.all(data.map(async (project: any) => {
          // Get integration details
          const sonar = project.integrations?.find((i: any) => i.type === 'SonarQube');
          const jenkins = project.integrations?.find((i: any) => i.type === 'Jenkins');
          let sonarData: Record<string, any> = {};
          let jenkinsData: Record<string, any> = {};
          let deployments: { status: string }[] = [];
          // Fetch Jenkins data
          if (jenkins?.jenkinsJobName) {
            try {
              const res = await fetch(INTEGRATION_URLS.jenkinsJob(jenkins.jenkinsJobName));
              if (res.ok) {
                const data = await res.json();
                let builds = [];
                if (Array.isArray(data.builds)) builds = data.builds;
                else if (data.builds && typeof data.builds === 'object') builds = Object.values(data.builds);
                // Get last 5 deployments (builds)
                deployments = builds.slice(0, 5).map((b: any) => ({ status: b.result }));
                // Calculate pass rate from last 10 builds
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
                const totalPassed = trends.reduce((sum, b) => sum + (b.passed || 0), 0);
                const totalTests = trends.reduce((sum, b) => sum + (b.passed || 0) + (b.failed || 0) + (b.skipped || 0), 0);
                jenkinsData = { automationPassRate: totalTests > 0 ? ((totalPassed / totalTests) * 100).toFixed(1) : '-' };
              }
            } catch {}
          }
          return {
            id: project.id,
            name: project.name,
            integrations: project.integrations,
            automationPassRate: jenkinsData.automationPassRate ?? '-',
            codeCoverage: sonarData.coverage ?? '-',
            techDebt: sonarData.sqale_index ?? '-',
            securityVulnerabilities: sonarData.vulnerabilities ?? '-',
            performance: '-', // Add performance if available
            buildBreaker: '-', // Add build breaker if available
            deploymentStatus: '-', // Add deployment status if available
            deployments, // add deployments array for wagon wheel
          };
        }));
        setProjects(enriched);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Helper for wagon wheel colors
  const getDeploymentColor = (status: string) => {
    if (!status) return '#d1d5db'; // gray
    if (status === 'SUCCESS' || status === 'SUCCESSFUL') return '#22c55e'; // green
    if (status === 'FAILURE' || status === 'FAILED') return '#ef4444'; // red
    if (status === 'ABORTED') return '#fbbf24'; // yellow
    return '#a1a1aa'; // gray
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="container mx-auto px-6 py-16">
        <div className="text-center space-y-6 mb-16">
          <Badge variant="secondary" className="px-4 py-2 text-sm bg-gray-800 text-gray-300 border-gray-700">
            Quality Engineering Platform
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight">
            Quality Engineering
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400"> Dashboard</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Centralized monitoring and analytics for your entire quality engineering ecosystem. 
            Track performance, automation results, code quality, and project metrics in one unified platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to="/dashboard">
              <Button size="lg" className="px-8 py-4 text-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0">
                View Dashboard
              </Button>
            </Link>
            <Link to="/admin">
              <Button variant="outline" size="lg" className="px-8 py-4 text-lg border-gray-600 text-gray-300 hover:bg-gray-800 hover:text-white">
                Admin Settings
              </Button>
            </Link>
          </div>
        </div>
        {/* Project Health Table */}
        <Card className="bg-gray-900/70 backdrop-blur-sm border-gray-800 shadow-2xl mb-16">
          <CardHeader className="text-center pb-8">
            <CardTitle className="text-3xl font-bold text-white">
              Project Health Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center text-gray-400 py-8">Loading projects...</div>
            ) : projects.length === 0 ? (
              <div className="text-center text-gray-400 py-8">No projects onboarded yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm text-gray-300">
                  <thead>
                    <tr className="bg-gray-800/80">
                      <th className="px-4 py-2 text-left">Project</th>
                      <th className="px-4 py-2">Automation Pass Rate</th>
                      <th className="px-4 py-2">Code Coverage</th>
                      <th className="px-4 py-2">Tech Debt</th>
                      <th className="px-4 py-2">Security Vulns</th>
                      <th className="px-4 py-2">Performance</th>
                      <th className="px-4 py-2">Build Breaker</th>
                      <th className="px-4 py-2">Deployment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((p) => (
                      <tr key={p.id} className="border-b border-gray-800 hover:bg-gray-800/40 transition-all">
                        <td className="px-4 py-2 font-semibold text-white">{p.name}</td>
                        <td className="px-4 py-2 text-center">{p.automationPassRate}</td>
                        <td className="px-4 py-2 text-center">{p.codeCoverage}</td>
                        <td className="px-4 py-2 text-center">{p.techDebt}</td>
                        <td className="px-4 py-2 text-center">{p.securityVulnerabilities}</td>
                        <td className="px-4 py-2 text-center">{p.performance}</td>
                        <td className="px-4 py-2 text-center">{p.buildBreaker}</td>
                        <td className="px-4 py-2 text-center">
                          {p.deployments && p.deployments.length > 0 ? (
                            <PieChart width={32} height={32}>
                              <Pie
                                data={p.deployments.map((d: any, i: number) => ({ name: `Deployment ${i + 1}`, value: 1, status: d.status }))}
                                dataKey="value"
                                cx="50%"
                                cy="50%"
                                innerRadius={10}
                                outerRadius={16}
                                startAngle={90}
                                endAngle={450}
                                paddingAngle={2}
                              >
                                {p.deployments.map((d: any, i: number) => (
                                  <Cell key={i} fill={getDeploymentColor(d.status)} />
                                ))}
                              </Pie>
                            </PieChart>
                          ) : (
                            <span>-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
        {/* CTA Section */}
        <div className="text-center mt-16 space-y-4">
          <h2 className="text-3xl font-bold text-white">
            Ready to enhance your quality engineering?
          </h2>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Get comprehensive insights into your testing ecosystem and make data-driven decisions for better software quality.
          </p>
          <Link to="/dashboard">
            <Button size="lg" className="px-8 py-4 text-lg bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white">
              <CheckCircle className="mr-2 h-5 w-5" />
              Explore Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
