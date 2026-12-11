import {
	NodeConnectionTypes,
	type IDataObject,
	type INodeExecutionData,
	type INodeType,
	type INodeTypeDescription,
	type IPollFunctions,
} from 'n8n-workflow';

const BASE = 'https://app.kindal.ai/api/v1';

export class KindalTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Kindal Trigger',
		name: 'kindalTrigger',
		icon: { light: 'file:../../icons/kindal.svg', dark: 'file:../../icons/kindal.dark.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: '={{$parameter["event"]}}',
		description: 'Starts the workflow when Kindal writes a new brief or a new piece of content',
		defaults: { name: 'Kindal Trigger' },
		polling: true,
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'kindalApi', required: true }],
		properties: [
			{
				displayName: 'Event',
				name: 'event',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'New Brief', value: 'brief', description: 'A source you follow has a new brief' },
					{ name: 'New Content', value: 'content', description: 'An article, newsletter or post was written' },
				],
				default: 'brief',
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
				required: true,
				default: 'notable',
				displayOptions: { show: { event: ['brief'] } },
			},
			{
				displayName: 'Format',
				name: 'format',
				type: 'options',
				options: [
					{ name: 'Any', value: '' },
					{ name: 'Article', value: 'article' },
					{ name: 'LinkedIn Post', value: 'linkedin' },
					{ name: 'Newsletter', value: 'newsletter' },
					{ name: 'X Post', value: 'tweet' },
					{ name: 'X Thread', value: 'thread' },
				],
				required: true,
				default: '',
				displayOptions: { show: { event: ['content'] } },
			},
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				options: [
					{
						displayName: 'Source ID',
						name: 'sourceId',
						type: 'string',
						default: '',
						description: 'Only this source. Empty means all your sources.',
					},
				],
			},
		],
	};

	async poll(this: IPollFunctions): Promise<INodeExecutionData[][] | null> {
		const event = this.getNodeParameter('event') as string;
		const sourceId = this.getNodeParameter('options.sourceId', '') as string;
		const state = this.getWorkflowStaticData('node');
		const manual = this.getMode() === 'manual';
		const qs: IDataObject = { limit: manual ? 1 : 50 };
		if (sourceId) qs.sourceId = sourceId;
		if (event === 'brief') qs.importance = this.getNodeParameter('importance', 'notable') as string;
		else {
			const format = this.getNodeParameter('format', '') as string;
			if (format) qs.format = format;
		}
		// la prima volta si parte da adesso: niente valanga dello storico
		if (!manual) {
			if (!state.since) {
				state.since = new Date().toISOString();
				return null;
			}
			qs.since = state.since as string;
		}
		const res = (await this.helpers.httpRequestWithAuthentication.call(this, 'kindalApi', {
			method: 'GET',
			url: `${BASE}/${event === 'brief' ? 'briefs' : 'content'}`,
			qs,
			headers: { 'X-Kindal-Client': 'n8n' },
			json: true,
		})) as { data?: IDataObject[] };
		const items = res.data ?? [];
		if (!items.length) return null;
		if (!manual) {
			const newest = items.map((i) => String(i.createdAt ?? '')).sort().pop();
			if (newest) state.since = newest;
		}
		// dal piu' vecchio al piu' recente, nell'ordine in cui sono nati
		return [this.helpers.returnJsonArray([...items].reverse())];
	}
}
