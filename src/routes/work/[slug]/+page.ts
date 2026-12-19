import { error } from '@sveltejs/kit';
import { findProject, projects } from '#lib/data/projects.js';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => projects.map((project) => ({ slug: project.slug }));

export const load: PageLoad = ({ params }) => {
	const project = findProject(params.slug);
	if (!project) {
		error(404, 'Project not found');
	}
	return { project };
};
