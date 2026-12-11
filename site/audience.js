import { createAudienceMeasurement, AUDIENCE_LABELS } from './audience-client.js';
import { audienceConfig } from './audience-config.js';

const audience = createAudienceMeasurement(audienceConfig);
audience.attachControl(document.querySelector('[data-audience-preference]'), AUDIENCE_LABELS);
audience.pageview(location.pathname);
