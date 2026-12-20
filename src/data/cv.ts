export interface Entry {
	title: string;
	place?: string;
	period?: string;
	details?: string[];
	url?: string;
	courses?: Entry[];
}

export interface SkillGroup {
	name: string;
	items: string[];
}

interface Cv {
	name: string;
	role: string;
	about: string[];
	education: Entry[];
	certifications: Entry[];
	experience: Entry[];
	skills: SkillGroup[];
	links: { label: string; text: string; url: string }[];
}

export const cv: Cv = {
	name: 'Kenneth Guerra',
	role: 'Systems engineer with an emphasis on information security.',
	about: [
		'I am Kenneth Guerra, a systems engineer with a specialization in cybersecurity, focused on security analysis and pentesting. What drives me is finding better ways to protect the security and privacy of people and companies.',
		'I bring an analytical, data-driven approach to problem solving. I dig into the details, look for patterns and anomalies, and turn findings into clear action plans.',
		"I am committed to continuous learning and always keep up with new tools, techniques and threats in this constantly changing field. I am looking to join a cybersecurity team where my technical skills, curiosity and communication can help strengthen its clients' defenses.",
	],
	education: [
		{
			title: 'Systems Engineering',
			place: 'Universidad del Istmo',
			details: ['Emphasis on information security'],
		},
	],
	certifications: [
		{
			title: 'Google Cybersecurity Certificate',
			place: 'Google, Coursera',
			period: 'In progress',
			courses: [
				{
					title: 'Foundations of Cybersecurity',
					period: 'Completed December 2026',
					url: 'https://www.coursera.org/account/accomplishments/verify/BOG364H8PAO6',
				},
				{
					title: 'Play It Safe: Manage Security Risks',
					period: 'Completed December 2026',
					url: 'https://www.coursera.org/account/accomplishments/verify/3ZNL2HQ15ZJI',
				},
			],
		},
	],
	experience: [],
	skills: [],
	links: [
		{ label: 'github', text: 'github.com/kenliecer', url: 'https://github.com/kenliecer' },
		{ label: 'website', text: 'kenliecer.com', url: 'https://kenliecer.com' },
	],
};
