import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class KindalApi implements ICredentialType {
	name = 'kindalApi';

	displayName = 'Kindal API';

	icon: Icon = { light: 'file:../icons/kindal.svg', dark: 'file:../icons/kindal.dark.svg' };

	documentationUrl = 'https://kindal.ai/docs/api';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Create a key in Kindal → Settings → API. It starts with kd_.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://app.kindal.ai/api/v1',
			url: '/me',
			method: 'GET',
		},
	};
}
