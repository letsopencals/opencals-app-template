import type { TopicHandler } from '@opencals/app-bridge-next';

/**
 * Logs each new appointment. Replace the log with your own work; delivery is at least once, so whatever you do here
 * must be safe to run twice for the same delivery.
 */
export const logAppointmentCreated: TopicHandler<'appointments/created'> = async (payload, delivery) => {
	console.info(
		JSON.stringify({
			message: 'webhook_received',
			topic: payload.topic,
			storeId: delivery.storeId,
			deliveryId: delivery.deliveryId,
		}),
	);
};
