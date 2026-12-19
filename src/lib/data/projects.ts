import type { Picture } from '@sveltejs/enhanced-img';
import { staticAsset } from '#lib/paths.js';

import fifteenMinCity from '#lib/assets/images/15-min-city.jpg?enhanced';
import amirjan from '#lib/assets/images/amirjan.jpg?enhanced';
import azikh from '#lib/assets/images/azikh.jpg?enhanced';
import diriyah from '#lib/assets/images/diriyah.jpg?enhanced';
import ministry from '#lib/assets/images/ministry.jpg?enhanced';
import shusha from '#lib/assets/images/shusha.jpg?enhanced';
import spma from '#lib/assets/images/spma.jpg?enhanced';
import upon from '#lib/assets/images/upon.jpg?enhanced';
import zagulba from '#lib/assets/images/zagulba.jpg?enhanced';

const spmaRepo = 'https://github.com/afsunnym/ucl-mres-thesis';
const spmaDocs = `${spmaRepo}/blob/main/Final%20Dissertation/`;

export type ProjectGroup = 'Architecture' | 'Urban design' | 'Spatial data science';
type GallerySheet = { src: string; alt: string; page: number };
type SheetSpec = { file: string; alt: string; page: number };
type ProjectFigure = { src: string; alt: string };
type FigureSpec = { file: string; alt: string };
type ProjectModel = { src: string; protocol: string; title: string };
type ProjectLink = { label: string; href: string };

type Project = {
	slug: string;
	title: string;
	description: string;
	categories: string[];
	group: ProjectGroup;
	year: number;
	location: string | null;
	context: string | null;
	contextLabel?: string;
	role: string | null;
	outcome: string | null;
	tutor?: string | null;
	team: string[];
	pdfPage: number | null;
	overview: string;
	cover: Picture;
	design: GallerySheet[];
	technical: GallerySheet[];
	figures?: ProjectFigure[];
	links?: ProjectLink[];
	model?: ProjectModel;
};

type ProjectSpec = Omit<Project, 'design' | 'technical' | 'figures' | 'model'> & {
	design: SheetSpec[];
	technical: SheetSpec[];
	figures?: FigureSpec[];
	model?: ProjectModel;
};

function sheet(page: number, label: string): SheetSpec {
	return {
		file: `page-${String(page).padStart(2, '0')}.jpg`,
		alt: label,
		page
	};
}

function figure(name: string, alt: string): FigureSpec {
	return { file: `img/${name}`, alt };
}

