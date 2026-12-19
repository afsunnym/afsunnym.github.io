type Language = {
	name: string;
	level: string;
};

export const languages: Language[] = [
	{ name: 'Azerbaijani', level: 'Native' },
	{ name: 'English', level: 'Advanced Professional' },
	{ name: 'Russian', level: 'Advanced' },
	{ name: 'Turkish', level: 'Advanced' },
	{ name: 'Italian', level: 'Intermediate' },
	{ name: 'German', level: 'Beginner' },
	{ name: 'Dutch', level: 'Beginner' }
];

const coreTools = ['Python', 'R', 'NetLogo'];
const gisTools = ['QGIS', 'PostGIS'];
const sqlTools = ['SQL'];
const cadTools = ['AutoCAD', 'Rhino', 'Revit', 'SketchUp', 'ArchiCAD'];
const renderTools = ['Enscape', 'Lumion', 'V-Ray'];
const graphicsTools = ['Adobe CC'];
const officeTools = ['Microsoft Office'];

export const tools = [
	...coreTools,
	...gisTools,
	...sqlTools,
	...cadTools,
	...renderTools,
	...graphicsTools,
	...officeTools
];

export const aboutTools = [...coreTools, ...sqlTools, ...gisTools, ...cadTools, ...graphicsTools];
