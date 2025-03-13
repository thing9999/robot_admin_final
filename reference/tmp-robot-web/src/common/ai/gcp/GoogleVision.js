import { ImageAnnotatorClient } from '@google-cloud/vision';
import { TYPE_TO_APP, ACTION } from '../../config-global.js';

class GoogleVision {
	constructor() {
		const outputUri = 'gs://brohms-metaverse.appspot.com/vision/';

		this.outputConfig = {
			gcsDestination: {
				uri: outputUri,
			},
			batchSize: 2, // The max number of responses to output in each JSON file
		};
	}

	async processImage(id, imageUrl, callback) {
		const imageAnnotatorClient = new ImageAnnotatorClient();

		const base64Image = imageUrl.replace(/^data:image\/(png|jpg|jpeg);base64,/, '');

		const request = {
			image: { content: base64Image },
			features: [{ type: 'OBJECT_LOCALIZATION' }],
		};

		try {
			const [result] = await imageAnnotatorClient.annotateImage(request);

			const objects = result.localizedObjectAnnotations;
			console.log('Detected Objects:');
			objects.forEach((object, i) => {
				console.log(`Object ${i + 1}:`);
				console.log(`Name: ${object.name}`);
				console.log(`Confidence: ${object.score}`);
				console.log(`Bounding Polygon: ${JSON.stringify(object.boundingPoly)}`);
			});

			callback(TYPE_TO_APP.RESPONSE, ACTION.BRAIN_GCP_VISION, objects, id);
		} catch (error) {
			console.error('Error detecting objects:', error);
			callback(TYPE_TO_APP.RESPONSE, ACTION.BRAIN_GCP_VISION, undefined, id, error.message);
		}
	}

	destroy = () => { }
}

export default GoogleVision;