const projectSpecs: ProjectSpec[] = [
	{
		slug: 'upon-music-center',
		title: 'UPON Music Center',
		description: 'Island site concept for a music centre on a flooded plain, Piacenza.',
		categories: ['Architecture'],
		group: 'Architecture',
		year: 2017,
		location: 'Piacenza, Italy',
		context: 'Design studio, Politecnico di Milano',
		contextLabel: 'Context',
		role: null,
		outcome: null,
		tutor: 'Arriola Madorell Andreu',
		team: ['Letizia Mozzi', 'Dongqi Zhao'],
		pdfPage: 4,
		overview:
			'Island-site concept for a music centre on a flood-prone plain in Piacenza: an elevated transparent cube broken by voids that preserve existing vegetation, with pavilions, squares and slow-mobility access via the existing bridge. Studio project at Politecnico di Milano (2017).',
		cover: upon,
		design: [
			sheet(5, 'Bridge and river render'),
			sheet(
				6,
				'Masterplan, conceptual, vegetation, water-level, texture and morphology studies with site section and elevations'
			),
			sheet(7, 'Building render with circulation diagrams and floor axonometrics')
		],
		technical: [
			sheet(
				8,
				'Ground, first and second floor plans, facade fragment, section detail and room schedule'
			),
			sheet(9, 'Sections, facade elevation and interior views')
		]
	},
	{
		slug: 'ministry-of-taxes',
		title: 'Ministry of Taxes — Podium Fit-out',
		description:
			'Detailed fit-out drawings for the first four floors of a new management building, Baku.',
		categories: ['Architecture'],
		group: 'Architecture',
		year: 2020,
		location: 'Baku, Azerbaijan',
		context: 'Studio-PA',
		role: 'Detailed design & shop drawings',
		outcome: null,
		team: ['Abbas Pashmineh'],
		pdfPage: 10,
		overview:
			'Fit-out package for the first four floors of the new Ministry of Taxes management building in Baku — lobby, public and VIP entrances, multi-purpose room and upper floors. Role: construction and shop drawings, specifications and detailed-design information, and review of subcontractor submittals and shop drawings.',
		cover: ministry,
		design: [sheet(11, 'Section-perspective cutaway render of the podium floors')],
		technical: [
			sheet(12, 'Lobby internal elevation and dimensioned auditorium plan with material callouts'),
			sheet(13, 'Three dimensioned meeting-room internal elevations with material callouts')
		]
	},
	{
		slug: 'shusha-hotel-complex',
		title: 'Shusha Hotel Complex',
		description: 'Competition-winning concept and detailed design for a hotel complex in Shusha.',
		categories: ['Architecture'],
		group: 'Architecture',
		year: 2021,
		location: 'Shusha, Azerbaijan',
		context: "Foglie D'Alloro",
		role: 'Lead architect — concept and architectural design development',
		outcome: 'Competition winner; operating since 2023',
		team: ['Nigar Ibrahimzade'],
		pdfPage: 14,
		overview:
			'Competition-winning concept and architectural design development for a 120-key hotel-conference complex of about 2 ha in Shusha. The scheme draws on local building culture — oak balconies, Shusha stone bas-reliefs and cladding, three courtyards (main inner, spa and restaurant) — informed by mobility, urban-tissue and caravanserai analysis; it won the competition and has operated since 2023.',
		cover: shusha,
		design: [
			sheet(14, 'Oak and stone material study, traditional balcony references and facade renders'),
			sheet(15, 'Three courtyard renders: main inner, spa and restaurant'),
			sheet(17, 'Full-bleed facade render'),
			sheet(18, 'Mobility and urban-tissue analysis diagrams with caravanserai concept diagram'),
			sheet(19, 'Shusha stone and bas-relief study, main facade and entrance massing diagram')
		],
		technical: [
			sheet(20, 'Site plan and ground floor plan'),
			sheet(21, 'First, mezzanine, second and third floor plans'),
			sheet(22, 'Roof floor plan and south, east, north and west elevations'),
			sheet(23, 'Sections 1-1, 4-4, 2-2 and 3-3')
		]
	},
	{
		slug: 'zagulba-resort',
		title: 'Zagulba Resort',
		description: 'Competition-winning resort masterplan on the site of a former Soviet sanatorium.',
		categories: ['Architecture'],
		group: 'Architecture',
		year: 2022,
		location: 'Absheron, Azerbaijan',
		context: "Foglie D'Alloro",
		role: '3D modelling, visualisation, post-production',
		outcome: 'Competition winner; in design development',
		team: ['Nargiz Mammadova', 'Aziza Hashimova', 'Khatin Mammadova', 'Amina Abbasova'],
		pdfPage: 24,
		overview:
			'Competition-winning resort masterplan on the ~92.7 ha site of the former Soviet-era Zagulba sanatorium in Absheron. Proposes hotel, premium and mid-segment villas, townhouses, guesthouses, cafés and sports/leisure uses, with adaptive reuse of the sanatorium mosaics, organised through functional zoning, circulation and walking-time analysis; role covered individual 3D models, the overall SketchUp site model, render visualisations and post-production.',
		cover: zagulba,
		design: [
			sheet(25, 'Aerial masterplan render'),
			sheet(26, 'Location, existing-situation and visual-access analysis maps'),
			sheet(28, 'Circulation analysis and birdview render of the proposed layout'),
			sheet(29, 'Former sanatorium photographs, mosaic restoration study and coffee-house render'),
			sheet(30, 'Restaurant and townhouse renders with material swatches'),
			sheet(31, 'Middle-segment and premium villa renders with material swatches'),
			sheet(32, 'Hotel and pool zone renders with material swatches'),
			sheet(33, 'Ceramic and textured-paint swatches with pool and terrace renders')
		],
		technical: [sheet(27, 'Functional zoning diagram and orthographic site masterplan')]
	},
	{
		slug: 'amirjan-settlement',
		title: 'Regeneration of Amirjan Settlement',
		description:
			"Competition entry reconnecting heritage, public realm and Bulbula lake in one of Absheron's oldest settlements.",
		categories: ['Urban Design'],
		group: 'Urban design',
		year: 2020,
		location: 'Absheron, Azerbaijan',
		context: 'Architectural Look of Absheron Settlements competition',
		role: null,
		outcome: 'Third place',
		team: [],
		pdfPage: 34,
		overview:
			"Third-place competition entry for the regeneration of Amirjan, one of Absheron's oldest settlements: missing sidewalks, damaged roads, chaotic utility lines, disconnected heritage buildings and the neglected Bulbula lake addressed with economical, ecological, aesthetic and architectural measures. Covers a settlement masterplan and landmark inventory, square and event diagrams, a circulation map and public-realm renderings.",
		cover: amirjan,
		design: [
			sheet(35, 'Public-realm render with heritage buildings and cafe pavilion'),
			sheet(
				37,
				'Event diagrams for five squares, circulation map, axonometric vignettes and perspective collage'
			)
		],
		technical: [sheet(36, 'Masterplan with numbered landmark inventory and perspective collage')]
	},
	{
		slug: 'diriyah-gate-ii',
		title: 'Diriyah Gate II',
		description:
			'Collaborative urban study establishing architectural identity and design codes for a UNESCO World Heritage setting.',
		categories: ['Urban Design'],
		group: 'Urban design',
		year: 2023,
		location: 'Diriyah, Saudi Arabia',
		context: 'ADS74 (Netherlands)',
		role: 'Urban research, vernacular analysis, design-code synthesis',
		outcome: null,
		team: [
			'Alessandro de Santis',
			'Thomai Papadopoulou',
			'Martino Greco',
			'Paola Tovar',
			'Abdulmajeed Omoine',
			'Beril Gungormez'
		],
		pdfPage: 38,
		overview:
			'Phase two of the Diriyah Gate urban development, a collaborative study with international studios aiming at a cohesive architectural identity and design codes that preserve the UNESCO World Heritage setting of Diriyah. Role: urban research, analysis of the local architectural vernacular and synthesis of design principles across materiality, spatial organisation and public-realm design; visual material is limited by confidentiality.',
		cover: diriyah,
		design: [sheet(39, 'Colonnade render at sunset')],
		technical: []
	},
	{
		slug: 'azikh-village',
		title: 'Azikh Village',
		description:
			'Spatial strategy and design proposal for tourism-led regeneration of Azikh village and cave.',
		categories: ['Urban Design'],
		group: 'Urban design',
		year: 2024,
		location: 'Fuzuli, Azerbaijan',
		context: 'State Tourism Agency of the Republic of Azerbaijan',
		role: 'Spatial planner / designer, Department of Cultural Heritage and Regional Tourism',
		outcome: null,
		team: ['Elgun Javadov', 'Elmir Qadirov', 'Jamila Quliyeva', 'Nazila Aliyeva'],
		pdfPage: 40,
		overview:
			'Tourism-led urban regeneration strategy for Azikh village and Azikh cave along the Victory Road corridor in Fuzuli: parking and arrival, wayfinding boards, stairs and platforms, public bathrooms and sitting zones, landscaping, street works, heritage restoration, pedestrian crossings, and proposals for the central building and a typical street. Visual documentation is limited by confidentiality.',
		cover: azikh,
		design: [
			sheet(41, 'Render of information pavilion and cafe square'),
			sheet(
				42,
				'Aerial site and zoning plan, material palette and labelled arrival and roundabout axonometrics'
			),
			sheet(43, 'Design-guideline axonometrics for facades, street, info boards and memorial')
		],
		technical: []
	},
	{
		slug: '15-min-city',
		title: 'Sustainable Mobility in a 15-Minute City',
		description:
			'An agent-based model of multi-destination daily trips under a 15-minute accessibility constraint.',
		categories: ['Agent-Based Modelling', 'Mobility', 'Urban Analytics'],
		group: 'Spatial data science',
		year: 2025,
		location: null,
		context: null,
		role: null,
		outcome: null,
		team: [],
		pdfPage: null,
		overview:
			'NetLogo agent-based model of multi-destination daily trips in a stylised 41×41 grid city with a central cross-street network. Resident agents complete home → work/school/health → shop/leisure → home journeys under a 15-minute per-phase deadline, choosing walking, cycling or stopping as non-compliant. Documented with an ODD protocol PDF and an interactive NetLogo Web export.',
		cover: fifteenMinCity,
		design: [],
		technical: [],
		model: {
			src: 'model.html',
			protocol: '15-min-city_protocol.pdf',
			title: '15-minute city NetLogo model'
		}
	},
	{
		slug: 'spma-social-mixing',
		title: 'Social Mixing in São Paulo: Entropy of Economic and Functional Diversity',
		description:
			'A 15-minute, hexagon-level view of economic group and trip motive diversity across the São Paulo Metropolitan Region, built from the 2023 origin-destination survey.',
		categories: ['Spatial Data Science', 'Mobility', 'Urban Analytics'],
		group: 'Spatial data science',
		year: 2025,
		location: 'São Paulo Metropolitan Region, Brazil',
		context: 'MRes dissertation, Centre for Advanced Spatial Analysis (CASA), UCL',
		role: null,
		outcome: null,
		team: [],
		pdfPage: null,
		overview:
			'MRes dissertation project analysing 15-minute, H3 level-9 hexagon-level economic group and trip-motive diversity across the São Paulo Metropolitan Region with the 2023 Metrô SP Origin-Destination Survey (143,038 trips, 79,000 residents, expansion-weighted). Computes expansion-weighted Shannon entropy (bits) for four BCCE classes and eleven motives across 96 fifteen-minute intervals, plus LISA clusters for the morning, lunchtime and evening peaks; maps are exploratory with documented limits.',
		cover: spma,
		design: [],
		technical: [],
		figures: [
			figure(
				'presence-density.jpg',
				'Expansion-weighted person presence per hexagon, urbanised areas only'
			),
			figure(
				'motive-frequency-by-group.jpg',
				'Weighted share of each trip motive across the day by economic group'
			),
			figure(
				'economic-entropy.jpg',
				'Expansion-weighted economic group entropy per hexagon, whole day, urbanised areas only'
			),
			figure(
				'group-concentration.jpg',
				'Group concentration at the 75th percentile by economic class'
			),
			figure('lisa-motive-lunchtime.jpg', 'LISA clusters of motive mix at lunchtime'),
			figure('lisa-economic-lunchtime.jpg', 'LISA clusters of economic mix at lunchtime'),
			figure(
				'lisa-motive.gif',
				'LISA clusters of motive mix across morning, lunchtime and evening peaks'
			),
			figure(
				'lisa-economic.gif',
				'LISA clusters of economic mix across morning, lunchtime and evening peaks'
			),
			figure('strongholds-by-group.gif', 'Class strongholds by group across the day'),
			figure(
				'motive-by-group.gif',
				'Weighted share of each motive across the 96 intervals, cycling through the four classes'
			)
		],
		links: [
			{
				label: 'Dissertation (PDF)',
				href: `${spmaDocs}AfsunMehmani_MRes_dissertation.pdf`
			},
			{
				label: 'Journal article version (PDF)',
				href: `${spmaDocs}AfsunMehmani_MRes_journalarticle.pdf`
			},
			{ label: 'Code repository and data', href: spmaRepo }
		]
	}
];

export const projects: Project[] = projectSpecs.map((project) => {
	const asset = (file: string) => staticAsset(`projects/${project.slug}/${file}`);
	const expandSheet = ({ file, ...sheet }: SheetSpec): GallerySheet => ({
		...sheet,
		src: asset(file)
	});
	const expandFigure = ({ file, ...figure }: FigureSpec): ProjectFigure => ({
		...figure,
		src: asset(file)
	});
	const { design, technical, figures, model, ...rest } = project;
	return {
		...rest,
		design: design.map(expandSheet),
		technical: technical.map(expandSheet),
		...(figures ? { figures: figures.map(expandFigure) } : {}),
		...(model
			? {
					model: {
						...model,
						src: asset(model.src),
						protocol: asset(model.protocol)
					}
				}
			: {})
	};
});

export function findProject(slug: string): Project | undefined {
	return projects.find((project) => project.slug === slug);
}
