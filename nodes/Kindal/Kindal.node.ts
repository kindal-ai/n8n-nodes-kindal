import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';

const FORMATS = [
	{ name: 'Article', value: 'article' },
	{ name: 'LinkedIn Post', value: 'linkedin' },
	{ name: 'Newsletter', value: 'newsletter' },
	{ name: 'X Post', value: 'tweet' },
	{ name: 'X Thread', value: 'thread' },
];

const listOutput = {
	output: {
		postReceive: [{ type: 'rootProperty' as const, properties: { property: 'data' } }],
	},
};

export class Kindal implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Kindal',
		name: 'kindal',
		icon: { light: 'file:../../icons/kindal.svg', dark: 'file:../../icons/kindal.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Read your Kindal briefs and content, and write new content from a brief',
		defaults: { name: 'Kindal' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'kindalApi', required: true }],
		requestDefaults: {
			baseURL: 'https://app.kindal.ai/api/v1',
			headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-Kindal-Client': 'n8n' },
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Brief', value: 'brief' },
					{ name: 'Content', value: 'content' },
					{ name: 'Source', value: 'source' },
				],
				default: 'brief',
			},

			// --- Brief ---------------------------------------------------------------
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['brief'] } },
				options: [
					{
						name: 'Get',
						value: 'get',
						action: 'Get a brief',
						description: 'Get a brief with all its developments',
						routing: { request: { method: 'GET', url: '=/briefs/{{ encodeURIComponent($parameter.briefId) }}' } },
					},
					{
						name: 'Get Many',
						value: 'getAll',
						action: 'Get many briefs',
						description: 'Get your latest briefs',
						routing: { request: { method: 'GET', url: '/briefs' }, ...listOutput },
					},
				],
				default: 'getAll',
			},
			{
				displayName: 'Brief ID',
				name: 'briefId',
				type: 'string',
				required: true,
				default: '',
				displayOptions: { show: { resource: ['brief'], operation: ['get'] } },
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 50 },
				default: 50,
				description: 'Max number of results to return',
				displayOptions: { show: { resource: ['brief', 'content'], operation: ['getAll'] } },
				routing: { send: { type: 'query', property: 'limit' } },
			},
			{
				displayName: 'Filters',
				name: 'briefFilters',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: { show: { resource: ['brief'], operation: ['getAll'] } },
				options: [
					{
						displayName: 'Source ID',
						name: 'sourceId',
						type: 'string',
						default: '',
						routing: { send: { type: 'query', property: 'sourceId' } },
					},
					{
						displayName: 'Minimum Importance',
						name: 'importance',
						type: 'options',
						options: [
							{ name: 'Major', value: 'major' },
							{ name: 'Notable', value: 'notable' },
							{ name: 'Routine', value: 'routine' },
						],
						default: 'notable',
						routing: { send: { type: 'query', property: 'importance' } },
					},
					{
						displayName: 'Created After',
						name: 'since',
						type: 'dateTime',
						default: '',
						routing: { send: { type: 'query', property: 'since' } },
					},
				],
			},

			// --- Content -------------------------------------------------------------
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['content'] } },
				options: [
					{
						name: 'Create',
						value: 'create',
						action: 'Create content from a brief',
						description: 'Write an article, newsletter or post from a brief. Uses credits.',
						routing: { request: { method: 'POST', url: '/content' } },
					},
					{
						name: 'Get',
						value: 'get',
						action: 'Get content',
						description: 'Get a piece of content, with HTML for articles and newsletters',
						routing: { request: { method: 'GET', url: '=/content/{{ encodeURIComponent($parameter.contentId) }}' } },
					},
					{
						name: 'Get Many',
						value: 'getAll',
						action: 'Get many content items',
						description: 'Get your latest content',
						routing: { request: { method: 'GET', url: '/content' }, ...listOutput },
					},
				],
				default: 'getAll',
			},
			{
				displayName: 'Brief ID',
				name: 'briefIdForContent',
				type: 'string',
				required: true,
				default: '',
				description: 'The brief to write from. Use the ID from a Kindal Trigger or a Get Many Briefs step.',
				displayOptions: { show: { resource: ['content'], operation: ['create'] } },
				routing: { send: { type: 'body', property: 'briefId' } },
			},
			{
				displayName: 'Format',
				name: 'format',
				type: 'options',
				options: FORMATS,
				required: true,
				default: 'article',
				displayOptions: { show: { resource: ['content'], operation: ['create'] } },
				routing: { send: { type: 'body', property: 'format' } },
			},
			{
				displayName: 'Options',
				name: 'createOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: { show: { resource: ['content'], operation: ['create'] } },
				options: [
					{
						displayName: 'Instructions',
						name: 'instructions',
						type: 'string',
						typeOptions: { rows: 3 },
						default: '',
						description: 'Extra direction for the writer, like the angle or the audience',
						routing: { send: { type: 'body', property: 'instructions' } },
					},
					{
						displayName: 'Language',
						name: 'language',
						type: 'string',
						default: '',
						placeholder: 'en',
						description: 'Two-letter language code. Empty uses your account setting.',
						routing: { send: { type: 'body', property: 'language' } },
					},
				],
			},
			{
				displayName: 'Content ID',
				name: 'contentId',
				type: 'string',
				required: true,
				default: '',
				displayOptions: { show: { resource: ['content'], operation: ['get'] } },
			},
			{
				displayName: 'Filters',
				name: 'contentFilters',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: { show: { resource: ['content'], operation: ['getAll'] } },
				options: [
					{
						displayName: 'Format',
						name: 'format',
						type: 'options',
						options: FORMATS,
						default: 'article',
						routing: { send: { type: 'query', property: 'format' } },
					},
					{
						displayName: 'Source ID',
						name: 'sourceId',
						type: 'string',
						default: '',
						routing: { send: { type: 'query', property: 'sourceId' } },
					},
					{
						displayName: 'Created After',
						name: 'since',
						type: 'dateTime',
						default: '',
						routing: { send: { type: 'query', property: 'since' } },
					},
				],
			},

			// --- Source --------------------------------------------------------------
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['source'] } },
				options: [
					{
						name: 'Get Many',
						value: 'getAll',
						action: 'Get many sources',
						description: 'Get the sources you follow in Kindal',
						routing: { request: { method: 'GET', url: '/sources' }, ...listOutput },
					},
				],
				default: 'getAll',
			},
		],
	};
}
