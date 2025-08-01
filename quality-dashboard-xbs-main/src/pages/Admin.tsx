import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export default function Admin() {
	const [tab, setTab] = useState('projects');
	const [projects, setProjects] = useState([]);
	const [dialogOpen, setDialogOpen] = useState(false);
	const [editIntegration, setEditIntegration] = useState(null);
	const [form, setForm] = useState({ name: '', type: 'Jenkins', url: '', token: '', sonarProjectKey: '', jenkinsJobName: '' });

	// Merge project onboarding and integration adding into a single dialog
	const [projectDialog, setProjectDialog] = useState(false);
	const [projectForm, setProjectForm] = useState({ id: undefined, name: '', integrations: [], sonarProjectKey: '', jenkinsJobName: '' });
	const [inlineIntegrations, setInlineIntegrations] = useState<any[]>([]);
	const [addIntegrationOpen, setAddIntegrationOpen] = useState(false);
	const [integrationForm, setIntegrationForm] = useState({ name: '', type: 'Jenkins', url: '', token: '', sonarProjectKey: '', jenkinsJobName: '' });

	// Handlers
	const openIntegrationDialog = (integration) => {
		setEditIntegration(integration);
		setForm(integration ? { ...integration } : { name: '', type: 'Jenkins', url: '', token: '' });
		setDialogOpen(true);
	};
	const closeIntegrationDialog = () => setDialogOpen(false);
	const saveIntegration = async () => {
		const integrationPayload = { ...form };
		await fetch(editIntegration ? `/api/integrations/${editIntegration.id}` : '/api/integrations', {
			method: editIntegration ? 'PUT' : 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(integrationPayload),
		});
		setDialogOpen(false);
	};
	const deleteIntegration = async (id) => {
		await fetch(`/api/integrations/${id}`, { method: 'DELETE' });
	};

	// Project onboarding
	const openProjectDialog = () => {
		setProjectForm({ id: undefined, name: '', integrations: [], sonarProjectKey: '', jenkinsJobName: '' });
		setInlineIntegrations([]);
		setProjectDialog(true);
	};
	const closeProjectDialog = () => setProjectDialog(false);
	const saveProject = async () => {
		// Defensive: ensure integrations have no id if they are new (not from DB)
		const projectPayload = {
			...projectForm,
			integrations: inlineIntegrations.map(i => {
				// Remove id if it's not a DB id (should be string or number from backend)
				if (!i.id || typeof i.id === 'number') {
					const { id, ...rest } = i;
					// Only include fields that exist in backend Integration entity
					const {
						name,
						type,
						url,
						token,
						sonarOrg,
						sonarBranch,
						sonarProjectKey,
						jenkinsJobName
					} = rest;
					// Only send backend fields
					return {
						name,
						type,
						url,
						token,
						sonarOrg,
						sonarBranch,
						sonarProjectKey,
						jenkinsJobName
					};
				}
				// For existing integrations, only send backend fields
				const {
					id,
					name,
					type,
					url,
					token,
					sonarOrg,
					sonarBranch,
					sonarProjectKey,
					jenkinsJobName
				} = i;
				return {
					id,
					name,
					type,
					url,
					token,
					sonarOrg,
					sonarBranch,
					sonarProjectKey,
					jenkinsJobName
				};
			})
		};
		try {
			if (projectForm.id) {
				await fetch(`/api/projects/${projectForm.id}`, {
					method: 'PUT',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(projectPayload),
				});
			} else {
				await fetch('/api/projects', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(projectPayload),
				});
			}
			const res = await fetch('/api/projects');
			setProjects(await res.json());
			setProjectDialog(false);
			setProjectForm({ id: undefined, name: '', integrations: [], sonarProjectKey: '', jenkinsJobName: '' });
		} catch (e) {
			alert('Failed to save project. Please check your data and try again.');
		}
	};
	const addIntegrationToProject = () => {
		setInlineIntegrations([...inlineIntegrations, { ...integrationForm, id: Date.now() }]);
		setIntegrationForm({ name: '', type: 'Jenkins', url: '', token: '', sonarProjectKey: '', jenkinsJobName: '' });
		setAddIntegrationOpen(false);
	};
	const editIntegrationInProject = (idx) => {
		const integration = inlineIntegrations[idx];
		setIntegrationForm({ ...integration });
		setEditIntegration(idx);
		setAddIntegrationOpen(true);
	};
	const updateIntegrationInProject = () => {
		const updated = [...inlineIntegrations];
		updated[editIntegration] = { ...integrationForm };
		setInlineIntegrations(updated);
		setIntegrationForm({ name: '', type: 'Jenkins', url: '', token: '', sonarProjectKey: '', jenkinsJobName: '' });
		setEditIntegration(null);
		setAddIntegrationOpen(false);
	};

	// On mount, load from backend
	useEffect(() => {
		let isMounted = true;
		const fetchProjectsAndMetrics = async () => {
			const res = await fetch('/api/projects');
			let data = await res.json();
			// Patch: surface SonarQube Project Key and Jenkins Job Name from integrations if not set at project level
			const patched = data.map((project) => {
				let sonarKey = project.sonarProjectKey;
				let jenkinsJob = project.jenkinsJobName;
				if ((!sonarKey || sonarKey === '') && project.integrations) {
					const sonar = project.integrations.find(i => i.type === 'SonarQube' && i.sonarProjectKey);
					if (sonar) sonarKey = sonar.sonarProjectKey;
				}
				if ((!jenkinsJob || jenkinsJob === '') && project.integrations) {
					const jenkins = project.integrations.find(i => i.type === 'Jenkins' && i.jenkinsJobName);
					if (jenkins) jenkinsJob = jenkins.jenkinsJobName;
				}
				return { ...project, sonarProjectKey: sonarKey, jenkinsJobName: jenkinsJob };
			});

			// Fetch metrics for each project
			const fetchMetrics = async (project) => {
				const id = project.id;
				const [automation, coverage, techDebt, security, performance, buildBreaker, deployment] = await Promise.all([
					fetch(`/api/metrics/automation-pass-rate?projectId=${id}`).then(r => r.ok ? r.json() : null).catch(() => null),
					fetch(`/api/metrics/code-coverage?projectId=${id}`).then(r => r.ok ? r.json() : null).catch(() => null),
					fetch(`/api/metrics/tech-debt?projectId=${id}`).then(r => r.ok ? r.json() : null).catch(() => null),
					fetch(`/api/metrics/security-vulnerabilities?projectId=${id}`).then(r => r.ok ? r.json() : null).catch(() => null),
					fetch(`/api/metrics/performance?projectId=${id}`).then(r => r.ok ? r.json() : null).catch(() => null),
					fetch(`/api/metrics/build-breaker-status?projectId=${id}`).then(r => r.ok ? r.json() : null).catch(() => null),
					fetch(`/api/metrics/deployment-status?projectId=${id}`).then(r => r.ok ? r.json() : null).catch(() => null),
				]);
				return {
					...project,
					automationPassRate: automation?.automationPassRate,
					codeCoverage: coverage?.codeCoverage,
					techDebt: techDebt?.techDebt,
					securityVulnerabilities: security?.securityVulnerabilities,
					performance: performance?.performance,
					buildBreaker: buildBreaker?.buildBreaker,
					deploymentStatus: deployment?.deploymentStatus
				};
			};

			const updateProjectsWithMetrics = async () => {
				const projectsWithMetrics = await Promise.all(patched.map(fetchMetrics));
				if (isMounted) setProjects(projectsWithMetrics);
			};
			updateProjectsWithMetrics();
		};
		fetchProjectsAndMetrics();
		return () => { isMounted = false; };
	}, []);

	return (
		<div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 py-10 px-2 md:px-0">
			<div className="max-w-4xl mx-auto w-full">
				<div className="flex flex-wrap items-center gap-4 mb-8">
					<h1 className="text-3xl font-bold text-white tracking-tight">Admin Settings</h1>
					<Badge variant="secondary" className="ml-2 bg-purple-900/30 border-purple-700 text-purple-200">Beta</Badge>
				</div>
				<Tabs value={tab} onValueChange={setTab} className="w-full">
					<TabsList className="mb-6 bg-gray-800/80 border border-gray-700 w-full flex flex-wrap">
						<TabsTrigger value="projects">Projects</TabsTrigger>
					</TabsList>
					<TabsContent value="projects">
						<Card className="bg-gray-900/70 border-gray-800 shadow-xl w-full">
							<CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between pb-2 gap-2">
								<CardTitle className="text-lg text-white">Projects</CardTitle>
								<Button size="sm" variant="default" onClick={openProjectDialog} className="w-full md:w-auto">
									<Plus className="w-4 h-4 mr-1" /> Onboard Project
								</Button>
							</CardHeader>
							<CardContent>
								<div className="space-y-4 w-full">
									{projects.length === 0 && (
										<div className="text-gray-400 text-center py-8">No projects onboarded yet.</div>
									)}
									{projects.map((project) => (
										<div key={project.id} className="flex flex-col md:flex-row items-start md:items-center justify-between bg-gray-800/60 rounded-lg px-2 md:px-4 py-3 border border-gray-700 hover:shadow-lg transition-all gap-2 w-full overflow-x-auto">
											<div className="min-w-0">
												<div className="font-semibold text-white break-words max-w-xs md:max-w-md">{project.name}</div>
												{/* Project Health Overview Section */}
												<div className="mt-2">
													<div className="flex flex-wrap gap-4 items-center">
														<div className="flex flex-col items-center">
															<span className="text-xs text-gray-400">Automation Pass Rate</span>
															<span className="text-green-400 font-bold text-lg">{project.automationPassRate !== undefined ? `${project.automationPassRate}%` : '-'}</span>
														</div>
														<div className="flex flex-col items-center">
															<span className="text-xs text-gray-400">Code Coverage</span>
															<span className="text-blue-400 font-bold text-lg">{project.codeCoverage !== undefined ? `${project.codeCoverage}%` : '-'}</span>
														</div>
														<div className="flex flex-col items-center">
															<span className="text-xs text-gray-400">Tech Debt</span>
															<span className="text-yellow-400 font-bold text-lg">{project.techDebt !== undefined ? project.techDebt : '-'}</span>
														</div>
														<div className="flex flex-col items-center">
															<span className="text-xs text-gray-400">Security Vulnerabilities</span>
															<span className="text-red-400 font-bold text-lg">{project.securityVulnerabilities !== undefined ? project.securityVulnerabilities : '-'}</span>
														</div>
														<div className="flex flex-col items-center">
															<span className="text-xs text-gray-400">Performance</span>
															<span className="text-purple-400 font-bold text-lg">{project.performance !== undefined ? project.performance : '-'}</span>
														</div>
														<div className="flex flex-col items-center">
															<span className="text-xs text-gray-400">Build Breaker</span>
															<span className="text-pink-400 font-bold text-lg">{project.buildBreaker !== undefined ? project.buildBreaker : '-'}</span>
														</div>
														<div className="flex flex-col items-center">
															<span className="text-xs text-gray-400">Deployment Status</span>
															<span className="text-cyan-400 font-bold text-lg">{project.deploymentStatus !== undefined ? project.deploymentStatus : '-'}</span>
														</div>
													</div>
												</div>
											</div>
											<div className="flex items-center gap-2 flex-shrink-0">
												<Button size="icon" variant="ghost" onClick={() => {
													setProjectForm({
														id: project.id,
														name: project.name,
														integrations: project.integrations,
														sonarProjectKey: project.sonarProjectKey || '',
														jenkinsJobName: project.jenkinsJobName || ''
													});
													setInlineIntegrations(project.integrations ? project.integrations.map(i => ({ ...i })) : []);
													setProjectDialog(true);
												}}>
													<Edit2 className="w-4 h-4 text-blue-400" />
												</Button>
												<Button size="icon" variant="ghost"><Trash2 className="w-4 h-4 text-red-400" /></Button>
											</div>
										</div>
									))}
								</div>
							</CardContent>
						</Card>
					</TabsContent>
				</Tabs>
			</div>
			{/* Project Dialog with inline integrations */}
			<Dialog open={projectDialog} onOpenChange={setProjectDialog}>
				<DialogContent className="bg-gray-900 border-gray-800 max-w-2xl w-full mx-auto overflow-y-auto max-h-[95vh]">
					<DialogHeader>
						<DialogTitle className="text-white">Onboard Project</DialogTitle>
					</DialogHeader>
					<div className="space-y-4 py-2">
						<div>
							<label className="block text-sm text-gray-300 mb-1">Project Name</label>
							<Input value={projectForm.name} onChange={e => setProjectForm({ ...projectForm, name: e.target.value })} placeholder="e.g. QE Dashboard" />
						</div>
						<div>
							<label className="block text-sm text-gray-300 mb-1">Integrations</label>
							<div className="space-y-2">
								{inlineIntegrations.map((i, idx) => (
									<div key={i.id} className="flex flex-col sm:flex-row sm:items-center gap-2 bg-gray-800/60 rounded px-3 py-2 w-full overflow-x-auto">
										<div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-1 min-w-0">
											<span className="text-white font-semibold break-words max-w-xs">{i.name}</span>
											<span className="text-xs text-gray-400 break-words max-w-xs">({i.type})</span>
											<span className="text-xs text-gray-400 break-words max-w-xs">{i.url}</span>
											{i.type === 'SonarQube' && <span className="text-xs text-gray-400 break-words max-w-xs">Project Key: <span className="text-white">{i.sonarProjectKey}</span></span>}
											{i.type === 'Jenkins' && <span className="text-xs text-gray-400 break-words max-w-xs">Job: <span className="text-white">{i.jenkinsJobName}</span></span>}
										</div>
										<div className="flex gap-1 flex-shrink-0">
											<Button size="icon" variant="ghost" onClick={() => editIntegrationInProject(idx)}><Edit2 className="w-4 h-4 text-blue-400" /></Button>
											<Button size="icon" variant="ghost" onClick={() => setInlineIntegrations(inlineIntegrations.filter((_, j) => j !== idx))}><Trash2 className="w-4 h-4 text-red-400" /></Button>
										</div>
									</div>
								))}
								<Button size="sm" variant="default" className="w-full sm:w-auto" onClick={() => {
									setIntegrationForm({ name: '', type: 'Jenkins', url: '', token: '', sonarProjectKey: '', jenkinsJobName: '' });
									setEditIntegration(null);
									setAddIntegrationOpen(true);
								}}>
									<Plus className="w-4 h-4 mr-1" /> Add Integration
								</Button>
							</div>
						</div>
						{addIntegrationOpen && (
							<div className="space-y-2 bg-gray-800/40 p-4 rounded">
								<div>
									<label className="block text-sm text-gray-300 mb-1">Type</label>
									<select className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-gray-200" value={integrationForm.type} onChange={e => setIntegrationForm({ ...integrationForm, type: e.target.value })}>
										<option value="Jenkins">Jenkins</option>
										<option value="SonarQube">SonarQube</option>
									</select>
								</div>
								<div>
									<label className="block text-sm text-gray-300 mb-1">Name</label>
									<Input value={integrationForm.name} onChange={e => setIntegrationForm({ ...integrationForm, name: e.target.value })} placeholder="e.g. Jenkins Main" />
								</div>
								<div>
									<label className="block text-sm text-gray-300 mb-1">URL</label>
									<Input value={integrationForm.url} onChange={e => setIntegrationForm({ ...integrationForm, url: e.target.value })} placeholder="https://..." />
								</div>
								<div>
									<label className="block text-sm text-gray-300 mb-1">Token</label>
									<Input value={integrationForm.token} onChange={e => setIntegrationForm({ ...integrationForm, token: e.target.value })} placeholder="API Token" type="password" />
								</div>
								{integrationForm.type === 'SonarQube' && (
									<div>
										<label className="block text-sm text-gray-300 mb-1">SonarQube Project Key</label>
										<Input value={integrationForm.sonarProjectKey} onChange={e => setIntegrationForm({ ...integrationForm, sonarProjectKey: e.target.value })} placeholder="e.g. my-project-key" />
									</div>
								)}
								{integrationForm.type === 'Jenkins' && (
									<div>
										<label className="block text-sm text-gray-300 mb-1">Jenkins Job Name</label>
										<Input value={integrationForm.jenkinsJobName} onChange={e => setIntegrationForm({ ...integrationForm, jenkinsJobName: e.target.value })} placeholder="e.g. my-jenkins-job" />
									</div>
								)}
								<div className="flex gap-2 mt-2">
									<Button size="sm" variant="default" onClick={editIntegration !== null ? updateIntegrationInProject : addIntegrationToProject}>
										{editIntegration !== null ? 'Update Integration' : 'Save Integration'}
									</Button>
									<Button size="sm" variant="ghost" onClick={() => { setAddIntegrationOpen(false); setEditIntegration(null); }}>
										Cancel
									</Button>
								</div>
							</div>
						)}
					</div>
					<DialogFooter>
						<Button variant="ghost" onClick={closeProjectDialog}>Cancel</Button>
						<Button variant="default" onClick={saveProject}>Onboard Project</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
